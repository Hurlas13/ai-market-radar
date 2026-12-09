'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Loader2, Radio, X } from 'lucide-react';
import {
  formatAud,
  formatRelativeTime,
  formatScore,
  getScoreTone,
  toSafeExternalUrl,
} from '@/lib/format';
import type { AiNiche, AiSignal } from '@/types/database';

interface NicheDrilldownDrawerProps {
  niche: AiNiche | null;
  signals: AiSignal[];
  loadingSignals: boolean;
  signalError: string | null;
  onClose: () => void;
  onCopyKeyword: (keyword: string) => void;
}

export function NicheDrilldownDrawer({
  niche,
  signals,
  loadingSignals,
  signalError,
  onClose,
  onCopyKeyword,
}: NicheDrilldownDrawerProps) {
  const [copiedKw, setCopiedKw] = useState<string | null>(null);

  useEffect(() => {
    if (!niche) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [niche, onClose]);

  if (!niche) return null;

  const handleKeywordClick = (kw: string) => {
    onCopyKeyword(kw);
    setCopiedKw(kw);
    setTimeout(() => setCopiedKw(null), 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Signals for ${niche.display_name}`}
    >
      <div
        className="relative h-full w-full max-w-2xl border-l border-borderline bg-surface shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-borderline px-6 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-mono font-semibold text-emerald-300 tabular-nums">
                Score {formatScore(niche.opportunity_score, 1)}
              </span>
              {niche.target_industry && (
                <span className="text-xs text-slate-400">{niche.target_industry}</span>
              )}
            </div>
            <h2 className="mt-2 text-lg font-semibold text-slate-100 leading-snug">
              {niche.display_name}
            </h2>
            <p className="mt-0.5 text-xs font-mono text-slate-500">{niche.niche_slug}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close niche drawer"
            className="rounded-lg border border-borderline bg-elevated p-2 text-slate-400 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-lg border border-borderline bg-elevated/70 p-3">
              <div className="text-[10px] font-mono uppercase text-slate-400">Signals</div>
              <div className="mt-1 text-base font-semibold text-slate-100 tabular-nums">
                {niche.signal_count}
              </div>
            </div>
            <div className="rounded-lg border border-borderline bg-elevated/70 p-3">
              <div className="text-[10px] font-mono uppercase text-slate-400">Avg Value</div>
              <div className="mt-1 text-base font-semibold text-emerald-300 tabular-nums">
                {formatAud(niche.avg_value_aud)}
              </div>
            </div>
            <div className="rounded-lg border border-borderline bg-elevated/70 p-3">
              <div className="text-[10px] font-mono uppercase text-slate-400">Avg Proof</div>
              <div className="mt-1 text-base font-semibold text-cyan-300 tabular-nums">
                {formatScore(niche.avg_proof_score, 1)}/10
              </div>
            </div>
            <div className="rounded-lg border border-borderline bg-elevated/70 p-3">
              <div className="text-[10px] font-mono uppercase text-slate-400">Buildability</div>
              <div className="mt-1 text-base font-semibold text-cyan-300 tabular-nums">
                {formatScore(niche.avg_buildability, 1)}/10
              </div>
            </div>
          </div>

          {Array.isArray(niche.recommended_keywords) &&
            niche.recommended_keywords.length > 0 && (
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  Scout Search Keywords (Click to Copy)
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {niche.recommended_keywords.map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => handleKeywordClick(kw)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-xs text-cyan-200 hover:bg-cyan-500/20 transition-colors"
                    >
                      {copiedKw === kw ? (
                        <Check className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <Copy className="h-3 w-3 opacity-70" />
                      )}
                      <span>{kw}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Underlying Market Signals ({signals.length})
              </h3>
            </div>

            {loadingSignals ? (
              <div className="flex items-center justify-center gap-2 rounded-xl border border-borderline bg-elevated/40 py-10 text-sm text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
                <span>Loading signals...</span>
              </div>
            ) : signalError ? (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
                {signalError}
              </div>
            ) : signals.length === 0 ? (
              <div className="rounded-xl border border-dashed border-borderline bg-elevated/30 p-8 text-center text-sm text-slate-400">
                <Radio className="mx-auto h-6 w-6 text-slate-500 mb-2" />
                No individual signals found for this niche yet.
              </div>
            ) : (
              signals.map((signal) => (
                <div
                  key={signal.id}
                  className="rounded-xl border border-borderline bg-canvas/80 p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-elevated px-2 py-0.5 text-[11px] font-mono uppercase text-cyan-300 border border-borderline">
                        {signal.source_platform}
                      </span>
                      <span className="text-xs font-mono text-slate-500">
                        {formatRelativeTime(signal.scraped_at)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs tabular-nums">
                      <span className="text-emerald-300 font-semibold">
                        {formatAud(signal.estimated_value_aud)}
                      </span>
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[11px] ${getScoreTone(
                          signal.proof_score,
                          8,
                          6
                        )}`}
                      >
                        Proof {signal.proof_score ?? '—'}/10
                      </span>
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[11px] ${getScoreTone(
                          signal.ai_buildability,
                          8,
                          6
                        )}`}
                      >
                        AI {signal.ai_buildability ?? '—'}/10
                      </span>
                    </div>
                  </div>

                  {signal.raw_title && (
                    <h4 className="text-sm font-semibold text-slate-100 leading-snug">
                      {signal.raw_title}
                    </h4>
                  )}

                  {signal.summary && (
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {signal.summary}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-borderline/60 text-xs text-slate-400">
                    <div className="flex flex-wrap items-center gap-2">
                      {signal.deliverable_type && (
                        <span className="rounded bg-elevated px-2 py-0.5 text-[11px] text-slate-300">
                          {signal.deliverable_type}
                        </span>
                      )}
                      {signal.monetization_model && (
                        <span className="text-[11px] text-slate-400">
                          {signal.monetization_model}
                        </span>
                      )}
                    </div>
                    <a
                      href={toSafeExternalUrl(signal.source_url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 transition-colors"
                    >
                      <span>View Source</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
