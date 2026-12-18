import { AlertTriangle, IndianRupee, PlugZap, ShieldCheck } from 'lucide-react';
import type { StrategyKey } from '../../lib/formatters';
import type { StrategyMetrics } from '../../types/simulation';

interface KpiCardsProps {
  baseline: StrategyMetrics;
  optimized: StrategyMetrics;
  strategy: StrategyKey;
  isStale: boolean;
}

export function KpiCards({ baseline, optimized, strategy, isStale }: KpiCardsProps) {
  const active = strategy === 'optimized' ? optimized : baseline;
  const other = strategy === 'optimized' ? baseline : optimized;
  const otherLabel = strategy === 'optimized' ? 'Baseline' : 'Resilience-first LP';

  const critPct = active.critical_service_ratio_percent;
  const otherCritPct = other.critical_service_ratio_percent;
  const critImproved =
    critPct !== null &&
    baseline.critical_service_ratio_percent !== null &&
    strategy === 'optimized' &&
    critPct > baseline.critical_service_ratio_percent + 0.05;
  const critShortfall = critPct !== null && critPct < 99.9;

  const costDiff = active.illustrative_grid_cost_inr - baseline.illustrative_grid_cost_inr;
  const gridDiff = active.total_grid_import_kwh - baseline.total_grid_import_kwh;
  const unservedDiff = active.total_unserved_kwh - baseline.total_unserved_kwh;
  const hasUnservedCritical = active.total_unserved_critical_kwh > 1e-3;
  const hasUnservedAny = active.total_unserved_kwh > 1e-3;

  return (
    <section
      aria-label="Key Performance Indicators"
      className={`grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 ${
        isStale ? 'opacity-75 transition-opacity' : ''
      }`}
    >
      {/* KPI 1: Critical Power Served */}
      <div className="rounded-2xl border border-[#DCE5EF] bg-white p-5 shadow-xs">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                critShortfall
                  ? 'bg-[#D94C4C]/12 text-[#D94C4C]'
                  : 'bg-[#16865D]/12 text-[#16865D]'
              }`}
            >
              <ShieldCheck className="h-5 w-5" />
            </div>
            <p className="text-sm font-semibold text-[#172B4D]">Critical Power Served</p>
          </div>
          {critImproved ? (
            <span className="rounded-full bg-[#16865D]/12 px-2.5 py-0.5 text-xs font-semibold text-[#16865D]">
              +{(critPct! - baseline.critical_service_ratio_percent!).toFixed(1)}%
            </span>
          ) : critShortfall ? (
            <span className="rounded-full bg-[#D94C4C]/12 px-2.5 py-0.5 text-xs font-semibold text-[#D94C4C]">
              Shortfall
            </span>
          ) : null}
        </div>
        <p
          className={`mt-3 text-3xl font-bold tracking-tight tabular-nums ${
            critShortfall ? 'text-[#D94C4C]' : 'text-[#16865D]'
          }`}
        >
          {critPct === null ? 'N/A' : `${critPct.toFixed(1)}%`}
        </p>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#EDF3F8]">
          <div
            className={`h-full transition-all duration-500 ${
              critShortfall ? 'bg-[#D94C4C]' : 'bg-[#16865D]'
            }`}
            style={{ width: `${Math.min(100, Math.max(0, critPct ?? 0))}%` }}
          />
        </div>
        <p className="mt-3 text-sm tabular-nums text-[#52657D]">
          {otherLabel}:{' '}
          <span className="font-semibold text-[#172B4D]">
            {otherCritPct === null ? 'N/A' : `${otherCritPct.toFixed(1)}%`}
          </span>
        </p>
      </div>

      {/* KPI 2: Grid Electricity */}
      <div className="rounded-2xl border border-[#DCE5EF] bg-white p-5 shadow-xs">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3478C8]/12 text-[#3478C8]">
              <PlugZap className="h-5 w-5" />
            </div>
            <p className="text-sm font-semibold text-[#172B4D]">Grid Electricity</p>
          </div>
          {strategy === 'optimized' && Math.abs(gridDiff) > 0.01 ? (
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                gridDiff > 0
                  ? 'bg-[#E58B28]/14 text-[#B86814]'
                  : 'bg-[#16865D]/12 text-[#16865D]'
              }`}
            >
              {gridDiff > 0 ? `+${gridDiff.toFixed(2)}` : gridDiff.toFixed(2)} kWh
            </span>
          ) : null}
        </div>
        <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums text-[#172B4D]">
          {active.total_grid_import_kwh.toFixed(2)}{' '}
          <span className="text-base font-semibold text-[#52657D]">kWh</span>
        </p>
        <p className="mt-3 text-xs font-medium text-[#52657D]">
          Total facility demand: {active.total_load_kwh.toFixed(2)} kWh
        </p>
        <p className="mt-1.5 text-sm tabular-nums text-[#52657D]">
          {otherLabel}:{' '}
          <span className="font-semibold text-[#172B4D]">
            {other.total_grid_import_kwh.toFixed(2)} kWh
          </span>
        </p>
      </div>

      {/* KPI 3: Estimated Electricity Cost */}
      <div className="rounded-2xl border border-[#DCE5EF] bg-white p-5 shadow-xs">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E9A326]/16 text-[#B8770E]">
              <IndianRupee className="h-5 w-5" />
            </div>
            <p className="text-sm font-semibold text-[#172B4D]">Estimated Cost</p>
          </div>
          {strategy === 'optimized' && Math.abs(costDiff) > 0.01 ? (
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                costDiff > 0
                  ? 'bg-[#E58B28]/14 text-[#B86814]'
                  : 'bg-[#16865D]/12 text-[#16865D]'
              }`}
            >
              {costDiff > 0 ? `+₹${costDiff.toFixed(2)}` : `-₹${Math.abs(costDiff).toFixed(2)}`}
            </span>
          ) : null}
        </div>
        <p
          className={`mt-3 text-3xl font-bold tracking-tight tabular-nums ${
            strategy === 'optimized' && costDiff > 0.05 ? 'text-[#B86814]' : 'text-[#172B4D]'
          }`}
        >
          ₹{active.illustrative_grid_cost_inr.toFixed(2)}
        </p>
        <p className="mt-3 text-xs font-medium text-[#52657D]">
          Illustrative ₹6 / ₹7 / ₹10 per kWh TOU
        </p>
        <p className="mt-1.5 text-sm tabular-nums text-[#52657D]">
          {otherLabel}:{' '}
          <span className="font-semibold text-[#172B4D]">
            ₹{other.illustrative_grid_cost_inr.toFixed(2)}
          </span>
        </p>
      </div>

      {/* KPI 4: Unserved Electricity */}
      <div className="rounded-2xl border border-[#DCE5EF] bg-white p-5 shadow-xs">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                hasUnservedCritical
                  ? 'bg-[#D94C4C]/12 text-[#D94C4C]'
                  : hasUnservedAny
                  ? 'bg-[#E58B28]/14 text-[#B86814]'
                  : 'bg-[#16865D]/12 text-[#16865D]'
              }`}
            >
              <AlertTriangle className="h-5 w-5" />
            </div>
            <p className="text-sm font-semibold text-[#172B4D]">Unserved Energy</p>
          </div>
          {strategy === 'optimized' && unservedDiff < -0.05 ? (
            <span className="rounded-full bg-[#16865D]/12 px-2.5 py-0.5 text-xs font-semibold text-[#16865D]">
              {unservedDiff.toFixed(2)} kWh
            </span>
          ) : null}
        </div>
        <p
          className={`mt-3 text-3xl font-bold tracking-tight tabular-nums ${
            hasUnservedCritical
              ? 'text-[#D94C4C]'
              : hasUnservedAny
              ? 'text-[#B86814]'
              : 'text-[#16865D]'
          }`}
        >
          {active.total_unserved_kwh.toFixed(2)}{' '}
          <span className="text-base font-semibold text-[#52657D]">kWh</span>
        </p>
        <p className="mt-3 text-xs font-medium tabular-nums text-[#52657D]">
          Critical: {active.total_unserved_critical_kwh.toFixed(2)} · Non-crit:{' '}
          {active.total_unserved_noncritical_kwh.toFixed(2)} kWh
        </p>
        <p className="mt-1.5 text-sm tabular-nums text-[#52657D]">
          {otherLabel}:{' '}
          <span className="font-semibold text-[#172B4D]">
            {other.total_unserved_kwh.toFixed(2)} kWh
          </span>
        </p>
      </div>
    </section>
  );
}
