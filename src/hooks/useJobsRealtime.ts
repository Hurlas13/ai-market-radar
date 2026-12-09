'use client';

import { useCallback, useEffect, useState } from 'react';
import { DEMO_JOBS } from '@/lib/demo-data';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import type { Job, JobStatus } from '@/types/database';

export type RealtimeConnectionStatus = 'connected' | 'connecting' | 'demo' | 'error';

export interface TriggerWorkerResult {
  ok: boolean;
  code?: string;
  message: string;
}

export function useJobsRealtime() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeConnectionStatus>('connecting');
  const configured = isSupabaseConfigured();

  const fetchJobs = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setJobs(DEMO_JOBS);
      setRealtimeStatus('demo');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const { data, error: fetchError } = await supabase
      .from('jobs')
      .select('*')
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setRealtimeStatus('error');
      setLoading(false);
      return;
    }

    setJobs((data as Job[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchJobs();

    const supabase = getSupabaseClient();
    if (!supabase) {
      return;
    }

    setRealtimeStatus('connecting');
    const channel = supabase
      .channel('jobs-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'jobs' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const incoming = payload.new as Job;
            setJobs((prev) => {
              if (prev.some((item) => item.id === incoming.id)) {
                return prev.map((item) => (item.id === incoming.id ? incoming : item));
              }
              return [incoming, ...prev];
            });
          } else if (payload.eventType === 'UPDATE') {
            const updated = payload.new as Job;
            setJobs((prev) =>
              prev.map((item) => (item.id === updated.id ? updated : item))
            );
          } else if (payload.eventType === 'DELETE') {
            const deletedId = (payload.old as { id?: string }).id;
            if (deletedId) {
              setJobs((prev) => prev.filter((item) => item.id !== deletedId));
            }
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setRealtimeStatus('connected');
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setRealtimeStatus('error');
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchJobs]);

  const updateJobStatus = useCallback(
    async (jobId: string, status: JobStatus, extraFields?: Partial<Job>): Promise<boolean> => {
      const supabase = getSupabaseClient();
      const patch = { status, ...extraFields };

      setJobs((prev) =>
        prev.map((job) => (job.id === jobId ? { ...job, ...patch } : job))
      );

      if (!supabase) {
        return true;
      }

      const { error: updateError } = await supabase
        .from('jobs')
        .update(patch)
        .eq('id', jobId);

      if (updateError) {
        setError(updateError.message);
        await fetchJobs();
        return false;
      }
      return true;
    },
    [fetchJobs]
  );

  const updateProposal = useCallback(
    async (jobId: string, draftProposal: string): Promise<boolean> => {
      const supabase = getSupabaseClient();

      setJobs((prev) =>
        prev.map((job) =>
          job.id === jobId ? { ...job, draft_proposal: draftProposal } : job
        )
      );

      if (!supabase) {
        return true;
      }

      const { error: updateError } = await supabase
        .from('jobs')
        .update({ draft_proposal: draftProposal })
        .eq('id', jobId);

      if (updateError) {
        setError(updateError.message);
        return false;
      }
      return true;
    },
    []
  );

  const triggerWorker = useCallback(
    async (jobId: string): Promise<TriggerWorkerResult> => {
      const updated = await updateJobStatus(jobId, 'won');
      if (!updated) {
        return {
          ok: false,
          code: 'STATUS_UPDATE_FAILED',
          message: 'Failed to update job status to Won in Supabase.',
        };
      }

      try {
        const res = await fetch('/api/trigger-worker', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ job_id: jobId }),
        });

        const payload = (await res.json()) as {
          ok?: boolean;
          code?: string;
          error?: string;
          message?: string;
        };

        if (!res.ok || !payload.ok) {
          return {
            ok: false,
            code: payload.code,
            message:
              payload.error ??
              payload.message ??
              `Worker webhook returned HTTP ${res.status}.`,
          };
        }

        return {
          ok: true,
          message:
            payload.message ??
            'Job marked Won and n8n Worker Agent triggered successfully.',
        };
      } catch (err) {
        return {
          ok: false,
          code: 'NETWORK_ERROR',
          message:
            err instanceof Error
              ? err.message
              : 'Failed to reach /api/trigger-worker.',
        };
      }
    },
    [updateJobStatus]
  );

  return {
    jobs,
    loading,
    error,
    mode: configured ? ('live' as const) : ('demo' as const),
    realtimeStatus,
    refresh: fetchJobs,
    updateJobStatus,
    updateProposal,
    triggerWorker,
  };
}
