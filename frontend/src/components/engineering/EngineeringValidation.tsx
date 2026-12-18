import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight, XCircle } from 'lucide-react';
import type { SimulationResponse, StrategyValidation } from '../../types/simulation';

function PassFailBadge({ passed }: { passed: boolean }) {
  return passed ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#16865D]/12 px-2.5 py-0.5 text-xs font-semibold text-[#16865D]">
      <CheckCircle2 className="h-3.5 w-3.5" />
      PASS
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#D94C4C]/12 px-2.5 py-0.5 text-xs font-semibold text-[#D94C4C]">
      <XCircle className="h-3.5 w-3.5" />
      FAIL
    </span>
  );
}

function ValidationSummaryCard({ title, v }: { title: string; v: StrategyValidation }) {
  return (
    <div className="rounded-xl border border-[#DCE5EF] bg-[#F8FAFD] p-4">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-sm font-bold text-[#172B4D]">{title}</h4>
        <PassFailBadge passed={v.all_passed} />
      </div>
      <dl className="space-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-[#52657D]">Energy conservation residual</dt>
          <dd className="flex items-center gap-2 tabular-nums">
            <span className="font-mono text-xs font-medium text-[#172B4D]">
              {v.max_energy_balance_error_kw.toExponential(2)} kW
            </span>
            <PassFailBadge passed={v.energy_balance_passed} />
          </dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="text-[#52657D]">Battery SOC bounds</dt>
          <dd>
            <PassFailBadge passed={v.soc_limits_passed} />
          </dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="text-[#52657D]">Charge/discharge &amp; grid limits</dt>
          <dd>
            <PassFailBadge passed={v.power_limits_passed} />
          </dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="text-[#52657D]">Grid outage zero-import</dt>
          <dd>
            <PassFailBadge passed={v.outage_imports_passed} />
          </dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="text-[#52657D]">No simultaneous charge/discharge</dt>
          <dd>
            <PassFailBadge passed={v.no_simultaneous_charge_discharge} />
          </dd>
        </div>
        {v.solver_message ? (
          <div className="border-t border-[#DCE5EF] pt-2.5 text-xs text-[#52657D]">
            Solver status: <span className="font-semibold text-[#172B4D]">{v.solver_message}</span>
          </div>
        ) : null}
      </dl>
    </div>
  );
}

export function EngineeringValidation({ result }: { result: SimulationResponse }) {
  const [open, setOpen] = useState(false);
  const [showEquations, setShowEquations] = useState(false);

  return (
    <section className="rounded-2xl border border-[#DCE5EF] bg-white shadow-xs">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-[#F8FAFD]"
      >
        <div className="flex items-center gap-3">
          {open ? (
            <ChevronDown className="h-5 w-5 text-[#52657D]" />
          ) : (
            <ChevronRight className="h-5 w-5 text-[#52657D]" />
          )}
          <div>
            <h3 className="text-base font-semibold text-[#172B4D]">Engineering &amp; Physics</h3>
            <p className="text-sm text-[#52657D]">
              Independent validation of conservation of energy, SOC bounds, outage rules, and LP
              solver status.
            </p>
          </div>
        </div>
        <PassFailBadge passed={result.validation.all_passed} />
      </button>

      {open ? (
        <div className="space-y-4 border-t border-[#DCE5EF] px-5 py-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <ValidationSummaryCard
              title="Self-Consumption Baseline"
              v={result.validation.baseline}
            />
            <ValidationSummaryCard
              title="Resilience-Oriented LP (SciPy HiGHS)"
              v={result.validation.optimized}
            />
          </div>

          <div className="rounded-xl border border-[#DCE5EF] bg-[#EDF3F8] p-4">
            <button
              type="button"
              onClick={() => setShowEquations((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3478C8] hover:underline"
            >
              {showEquations ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
              {showEquations ? 'Hide mathematical equations' : 'View mathematical equations & weights'}
            </button>

            {showEquations ? (
              <div className="mt-3 space-y-2 text-sm text-[#52657D]">
                <p>
                  <strong className="text-[#172B4D]">Solar generation:</strong> P_solar,t = P_rated
                  × G_t × PR (kW).
                </p>
                <p>
                  <strong className="text-[#172B4D]">Battery SOC dynamics:</strong> E_(t+1) = E_t +
                  η_c · C_t · dt − (D_t · dt) / η_d, bounded by [SOC_min, SOC_max] × Capacity.
                </p>
                <p>
                  <strong className="text-[#172B4D]">AC Power balance:</strong> P_solar,t +
                  P_grid,t + D_t + U_crit,t + U_noncrit,t = P_load,t + C_t + P_export,t +
                  P_curtail,t.
                </p>
                <p>
                  <strong className="text-[#172B4D]">Illustrative LP weights:</strong> c_deg = ₹
                  {result.assumptions.degradation_cost_inr_per_kwh}/kWh · VOLL_noncrit = ₹
                  {result.assumptions.voll_noncritical_inr_per_kwh}/kWh · VOLL_crit = ₹
                  {result.assumptions.voll_critical_inr_per_kwh}/kWh.
                </p>
                <p className="text-xs text-[#52657D]">{result.assumptions.outage_knowledge_note}</p>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
