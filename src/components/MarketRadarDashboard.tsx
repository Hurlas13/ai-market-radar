'use client';

import { useCallback, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  BarChart3,
  Copy,
  Flame,
  Layers,
  Radio,
  Search,
  TrendingUp,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { NicheDrilldownDrawer } from '@/components/NicheDrilldownDrawer';
import { ToastStack, type ToastItem } from '@/components/ToastStack';
import { useRadarRealtime } from '@/hooks/useRadarRealtime';
import { formatAud, formatRelativeTime, formatScore } from '@/lib/format';
import { triggerPipelineSync } from '@/lib/sync-pipeline';
import type { AiNiche, AiSignal } from '@/types/database';

export function MarketRadarDashboard() {
  const {
    niches,
    loading,
    error,
    mode,
    realtimeStatus,
    refresh,
    fetchSignalsForNiche,
  } = useRadarRealtime();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNiche, setSelectedNiche] = useState<AiNiche | null>(null);
  const [signals, setSignals] = useState<AiSignal[]>([]);
  const [loadingSignals, setLoadingSignals] = useState(false);
  const [signalError, setSignalError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((tone: ToastItem['tone'], message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, tone, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3500);
  }, []);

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

  const handleOpenNiche = async (niche: AiNiche) => {
    setSelectedNiche(niche);
    setLoadingSignals(true);
    setSignalError(null);
    try {
      const result = await fetchSignalsForNiche(niche.niche_slug);
      setSignals(result);
    } catch (err) {
      setSignalError(err instanceof Error ? err.message : 'Failed to load niche signals.');
      setSignals([]);
    } finally {
      setLoadingSignals(false);
    }
  };

  const handleCopyKeyword = async (kw: string) => {
    try {
      await navigator.clipboard.writeText(kw);
      pushToast('success', `Copied keyword: "${kw}"`);
    } catch {
      pushToast('error', 'Clipboard access denied.');
    }
  };

  const filteredNiches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return niches;
    return niches.filter(
      (n) =>
        n.display_name.toLowerCase().includes(q) ||
        n.niche_slug.toLowerCase().includes(q) ||
        (n.target_industry ?? '').toLowerCase().includes(q) ||
        (n.recommended_keywords ?? []).some((kw) => kw.toLowerCase().includes(q))
    );
  }, [niches, searchQuery]);

  const totalSignals = useMemo(
    () => niches.reduce((acc, n) => acc + (Number(n.signal_count) || 0), 0),
    [niches]
  );

  const topScore = niches[0]?.opportunity_score ?? 0;
  const peakAvgValue = useMemo(
    () =>
      niches.reduce(
        (max, n) => Math.max(max, Number(n.avg_value_aud) || 0),
        0
      ),
    [niches]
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
              AI Money Radar
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Ranked AI automation niches clustered from public revenue &amp; client-win
              signals. Click any niche to inspect raw proof signals.
            </p>
          </div>
          {mode === 'demo' && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-200">
              Demo Mode — connect Supabase in <code className="font-mono">.env.local</code> for
              live radar updates.
            </div>
          )}
        </div>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="rounded-xl border border-borderline bg-surface/90 p-4 flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Ranked Niches
              </p>
              <p className="mt-1.5 text-2xl font-semibold text-slate-100 tabular-nums">
                {niches.length}
              </p>
              <p className="mt-1 text-xs text-slate-400">Sorted by opportunity</p>
            </div>
            <div className="h-9 w-9 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Layers className="h-4 w-4" />
            </div>
          </div>

          <div className="rounded-xl border border-borderline bg-surface/90 p-4 flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Tracked Signals
              </p>
              <p className="mt-1.5 text-2xl font-semibold text-slate-100 tabular-nums">
                {totalSignals}
              </p>
              <p className="mt-1 text-xs text-slate-400">14-day rolling cluster</p>
            </div>
            <div className="h-9 w-9 rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
              <Radio className="h-4 w-4" />
            </div>
          </div>

          <div className="rounded-xl border border-borderline bg-surface/90 p-4 flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Top Opportunity
              </p>
              <p className="mt-1.5 text-2xl font-semibold text-emerald-300 tabular-nums">
                {formatScore(topScore, 1)}
              </p>
              <p className="mt-1 text-xs text-slate-400">Weighted signal score</p>
            </div>
            <div className="h-9 w-9 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Flame className="h-4 w-4" />
            </div>
          </div>

          <div className="rounded-xl border border-borderline bg-surface/90 p-4 flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Peak Niche Value
              </p>
              <p className="mt-1.5 text-2xl font-semibold text-slate-100 tabular-nums">
                {formatAud(peakAvgValue)}
              </p>
              <p className="mt-1 text-xs text-slate-400">Highest avg deal size</p>
            </div>
            <div className="h-9 w-9 rounded-lg border border-indigo-500/30 bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
        </section>

        {error && (
          <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>Supabase error: {error}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-400">
            <BarChart3 className="h-4 w-4 text-emerald-400" />
            <span>Niche Opportunity Leaderboard</span>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search niche, industry, or keyword..."
              className="w-full rounded-lg border border-borderline bg-surface pl-9 pr-3 py-2 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500/50 focus:outline-none"
            />
          </div>
        </div>

        {loading && niches.length === 0 ? (
          <div className="space-y-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-32 rounded-xl border border-borderline bg-surface/60 animate-pulse"
              />
            ))}
          </div>
        ) : filteredNiches.length === 0 ? (
          <div className="rounded-xl border border-dashed border-borderline bg-surface/50 px-6 py-12 text-center text-sm text-slate-400">
            No niches match your filter.
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredNiches.map((niche, idx) => (
              <div
                key={niche.niche_slug}
                role="button"
                tabIndex={0}
                onClick={() => void handleOpenNiche(niche)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    void handleOpenNiche(niche);
                  }
                }}
                className="group w-full text-left rounded-xl border border-borderline bg-surface/95 p-5 transition-all hover:border-emerald-500/40 hover:bg-elevated/60 cursor-pointer focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-emerald-500/40 bg-emerald-500/15 px-1.5 text-xs font-mono font-semibold text-emerald-300 tabular-nums">
                        #{idx + 1}
                      </span>
                      <h2 className="text-base sm:text-lg font-semibold text-slate-100 group-hover:text-emerald-200 transition-colors">
                        {niche.display_name}
                      </h2>
                      <ArrowUpRight className="h-4 w-4 text-slate-500 group-hover:text-emerald-300 transition-colors" />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      {niche.target_industry && (
                        <span className="rounded-full border border-borderline bg-elevated px-2.5 py-0.5 text-slate-300">
                          {niche.target_industry}
                        </span>
                      )}
                      <span className="font-mono text-slate-500">{niche.niche_slug}</span>
                      <span className="text-slate-600">•</span>
                      <span>Seen {formatRelativeTime(niche.last_seen_at)}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 shrink-0">
                    <div className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-center">
                      <div className="text-[10px] font-mono uppercase text-emerald-300/80">
                        Opportunity
                      </div>
                      <div className="text-sm font-semibold text-emerald-300 tabular-nums">
                        {formatScore(niche.opportunity_score, 1)}
                      </div>
                    </div>

                    <div className="rounded-lg border border-borderline bg-canvas/70 px-3 py-2 text-center">
                      <div className="text-[10px] font-mono uppercase text-slate-400">
                        Signals
                      </div>
                      <div className="text-sm font-semibold text-slate-100 tabular-nums">
                        {niche.signal_count}
                      </div>
                    </div>

                    <div className="rounded-lg border border-borderline bg-canvas/70 px-3 py-2 text-center">
                      <div className="text-[10px] font-mono uppercase text-slate-400">
                        Avg Value
                      </div>
                      <div className="text-sm font-semibold text-slate-100 tabular-nums">
                        {formatAud(niche.avg_value_aud)}
                      </div>
                    </div>

                    <div className="rounded-lg border border-borderline bg-canvas/70 px-3 py-2 text-center">
                      <div className="text-[10px] font-mono uppercase text-slate-400">
                        Proof
                      </div>
                      <div className="text-sm font-semibold text-cyan-300 tabular-nums">
                        {formatScore(niche.avg_proof_score, 1)}/10
                      </div>
                    </div>

                    <div className="rounded-lg border border-borderline bg-canvas/70 px-3 py-2 text-center col-span-2 sm:col-span-1">
                      <div className="text-[10px] font-mono uppercase text-slate-400">
                        Buildability
                      </div>
                      <div className="text-sm font-semibold text-cyan-300 tabular-nums">
                        {formatScore(niche.avg_buildability, 1)}/10
                      </div>
                    </div>
                  </div>
                </div>

                {Array.isArray(niche.recommended_keywords) &&
                  niche.recommended_keywords.length > 0 && (
                    <div className="mt-3.5 pt-3 border-t border-borderline/70 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 mr-1">
                        Keywords:
                      </span>
                      {niche.recommended_keywords.map((kw) => (
                        <button
                          key={kw}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleCopyKeyword(kw);
                          }}
                          title="Copy keyword"
                          className="inline-flex items-center gap-1 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-2.5 py-0.5 text-xs text-cyan-200 hover:border-cyan-400/50 hover:bg-cyan-500/20 transition-colors"
                        >
                          <Copy className="h-2.5 w-2.5 opacity-70" />
                          <span>{kw}</span>
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            ))}
          </div>
        )}
      </div>

      <NicheDrilldownDrawer
        niche={selectedNiche}
        signals={signals}
        loadingSignals={loadingSignals}
        signalError={signalError}
        onClose={() => setSelectedNiche(null)}
        onCopyKeyword={(kw) => void handleCopyKeyword(kw)}
      />
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </AppShell>
  );
}
