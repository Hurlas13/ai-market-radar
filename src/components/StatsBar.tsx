'use client';

import { Bot, DollarSign, Send, Sparkles } from 'lucide-react';
import { formatAud } from '@/lib/format';
import type { Job } from '@/types/database';

interface StatsBarProps {
  jobs: Job[];
}

export function StatsBar({ jobs }: StatsBarProps) {
  const activeLeads = jobs.filter(
    (j) => j.status === 'new' || j.status === 'approved'
  ).length;

  const appliedCount = jobs.filter((j) => j.status === 'applied').length;

  const wonOrInProgress = jobs.filter(
    (j) =>
      j.status === 'won' ||
      j.status === 'in_progress' ||
      j.status === 'review_ready'
  );

  const reviewReadyCount = jobs.filter((j) => j.status === 'review_ready').length;

  const totalPipelineAud = jobs
    .filter((j) => j.status !== 'dismissed')
    .reduce((sum, job) => sum + (Number(job.budget_aud) || 0), 0);

  const cards = [
    {
      label: 'Active Leads',
      value: activeLeads.toString(),
      sub: 'Ready for 1-click pitch',
      icon: Sparkles,
      accent: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10',
    },
    {
      label: 'Applied Count',
      value: appliedCount.toString(),
      sub: 'Awaiting client award',
      icon: Send,
      accent: 'text-indigo-400 border-indigo-500/30 bg-indigo-500/10',
    },
    {
      label: 'Won / In-Progress',
      value: wonOrInProgress.length.toString(),
      sub: `${reviewReadyCount} ready for review`,
      icon: Bot,
      accent: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
    },
    {
      label: 'Total Pipeline Value',
      value: formatAud(totalPipelineAud),
      sub: 'Excluding dismissed leads',
      icon: DollarSign,
      accent: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
    },
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-xl border border-borderline bg-surface/90 p-4 flex items-start justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                {card.label}
              </p>
              <p className="mt-1.5 text-2xl font-semibold text-slate-100 tabular-nums truncate">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
            </div>
            <div
              className={`h-9 w-9 rounded-lg border flex items-center justify-center shrink-0 ${card.accent}`}
            >
              <Icon className="h-4 w-4" />
            </div>
          </div>
        );
      })}
    </section>
  );
}
