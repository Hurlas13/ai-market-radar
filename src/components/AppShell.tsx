'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, Briefcase, Radar, RefreshCw } from 'lucide-react';
import type { RealtimeConnectionStatus } from '@/hooks/useJobsRealtime';

interface AppShellProps {
  realtimeStatus: RealtimeConnectionStatus;
  onRefresh?: () => void;
  refreshing?: boolean;
  children: React.ReactNode;
}

export function AppShell({
  realtimeStatus,
  onRefresh,
  refreshing = false,
  children,
}: AppShellProps) {
  const pathname = usePathname();

  const statusBadge = (() => {
    switch (realtimeStatus) {
      case 'connected':
        return {
          dot: 'bg-emerald-400 animate-pulse',
          pill: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300',
          text: 'Realtime Connected',
        };
      case 'connecting':
        return {
          dot: 'bg-cyan-400 animate-pulse',
          pill: 'border-cyan-500/35 bg-cyan-500/10 text-cyan-300',
          text: 'Connecting Realtime',
        };
      case 'demo':
        return {
          dot: 'bg-amber-400',
          pill: 'border-amber-500/35 bg-amber-500/10 text-amber-300',
          text: 'Demo Mode · Add .env.local',
        };
      case 'error':
        return {
          dot: 'bg-rose-400',
          pill: 'border-rose-500/35 bg-rose-500/10 text-rose-300',
          text: 'Realtime Offline',
        };
    }
  })();

  const isQueue = pathname === '/';
  const isRadar = pathname.startsWith('/radar');

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 border-b border-borderline bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6 min-w-0">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <div className="h-9 w-9 rounded-lg border border-cyan-500/40 bg-cyan-500/15 flex items-center justify-center text-cyan-300 shadow-[0_0_20px_rgba(6,182,212,0.18)]">
                <Activity className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <div className="text-sm font-semibold tracking-tight text-slate-100">
                  AI Market Radar
                </div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  Job Hunter Ops
                </div>
              </div>
            </Link>

            <nav className="flex items-center gap-1 rounded-lg border border-borderline bg-surface p-1">
              <Link
                href="/"
                className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                  isQueue
                    ? 'bg-elevated text-cyan-300 border border-cyan-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                <Briefcase className="h-4 w-4" />
                <span>Job Queue</span>
              </Link>
              <Link
                href="/radar"
                className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                  isRadar
                    ? 'bg-elevated text-emerald-300 border border-emerald-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                <Radar className="h-4 w-4" />
                <span>AI Money Radar</span>
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div
              className={`hidden sm:inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${statusBadge.pill}`}
            >
              <span className={`h-2 w-2 rounded-full ${statusBadge.dot}`} />
              <span>{statusBadge.text}</span>
            </div>

            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing}
                aria-label="Refresh data"
                className="inline-flex items-center gap-1.5 rounded-lg border border-borderline bg-surface px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-white transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                <span className="hidden md:inline">Sync</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>
    </div>
  );
}
