import type { JobStatus } from '@/types/database';

export function formatAud(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return 'TBD';
  }
  const numeric = Number(amount);
  return `$${numeric.toLocaleString('en-AU', {
    maximumFractionDigits: 0,
  })} AUD`;
}

export function formatScore(val: number | null | undefined, decimals = 0): string {
  if (val === null || val === undefined || Number.isNaN(Number(val))) {
    return '—';
  }
  return Number(val).toFixed(decimals);
}

export function formatRelativeTime(iso: string | null | undefined): string {
  if (!iso) return 'Just now';
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return 'Just now';

  const diffSeconds = Math.floor((Date.now() - time) / 1000);
  if (diffSeconds < 60) return 'Just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return new Date(iso).toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'short',
  });
}

export function getScoreTone(score: number | null | undefined, thresholdHigh = 85, thresholdMid = 70): string {
  if (score === null || score === undefined) {
    return 'border-slate-700/80 bg-slate-800/60 text-slate-300';
  }
  if (score >= thresholdHigh) {
    return 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300';
  }
  if (score >= thresholdMid) {
    return 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300';
  }
  return 'border-amber-500/40 bg-amber-500/15 text-amber-300';
}

export function getStatusMeta(status: JobStatus): {
  label: string;
  badgeClass: string;
} {
  switch (status) {
    case 'new':
      return {
        label: 'New Lead',
        badgeClass: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300',
      };
    case 'approved':
      return {
        label: 'Approved',
        badgeClass: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
      };
    case 'applied':
      return {
        label: 'Applied',
        badgeClass: 'border-indigo-500/40 bg-indigo-500/15 text-indigo-300',
      };
    case 'won':
      return {
        label: 'Won · Queued',
        badgeClass: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
      };
    case 'in_progress':
      return {
        label: 'Agent Working',
        badgeClass: 'border-amber-500/50 bg-amber-500/20 text-amber-200',
      };
    case 'review_ready':
      return {
        label: 'Review Ready',
        badgeClass: 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300',
      };
    case 'dismissed':
      return {
        label: 'Dismissed',
        badgeClass: 'border-slate-700 bg-slate-800/70 text-slate-400',
      };
  }
}

export function toSafeExternalUrl(url: string | null | undefined): string {
  const trimmed = (url ?? '').trim();
  if (!trimmed) return '#';
  const lower = trimmed.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('data:')) {
    return '#';
  }
  if (lower.startsWith('http://') || lower.startsWith('https://')) {
    return trimmed;
  }
  if (trimmed.startsWith('//')) {
    return `https:${trimmed}`;
  }
  return `https://${trimmed.replace(/^\/+/, '')}`;
}
