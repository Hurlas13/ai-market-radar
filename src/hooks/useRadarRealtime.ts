'use client';

import { useCallback, useEffect, useState } from 'react';
import { DEMO_NICHES, DEMO_SIGNALS } from '@/lib/demo-data';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import type { AiNiche, AiSignal } from '@/types/database';
import type { RealtimeConnectionStatus } from '@/hooks/useJobsRealtime';

function sortNiches(list: AiNiche[]): AiNiche[] {
  return [...list].sort(
    (a, b) => Number(b.opportunity_score ?? 0) - Number(a.opportunity_score ?? 0)
  );
}

export function useRadarRealtime() {
  const [niches, setNiches] = useState<AiNiche[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeConnectionStatus>('connecting');
  const configured = isSupabaseConfigured();

  const fetchNiches = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setNiches(sortNiches(DEMO_NICHES));
      setRealtimeStatus('demo');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const { data, error: fetchError } = await supabase
      .from('ai_niches')
      .select('*')
      .order('opportunity_score', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setRealtimeStatus('error');
      setLoading(false);
      return;
    }

    setNiches(sortNiches((data as AiNiche[]) ?? []));
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchNiches();

    const supabase = getSupabaseClient();
    if (!supabase) {
      return;
    }

    setRealtimeStatus('connecting');
    const channel = supabase
      .channel('niches-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'ai_niches' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const incoming = payload.new as AiNiche;
            setNiches((prev) =>
              sortNiches([
                ...prev.filter((item) => item.niche_slug !== incoming.niche_slug),
                incoming,
              ])
            );
          } else if (payload.eventType === 'UPDATE') {
            const updated = payload.new as AiNiche;
            setNiches((prev) =>
              sortNiches(
                prev.map((item) =>
                  item.niche_slug === updated.niche_slug ? updated : item
                )
              )
            );
          } else if (payload.eventType === 'DELETE') {
            const deletedSlug = (payload.old as { niche_slug?: string }).niche_slug;
            if (deletedSlug) {
              setNiches((prev) =>
                prev.filter((item) => item.niche_slug !== deletedSlug)
              );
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
  }, [fetchNiches]);

  const fetchSignalsForNiche = useCallback(async (nicheSlug: string): Promise<AiSignal[]> => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return DEMO_SIGNALS.filter((signal) => signal.niche_slug === nicheSlug);
    }

    const { data, error: signalError } = await supabase
      .from('ai_signals')
      .select('*')
      .eq('niche_slug', nicheSlug)
      .order('scraped_at', { ascending: false });

    if (signalError) {
      throw new Error(signalError.message);
    }

    return (data as AiSignal[]) ?? [];
  }, []);

  return {
    niches,
    loading,
    error,
    mode: configured ? ('live' as const) : ('demo' as const),
    realtimeStatus,
    refresh: fetchNiches,
    fetchSignalsForNiche,
  };
}
