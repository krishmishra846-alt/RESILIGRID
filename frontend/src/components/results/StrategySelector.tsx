import type { StrategyKey } from '../../lib/formatters';

interface StrategySelectorProps {
  strategy: StrategyKey;
  onChange: (strategy: StrategyKey) => void;
}

export function StrategySelector({ strategy, onChange }: StrategySelectorProps) {
  return (
    <div
      role="tablist"
      aria-label="Operating strategy selector"
      className="inline-flex rounded-xl border border-[#DCE5EF] bg-[#EDF3F8] p-1 text-sm"
    >
      <button
        type="button"
        role="tab"
        aria-selected={strategy === 'baseline'}
        onClick={() => onChange('baseline')}
        className={`rounded-lg px-3.5 py-1.5 font-semibold transition ${
          strategy === 'baseline'
            ? 'bg-white text-[#172B4D] shadow-xs'
            : 'text-[#52657D] hover:text-[#172B4D]'
        }`}
      >
        Baseline
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={strategy === 'optimized'}
        onClick={() => onChange('optimized')}
        className={`rounded-lg px-3.5 py-1.5 font-semibold transition ${
          strategy === 'optimized'
            ? 'bg-[#16865D] text-white shadow-xs'
            : 'text-[#52657D] hover:text-[#172B4D]'
        }`}
      >
        Resilience-first LP
      </button>
    </div>
  );
}
