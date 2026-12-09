'use client';

import { useCallback, useMemo, useState } from 'react';
import { AlertCircle, Inbox, Search } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { DeliverableModal } from '@/components/DeliverableModal';
import { JobCard } from '@/components/JobCard';
import { StatsBar } from '@/components/StatsBar';
import { ToastStack, type ToastItem } from '@/components/ToastStack';
import { useJobsRealtime } from '@/hooks/useJobsRealtime';
import { triggerPipelineSync } from '@/lib/sync-pipeline';
import type { Job } from '@/types/database';

type FilterTab = 'new' | 'applied' | 'in_progress' | 'review_ready' | 'dismissed' | 'all';

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: 'new', label: 'New' },
  { key: 'applied', label: 'Applied' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'review_ready', label: 'Review Ready' },
  { key: 'dismissed', label: 'Dismissed' },
  { key: 'all', label: 'All' },
];

function matchesTab(job: Job, tab: FilterTab): boolean {
  switch (tab) {
    case 'new':
      return job.status === 'new' || job.status === 'approved';
    case 'applied':
      return job.status === 'applied';
    case 'in_progress':
      return job.status === 'won' || job.status === 'in_progress';
    case 'review_ready':
      return job.status === 'review_ready';
    case 'dismissed':
      return job.status === 'dismissed';
    case 'all':
      return true;
  }
}

export function JobQueueDashboard() {
  const {
    jobs,
    loading,
    error,
    mode,
    realtimeStatus,
    refresh,
    updateJobStatus,
    updateProposal,
    triggerWorker,
  } = useJobsRealtime();

  const [activeTab, setActiveTab] = useState<FilterTab>('new');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback(
    (tone: ToastItem['tone'], message: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, tone, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleSync = useCallback(async () => {
    if (syncing) return;
    setSyncing(true);
    pushToast('info', 'Triggering n8n pipeline (01 Radar → 02 Clusterer → 03 Scout)...');
    const result = await triggerPipelineSync();
    await refresh();
    setSyncing(false);
    if (result.ok) {
      pushToast('success', result.message ?? 'Pipeline sync triggered.');
    } else {
      pushToast('error', result.error ?? 'Pipeline sync failed.');
    }
  }, [syncing, pushToast, refresh]);

  const counts = useMemo(() => {
    const map: Record<FilterTab, number> = {
      new: 0,
      applied: 0,
      in_progress: 0,
      review_ready: 0,
      dismissed: 0,
      all: jobs.length,
    };
    for (const job of jobs) {
      if (job.status === 'new' || job.status === 'approved') map.new += 1;
      if (job.status === 'applied') map.applied += 1;
      if (job.status === 'won' || job.status === 'in_progress') map.in_progress += 1;
      if (job.status === 'review_ready') map.review_ready += 1;
      if (job.status === 'dismissed') map.dismissed += 1;
    }
    return map;
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      if (!matchesTab(job, activeTab)) return false;
      if (!q) return true;
      return (
        job.title.toLowerCase().includes(q) ||
        (job.description ?? '').toLowerCase().includes(q) ||
        (job.niche_slug ?? '').toLowerCase().includes(q)
      );
    });
  }, [jobs, activeTab, searchQuery]);

  const selectedJob = useMemo(
    () => jobs.find((job) => job.id === selectedJobId) ?? null,
    [jobs, selectedJobId]
  );

  return (
    <AppShell
      realtimeStatus={realtimeStatus}
      onRefresh={() => void handleSync()}
      refreshing={loading || syncing}
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-100">
              Autonomous Job Hunter Queue
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Scouted leads matched against your top AI money niches. Copy pitches with 1
              click or mark Won to fire the n8n Worker Agent.
            </p>
          </div>
          {mode === 'demo' && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-200">
              Showing seeded demo data — configure <code className="font-mono">.env.local</code>{' '}
              for live Supabase sync.
            </div>
          )}
        </div>

        <StatsBar jobs={jobs} />

        {error && (
          <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>Supabase error: {error}</span>
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {FILTER_TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                      : 'border-borderline bg-surface text-slate-400 hover:border-slate-600 hover:text-slate-200'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-mono tabular-nums ${
                      active
                        ? 'bg-cyan-500/25 text-cyan-100'
                        : 'bg-elevated text-slate-400'
                    }`}
                  >
                    {counts[tab.key]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by title or niche..."
              className="w-full rounded-lg border border-borderline bg-surface pl-9 pr-3 py-2 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-500/50 focus:outline-none"
            />
          </div>
        </div>

        {loading && jobs.length === 0 ? (
          <div className="space-y-4">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-48 rounded-xl border border-borderline bg-surface/60 animate-pulse"
              />
            ))}
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-borderline bg-surface/50 px-6 py-14 text-center">
            <Inbox className="mx-auto h-9 w-9 text-slate-500" />
            <h2 className="mt-3 text-base font-medium text-slate-200">
              No jobs in &ldquo;{FILTER_TABS.find((t) => t.key === activeTab)?.label}&rdquo;
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-400">
              {searchQuery
                ? 'Try clearing your search filter or switching tabs.'
                : 'Workflow 03 scouts new high-solvability leads every 30 minutes.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onStatusChange={updateJobStatus}
                onSaveProposal={updateProposal}
                onTriggerWorker={triggerWorker}
                onOpenDeliverable={(target) => setSelectedJobId(target.id)}
                onNotify={pushToast}
              />
            ))}
          </div>
        )}
      </div>

      <DeliverableModal
        job={selectedJob}
        onClose={() => setSelectedJobId(null)}
        onNotify={pushToast}
      />
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </AppShell>
  );
}
