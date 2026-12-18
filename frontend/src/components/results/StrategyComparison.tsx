import { CheckCircle2, Info } from 'lucide-react';
import { buildTradeoffExplanation, type StrategyKey } from '../../lib/formatters';
import type { SimulationResponse } from '../../types/simulation';

interface StrategyComparisonProps {
  result: SimulationResponse;
  strategy: StrategyKey;
  onSelectStrategy: (strategy: StrategyKey) => void;
}

export function StrategyComparison({
  result,
  strategy,
  onSelectStrategy,
}: StrategyComparisonProps) {
  const b = result.baseline.metrics;
  const o = result.optimized.metrics;
  const tradeoffText = buildTradeoffExplanation(result);

  const fmtPct = (v: number | null) => (v === null ? 'N/A' : `${v.toFixed(1)}%`);

  return (
    <section className="rounded-2xl border border-[#DCE5EF] bg-white p-5 shadow-xs">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-[#172B4D]">Strategy Comparison</h3>
        <p className="text-sm text-[#52657D]">
          Select either strategy to inspect its 3D power flows, KPIs, and hourly schedule.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Baseline — Neutral Slate Styling */}
        <button
          type="button"
          onClick={() => onSelectStrategy('baseline')}
          className={`rounded-xl border p-4 text-left transition ${
            strategy === 'baseline'
              ? 'border-[#3478C8] bg-[#EDF3F8] ring-2 ring-[#3478C8]/20'
              : 'border-[#DCE5EF] bg-[#F8FAFD] hover:bg-[#EDF3FA]'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-wide text-[#52657D]">
              SELF-CONSUMPTION BASELINE
            </span>
            {strategy === 'baseline' ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#3478C8]">
                <CheckCircle2 className="h-4 w-4" /> Active
              </span>
            ) : null}
          </div>
          <ul className="mt-2.5 space-y-1 text-sm text-[#52657D]">
            <li>• Uses solar energy immediately for building demand</li>
            <li>• Stores surplus solar energy in the battery</li>
            <li>• Discharges battery whenever solar is insufficient</li>
          </ul>
          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#DCE5EF] pt-3 text-sm tabular-nums">
            <div>
              <span className="block text-xs text-[#718198]">Critical Served</span>
              <span className="font-bold text-[#172B4D]">
                {fmtPct(b.critical_service_ratio_percent)}
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#718198]">Grid Cost</span>
              <span className="font-bold text-[#172B4D]">
                ₹{b.illustrative_grid_cost_inr.toFixed(2)}
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#718198]">Unserved</span>
              <span className="font-bold text-[#172B4D]">
                {b.total_unserved_kwh.toFixed(2)} kWh
              </span>
            </div>
          </div>
        </button>

        {/* Resilience-oriented LP — Emerald Green Styling */}
        <button
          type="button"
          onClick={() => onSelectStrategy('optimized')}
          className={`rounded-xl border p-4 text-left transition ${
            strategy === 'optimized'
              ? 'border-[#16865D] bg-[#16865D]/6 ring-2 ring-[#16865D]/20'
              : 'border-[#DCE5EF] bg-[#F8FAFD] hover:bg-[#EDF3FA]'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-wide text-[#16865D]">
              RESILIENCE-ORIENTED OPTIMIZATION
            </span>
            {strategy === 'optimized' ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16865D]">
                <CheckCircle2 className="h-4 w-4" /> Active
              </span>
            ) : null}
          </div>
          <ul className="mt-2.5 space-y-1 text-sm text-[#52657D]">
            <li>• Constrained linear programming (SciPy HiGHS)</li>
            <li>• Reserves battery energy ahead of scheduled outages</li>
            <li>• Prioritizes critical facility demand under scarcity</li>
          </ul>
          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#DCE5EF] pt-3 text-sm tabular-nums">
            <div>
              <span className="block text-xs text-[#718198]">Critical Served</span>
              <span className="font-bold text-[#16865D]">
                {fmtPct(o.critical_service_ratio_percent)}
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#718198]">Grid Cost</span>
              <span className="font-bold text-[#172B4D]">
                ₹{o.illustrative_grid_cost_inr.toFixed(2)}
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#718198]">Unserved</span>
              <span className="font-bold text-[#172B4D]">
                {o.total_unserved_kwh.toFixed(2)} kWh
              </span>
            </div>
          </div>
        </button>
      </div>

      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#DCE5EF] bg-[#EDF3F8] p-3.5 text-sm text-[#172B4D]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3478C8]" />
        <p className="leading-relaxed">{tradeoffText}</p>
      </div>
    </section>
  );
}
