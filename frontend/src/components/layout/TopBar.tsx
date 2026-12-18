import { RotateCcw, Zap } from 'lucide-react';

export type AppStatus = 'ready' | 'simulating' | 'results' | 'stale' | 'error';

interface TopBarProps {
  status: AppStatus;
  onReset: () => void;
  disabled?: boolean;
}

const STATUS_BADGES: Record<AppStatus, { label: string; className: string }> = {
  ready: {
    label: 'Ready',
    className: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  simulating: {
    label: 'Simulating...',
    className: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  results: {
    label: 'Results available',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  stale: {
    label: 'Out of date — rerun',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  error: {
    label: 'Error',
    className: 'bg-red-50 text-red-700 border-red-200',
  },
};

export function TopBar({ status, onReset, disabled }: TopBarProps) {
  const badge = STATUS_BADGES[status];

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-700 text-white shadow-xs">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900 leading-tight">
              ResiliGrid
            </h1>
            <p className="text-xs text-slate-500">
              Microgrid Digital Twin &amp; Resilience Optimizer
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${badge.className}`}
          >
            {badge.label}
          </span>
          <button
            type="button"
            onClick={onReset}
            disabled={disabled}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset demo
          </button>
        </div>
      </div>
    </header>
  );
}
