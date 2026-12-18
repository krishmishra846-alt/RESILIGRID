import type { StrategyMetrics } from '../../types/simulation';

interface KpiStripProps {
  baseline: StrategyMetrics;
  optimized: StrategyMetrics;
  isStale: boolean;
}

interface KpiCardProps {
  title: string;
  baselineVal: string;
  optimizedVal: string;
  subtitle: string;
  isStale: boolean;
}

function KpiCard({ title, baselineVal, optimizedVal, subtitle, isStale }: KpiCardProps) {
  return (
    <div
      className={`rounded-xl border bg-white p-4 shadow-xs transition ${
        isStale ? 'border-amber-200 opacity-75' : 'border-slate-200'
      }`}
    >
      <p className="text-xs font-medium text-slate-500">{title}</p>
      <div className="mt-2 flex items-baseline justify-between gap-2">
        <div>
          <span className="text-[11px] font-medium uppercase tracking-wide text-emerald-700">
            Optimized
          </span>
          <p className="text-xl font-semibold tabular-nums text-slate-900">{optimizedVal}</p>
        </div>
        <div className="text-right">
          <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
            Baseline
          </span>
          <p className="text-sm font-medium tabular-nums text-slate-600">{baselineVal}</p>
        </div>
      </div>
      <p className="mt-2 text-[11px] text-slate-400">{subtitle}</p>
    </div>
  );
}

export function KpiStrip({ baseline, optimized, isStale }: KpiStripProps) {
  const fmtRatio = (v: number | null) => (v === null ? 'N/A' : `${v.toFixed(1)}%`);

  return (
    <section aria-label="Key Performance Indicators" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        title="Critical-Load Service Ratio"
        optimizedVal={fmtRatio(optimized.critical_service_ratio_percent)}
        baselineVal={fmtRatio(baseline.critical_service_ratio_percent)}
        subtitle="Share of critical demand served"
        isStale={isStale}
      />
      <KpiCard
        title="Total Grid Import"
        optimizedVal={`${optimized.total_grid_import_kwh.toFixed(2)} kWh`}
        baselineVal={`${baseline.total_grid_import_kwh.toFixed(2)} kWh`}
        subtitle="24h energy imported from grid"
        isStale={isStale}
      />
      <KpiCard
        title="Illustrative Energy Cost"
        optimizedVal={`₹${optimized.illustrative_grid_cost_inr.toFixed(2)}`}
        baselineVal={`₹${baseline.illustrative_grid_cost_inr.toFixed(2)}`}
        subtitle="Synthetic TOU tariff × grid import"
        isStale={isStale}
      />
      <KpiCard
        title="Total Unserved Energy"
        optimizedVal={`${optimized.total_unserved_kwh.toFixed(2)} kWh`}
        baselineVal={`${baseline.total_unserved_kwh.toFixed(2)} kWh`}
        subtitle="Critical + non-critical shortfall"
        isStale={isStale}
      />
    </section>
  );
}
