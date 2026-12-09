'use client';

import { useEffect, useState } from 'react';
import {
  Bot,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  FileCode2,
  Loader2,
  RotateCcw,
  Save,
  Send,
  Trash2,
  Trophy,
} from 'lucide-react';
import {
  formatAud,
  formatRelativeTime,
  formatScore,
  getScoreTone,
  getStatusMeta,
  toSafeExternalUrl,
} from '@/lib/format';
import type { TriggerWorkerResult } from '@/hooks/useJobsRealtime';
import type { Job, JobStatus } from '@/types/database';

interface JobCardProps {
  job: Job;
  onStatusChange: (jobId: string, status: JobStatus) => Promise<boolean>;
  onSaveProposal: (jobId: string, proposal: string) => Promise<boolean>;
  onTriggerWorker: (jobId: string) => Promise<TriggerWorkerResult>;
  onOpenDeliverable: (job: Job) => void;
  onNotify: (tone: 'success' | 'info' | 'warning' | 'error', message: string) => void;
}

export function JobCard({
  job,
  onStatusChange,
  onSaveProposal,
  onTriggerWorker,
  onOpenDeliverable,
  onNotify,
}: JobCardProps) {
  const [proposal, setProposal] = useState(job.draft_proposal ?? '');
  const [expanded, setExpanded] = useState(job.status === 'new');
  const [savingDraft, setSavingDraft] = useState(false);
  const [triggering, setTriggering] = useState(false);
  const [copiedOnly, setCopiedOnly] = useState(false);

  useEffect(() => {
    setProposal(job.draft_proposal ?? '');
  }, [job.draft_proposal]);

  const isDirty = proposal !== (job.draft_proposal ?? '');
  const statusMeta = getStatusMeta(job.status);
  const safeSourceUrl = toSafeExternalUrl(job.source_url);

  const handleSaveDraft = async () => {
    setSavingDraft(true);
    const ok = await onSaveProposal(job.id, proposal);
    setSavingDraft(false);
    if (ok) {
      onNotify('success', 'Draft proposal saved.');
    } else {
      onNotify('error', 'Failed to save draft proposal.');
    }
  };

  const handleCopyOnly = async () => {
    try {
      await navigator.clipboard.writeText(proposal);
      setCopiedOnly(true);
      onNotify('info', 'Proposal copied to clipboard.');
      setTimeout(() => setCopiedOnly(false), 1800);
    } catch {
      onNotify('error', 'Could not access clipboard.');
    }
  };

  const handleApproveAndApply = async () => {
    if (isDirty) {
      await onSaveProposal(job.id, proposal);
    }

    if (proposal.trim()) {
      try {
        await navigator.clipboard.writeText(proposal);
      } catch {
        onNotify('warning', 'Clipboard blocked—opened source URL, copy pitch manually.');
      }
    }

    if (safeSourceUrl !== '#') {
      window.open(safeSourceUrl, '_blank', 'noopener,noreferrer');
    }
    const ok = await onStatusChange(job.id, 'applied');
    if (ok) {
      onNotify(
        'success',
        'Proposal copied, listing opened in a new tab, and job marked Applied.'
      );
    }
  };

  const handleMarkWon = async () => {
    setTriggering(true);
    const result = await onTriggerWorker(job.id);
    setTriggering(false);

    if (result.ok) {
      onNotify('success', result.message);
    } else if (result.code === 'WEBHOOK_NOT_CONFIGURED') {
      onNotify(
        'warning',
        'Marked Won. Set N8N_WORKER_WEBHOOK_URL in .env.local to fire the n8n Worker Agent.'
      );
    } else {
      onNotify('error', result.message);
    }
  };

  const handleDismiss = async () => {
    const ok = await onStatusChange(job.id, 'dismissed');
    if (ok) {
      onNotify('info', 'Job moved to Dismissed.');
    }
  };

  const handleRestore = async () => {
    const ok = await onStatusChange(job.id, 'new');
    if (ok) {
      onNotify('success', 'Job restored to New queue.');
    }
  };

  return (
    <article className="rounded-xl border border-borderline bg-surface/95 p-5 shadow-lg transition-colors hover:border-slate-700">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusMeta.badgeClass}`}
            >
              {job.status === 'in_progress' && (
                <Loader2 className="h-3 w-3 animate-spin" />
              )}
              {statusMeta.label}
            </span>

            {job.niche_slug && (
              <span className="rounded-full border border-borderline bg-elevated px-2.5 py-0.5 text-[11px] font-mono text-slate-300">
                {job.niche_slug}
              </span>
            )}

            <span className="text-xs text-slate-500 font-mono">
              {formatRelativeTime(job.created_at)}
            </span>
          </div>

          <h3 className="text-base sm:text-lg font-semibold text-slate-100 leading-snug">
            {job.title}
          </h3>

          {job.description && (
            <p className="text-sm text-slate-300/90 leading-relaxed line-clamp-3">
              {job.description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 shrink-0">
          <div className="rounded-lg border border-borderline bg-elevated/80 px-3 py-2 text-right">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
              Budget
            </div>
            <div className="text-sm font-semibold text-emerald-300 tabular-nums">
              {formatAud(job.budget_aud)}
            </div>
          </div>

          <div
            className={`rounded-lg border px-3 py-2 text-center ${getScoreTone(
              job.win_score,
              85,
              70
            )}`}
          >
            <div className="text-[10px] font-mono uppercase tracking-wider opacity-80">
              Win Score
            </div>
            <div className="text-sm font-semibold tabular-nums">
              {formatScore(job.win_score)}/100
            </div>
          </div>

          <div
            className={`rounded-lg border px-3 py-2 text-center ${getScoreTone(
              job.ai_solvability,
              90,
              80
            )}`}
          >
            <div className="text-[10px] font-mono uppercase tracking-wider opacity-80">
              AI Solvability
            </div>
            <div className="text-sm font-semibold tabular-nums">
              {formatScore(job.ai_solvability)}%
            </div>
          </div>
        </div>
      </div>

      {job.reasoning && (
        <div className="mt-4 rounded-lg border border-cyan-500/20 bg-cyan-500/5 px-3.5 py-2.5 text-xs sm:text-sm text-slate-300 flex items-start gap-2.5">
          <Bot className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{job.reasoning}</p>
        </div>
      )}

      <div className="mt-4 border-t border-borderline pt-3.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-cyan-300 transition-colors"
          >
            {expanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
            <span>
              {expanded ? 'Hide Draft Proposal' : 'Edit / View Draft Proposal'}
            </span>
            {isDirty && (
              <span className="ml-1 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-mono text-amber-300">
                Unsaved
              </span>
            )}
          </button>

          <a
            href={safeSourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-cyan-300 transition-colors"
          >
            <span>Source Listing</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {expanded && (
          <div className="mt-3 space-y-2.5">
            <textarea
              value={proposal}
              onChange={(e) => setProposal(e.target.value)}
              rows={4}
              placeholder="Write or refine your tailored human-in-the-loop proposal..."
              className="w-full rounded-lg border border-borderline bg-canvas px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-500/60 focus:outline-none focus:ring-1 focus:ring-cyan-500/40 leading-relaxed"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-slate-500">
                {proposal.length} chars · Human-in-the-loop submission only
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyOnly}
                  disabled={!proposal.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-borderline bg-elevated px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white disabled:opacity-40 transition-colors"
                >
                  {copiedOnly ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedOnly ? 'Copied' : 'Copy Pitch'}</span>
                </button>
                {isDirty && (
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    disabled={savingDraft}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-50 transition-colors"
                  >
                    {savingDraft ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}
                    <span>Save Draft</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-borderline pt-4">
        <div className="flex flex-wrap items-center gap-2">
          {(job.status === 'new' || job.status === 'approved') && (
            <button
              type="button"
              onClick={handleApproveAndApply}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition-colors"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Approve &amp; Apply</span>
            </button>
          )}

          {job.status === 'applied' && (
            <button
              type="button"
              onClick={handleCopyOnly}
              disabled={!proposal.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-borderline bg-elevated px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-slate-500 hover:text-white disabled:opacity-40 transition-colors"
            >
              {copiedOnly ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedOnly ? 'Copied Pitch' : 'Copy Pitch Again'}</span>
            </button>
          )}

          {(job.status === 'new' ||
            job.status === 'approved' ||
            job.status === 'applied') && (
            <button
              type="button"
              onClick={handleMarkWon}
              disabled={triggering}
              className={
                job.status === 'applied'
                  ? 'inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition-colors'
                  : 'inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-50 transition-colors'
              }
            >
              {triggering ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trophy className="h-3.5 w-3.5" />
              )}
              <span>Mark Won (Start Agent)</span>
            </button>
          )}

          {(job.status === 'won' || job.status === 'in_progress') && (
            <button
              type="button"
              onClick={handleMarkWon}
              disabled={triggering}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-50 transition-colors"
            >
              {triggering ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RotateCcw className="h-3.5 w-3.5" />
              )}
              <span>Re-trigger Agent</span>
            </button>
          )}

          {(job.status === 'review_ready' || Boolean(job.deliverable_output)) && (
            <button
              type="button"
              onClick={() => onOpenDeliverable(job)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition-colors"
            >
              <FileCode2 className="h-3.5 w-3.5" />
              <span>View Deliverable</span>
            </button>
          )}
        </div>

        <div>
          {job.status === 'dismissed' ? (
            <button
              type="button"
              onClick={handleRestore}
              className="inline-flex items-center gap-1.5 rounded-lg border border-borderline bg-elevated px-3 py-2 text-xs font-medium text-slate-300 hover:text-white transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Restore Lead</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleDismiss}
              className="inline-flex items-center gap-1.5 rounded-lg border border-borderline bg-transparent px-3 py-2 text-xs font-medium text-slate-400 hover:border-rose-500/40 hover:text-rose-300 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Dismiss</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
