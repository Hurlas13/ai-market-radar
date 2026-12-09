'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, Download, ExternalLink, FileCode2, X } from 'lucide-react';
import { formatAud, toSafeExternalUrl } from '@/lib/format';
import type { DeliverableOutput, Job } from '@/types/database';

interface DeliverableModalProps {
  job: Job | null;
  onClose: () => void;
  onNotify: (tone: 'success' | 'info' | 'warning' | 'error', message: string) => void;
}

export function DeliverableModal({ job, onClose, onNotify }: DeliverableModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!job) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [job, onClose]);

  if (!job) return null;

  const output: DeliverableOutput = job.deliverable_output ?? {};
  const hasWorkflowJson = Boolean(output.n8n_workflow_json);
  const primaryPayload = hasWorkflowJson
    ? JSON.stringify(output.n8n_workflow_json, null, 2)
    : output.document_markdown
      ? String(output.document_markdown)
      : JSON.stringify(output, null, 2);

  const safeSlug = job.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(primaryPayload);
      setCopied(true);
      onNotify(
        'success',
        hasWorkflowJson
          ? 'n8n workflow JSON copied to clipboard.'
          : 'Deliverable output copied to clipboard.'
      );
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('error', 'Clipboard access denied by browser.');
    }
  };

  const handleDownload = () => {
    const isMarkdown = !hasWorkflowJson && Boolean(output.document_markdown);
    const ext = isMarkdown ? 'md' : 'json';
    const mime = isMarkdown ? 'text/markdown' : 'application/json';
    const blob = new Blob([primaryPayload], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeSlug || 'deliverable'}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onNotify('success', `Downloaded ${safeSlug || 'deliverable'}.${ext}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Deliverable Preview"
    >
      <div
        className="relative h-full w-full max-w-2xl border-l border-borderline bg-surface shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-borderline px-6 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                <FileCode2 className="h-3 w-3" />
                Review Ready
              </span>
              <span className="text-xs font-mono text-slate-400">
                {formatAud(job.budget_aud)}
              </span>
            </div>
            <h2 className="mt-2 text-lg font-semibold text-slate-100 leading-snug">
              {job.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close deliverable drawer"
            className="rounded-lg border border-borderline bg-elevated p-2 text-slate-400 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {output.summary && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
              <p className="text-xs font-mono uppercase tracking-wider text-emerald-300">
                Deliverable Summary
              </p>
              <p className="mt-1.5 text-sm text-slate-100 leading-relaxed">
                {output.summary}
              </p>
            </div>
          )}

          {Array.isArray(output.setup_steps) && output.setup_steps.length > 0 && (
            <div className="rounded-xl border border-borderline bg-elevated/60 p-4">
              <p className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                Deployment Checklist
              </p>
              <ol className="mt-2.5 space-y-2">
                {output.setup_steps.map((step, index) => (
                  <li key={index} className="flex items-start gap-2.5 text-sm text-slate-200">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-cyan-500/40 bg-cyan-500/15 text-[11px] font-mono text-cyan-300">
                      {index + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {output.client_handoff_message && (
            <div className="rounded-xl border border-borderline bg-elevated/60 p-4">
              <p className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Client Handoff Note
              </p>
              <p className="mt-2 text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
                {output.client_handoff_message}
              </p>
            </div>
          )}

          {Array.isArray(output.files) && output.files.length > 0 && (
            <div className="space-y-3">
              <p className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Generated Files ({output.files.length})
              </p>
              {output.files.map((file, idx) => (
                <div
                  key={`${file.path}-${idx}`}
                  className="rounded-xl border border-borderline bg-canvas overflow-hidden"
                >
                  <div className="border-b border-borderline bg-elevated px-3.5 py-2 text-xs font-mono text-cyan-300">
                    {file.path}
                  </div>
                  <pre className="p-3.5 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed">
                    {file.content}
                  </pre>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-xl border border-borderline bg-canvas overflow-hidden">
            <div className="flex items-center justify-between border-b border-borderline bg-elevated px-3.5 py-2">
              <span className="text-xs font-mono text-slate-300">
                {hasWorkflowJson
                  ? 'n8n_workflow_json (Importable JSON)'
                  : output.document_markdown
                    ? 'Deliverable Markdown'
                    : 'deliverable_output.json'}
              </span>
              <span className="text-[11px] font-mono text-slate-500">
                {primaryPayload.length.toLocaleString()} chars
              </span>
            </div>
            <pre className="p-4 text-xs font-mono text-emerald-200/90 overflow-x-auto max-h-[380px] leading-relaxed">
              {primaryPayload}
            </pre>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-borderline bg-elevated/60 px-6 py-4">
          <a
            href={toSafeExternalUrl(job.source_url)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-cyan-300 transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Open Job Source</span>
          </a>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-borderline bg-surface px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-slate-500 transition-colors"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copied ? 'Copied' : '1-Click Copy'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Deliverable</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
