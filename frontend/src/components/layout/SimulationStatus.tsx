import { Loader2 } from 'lucide-react';

export type AppStatus = 'ready' | 'simulating' | 'results' | 'stale' | 'error';

const STATUS_STYLE: Record<AppStatus, { label: string; dot: string; badge: string }> = {
  ready: {
    label: 'Ready',
    dot: 'bg-[#718198]',
    badge: 'border-[#DCE5EF] bg-[#EDF3F8] text-[#52657D]',
  },
  simulating: {
    label: 'Simulating...',
    dot: 'bg-[#3478C8]',
    badge: 'border-[#3478C8]/30 bg-[#3478C8]/10 text-[#3478C8]',
  },
  results: {
    label: 'Simulation Synced',
    dot: 'bg-[#16865D]',
    badge: 'border-[#16865D]/30 bg-[#16865D]/10 text-[#16865D]',
  },
  stale: {
    label: 'Out of Date',
    dot: 'bg-[#E58B28]',
    badge: 'border-[#E58B28]/35 bg-[#E58B28]/12 text-[#B86814]',
  },
  error: {
    label: 'Backend Error',
    dot: 'bg-[#D94C4C]',
    badge: 'border-[#D94C4C]/35 bg-[#D94C4C]/10 text-[#D94C4C]',
  },
};

export function SimulationStatus({ status }: { status: AppStatus }) {
  const s = STATUS_STYLE[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${s.badge}`}
    >
      {status === 'simulating' ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <span className={`h-2 w-2 rounded-full ${s.dot}`} />
      )}
      {s.label}
    </span>
  );
}
