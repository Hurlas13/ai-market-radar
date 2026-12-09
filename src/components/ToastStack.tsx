'use client';

import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';

export interface ToastItem {
  id: string;
  tone: 'success' | 'info' | 'warning' | 'error';
  message: string;
}

interface ToastStackProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm"
    >
      {toasts.map((toast) => {
        const style = (() => {
          switch (toast.tone) {
            case 'success':
              return {
                box: 'border-emerald-500/40 bg-surface/95 text-emerald-200',
                Icon: CheckCircle2,
                iconColor: 'text-emerald-400',
              };
            case 'warning':
              return {
                box: 'border-amber-500/40 bg-surface/95 text-amber-200',
                Icon: AlertTriangle,
                iconColor: 'text-amber-400',
              };
            case 'error':
              return {
                box: 'border-rose-500/40 bg-surface/95 text-rose-200',
                Icon: XCircle,
                iconColor: 'text-rose-400',
              };
            default:
              return {
                box: 'border-cyan-500/40 bg-surface/95 text-cyan-100',
                Icon: Info,
                iconColor: 'text-cyan-400',
              };
          }
        })();

        const { Icon } = style;

        return (
          <div
            key={toast.id}
            className={`flex items-start gap-2.5 rounded-xl border p-3.5 shadow-xl backdrop-blur-md ${style.box}`}
          >
            <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${style.iconColor}`} />
            <p className="text-xs sm:text-sm leading-snug flex-1">{toast.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="text-slate-400 hover:text-slate-200 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
