import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, XCircle } from 'lucide-react';
import type { SimulationResponse, StrategyValidation } from '../../types/simulation';

interface ValidationPanelProps {
  result: SimulationResponse;
}

function StatusPill({ passed }: { passed: boolean }) {
  return passed ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
      <CheckCircle2 className="h-3 w-3" />
      PASS
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700">
      <XCircle className="h-3 w-3" />
      FAIL
    </span>
  );
}

function ValidationColumn({ title, v }: { title: string; v: StrategyValidation }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">
      <div className="mb-2 flex items-center justify-between">
        <h4 className="text-xs font-semibold text-slate-800">{title}</h4>
        <StatusPill passed={v.all_passed} />
      </div>
      <dl className="space-y-1.5 text-xs">
        <div className="flex items-center justify-between">
          <dt className="text-slate-600">Energy balance (max residual)</dt>
          <dd className="flex items-center gap-2 tabular-nums">
            <span className="text-[11px] text-slate-500">
              {v.max_energy_balance_error_kw.toExponential(2)} kW
            </span>
            <StatusPill passed={v.energy_balance_passed} />
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-slate-600">Battery SOC limits</dt>
          <dd>
            <StatusPill passed={v.soc_limits_passed} />
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-slate-600">Charge / discharge &amp; grid limits</dt>
          <dd>
            <StatusPill passed={v.power_limits_passed} />
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-slate-600">Zero grid import during outage</dt>
          <dd>
            <StatusPill passed={v.outage_imports_passed} />
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-slate-600">No simultaneous charge &amp; discharge</dt>
          <dd>
            <StatusPill passed={v.no_simultaneous_charge_discharge} />
          </dd>
        </div>
        {v.solver_message ? (
          <div className="pt-1 text-[11px] text-slate-500">
            Solver: <span className="font-medium text-slate-700">{v.solver_message}</span>
          </div>
        ) : null}
      </dl>
    </div>
  );
}

export function ValidationPanel({ result }: ValidationPanelProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Engineering &amp; Physics Validation
          </h3>
          <p className="text-xs text-slate-500">
            Programmatic verification of energy conservation, battery bounds, and outage rules (tol ={' '}
            {result.assumptions.numerical_tolerance.toExponential(0)}).
          </p>
        </div>
        <StatusPill passed={result.validation.all_passed} />
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <ValidationColumn title="Self-Consumption Baseline" v={result.validation.baseline} />
        <ValidationColumn title="Optimized Schedule (SciPy HiGHS)" v={result.validation.optimized} />
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900"
        >
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          {expanded ? 'Hide model equations & assumptions' : 'Show model equations & assumptions'}
        </button>

        {expanded ? (
          <div className="mt-3 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
            <p>
              <strong>Solar model:</strong> P_solar,t = P_rated × G_t × PR (kW), where G_t is the
              normalized synthetic irradiance factor.
            </p>
            <p>
              <strong>Battery SOC dynamics:</strong> E_(t+1) = E_t + η_c · C_t · dt − (D_t · dt) /
              η_d, bounded by [SOC_min, SOC_max] × Capacity.
            </p>
            <p>
              <strong>AC Power balance:</strong> P_solar,t + P_grid,t + D_t + U_crit,t + U_noncrit,t =
              P_load,t + C_t + P_export,t + P_curtail,t.
            </p>
            <p>
              <strong>Optimizer weights (illustrative):</strong> Battery throughput proxy = ₹
              {result.assumptions.degradation_cost_inr_per_kwh}/kWh; non-critical VOLL = ₹
              {result.assumptions.voll_noncritical_inr_per_kwh}/kWh; critical VOLL = ₹
              {result.assumptions.voll_critical_inr_per_kwh}/kWh.
            </p>
            <p className="text-slate-500">{result.assumptions.outage_knowledge_note}</p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
