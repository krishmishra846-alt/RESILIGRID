import { useState } from 'react';
import { ChevronDown, ChevronRight, Download } from 'lucide-react';
import { formatHour, type StrategyKey } from '../../lib/formatters';
import { exportHourlyCsv } from '../../services/api';
import type { SimulationResponse } from '../../types/simulation';
import { StrategySelector } from '../results/StrategySelector';

interface HourlyDispatchTableProps {
  result: SimulationResponse;
  strategy: StrategyKey;
  onStrategyChange: (strategy: StrategyKey) => void;
}

export function HourlyDispatchTable({
  result,
  strategy,
  onStrategyChange,
}: HourlyDispatchTableProps) {
  const [open, setOpen] = useState(false);
  const rows = result[strategy].hourly;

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
            <h3 className="text-base font-semibold text-[#172B4D]">Explore Hourly Dispatch</h3>
            <p className="text-sm text-[#52657D]">
              24-hour numerical trace of solar, load, grid import, battery flows, SOC, and unserved
              demand.
            </p>
          </div>
        </div>
        <span className="rounded-md border border-[#DCE5EF] bg-[#EDF3F8] px-2.5 py-1 text-xs font-semibold text-[#52657D]">
          {open ? 'Collapse' : '24 intervals'}
        </span>
      </button>

      {open ? (
        <div className="space-y-4 border-t border-[#DCE5EF] px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#52657D]">
              Hourly average power is reported in <strong className="text-[#172B4D]">kW</strong>;
              over a 1-hour interval (dt = 1.0 h), 1 kW average power equals 1 kWh of energy.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <StrategySelector strategy={strategy} onChange={onStrategyChange} />
              <button
                type="button"
                onClick={() => exportHourlyCsv(result, strategy)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE5EF] bg-white px-3 py-2 text-xs font-semibold text-[#172B4D] hover:bg-[#EDF3FA]"
              >
                <Download className="h-4 w-4 text-[#16865D]" />
                Export CSV
              </button>
            </div>
          </div>

          <div className="max-h-96 overflow-auto rounded-xl border border-[#DCE5EF]">
            <table className="w-full min-w-[760px] text-right text-xs tabular-nums sm:text-sm">
              <thead className="sticky top-0 z-10 bg-[#EDF3F8] text-xs font-semibold text-[#52657D]">
                <tr className="border-b border-[#DCE5EF]">
                  <th className="px-3 py-2.5 text-left">Hour</th>
                  <th className="px-3 py-2.5">Solar (kW)</th>
                  <th className="px-3 py-2.5">Load (kW)</th>
                  <th className="px-3 py-2.5">Grid (kW)</th>
                  <th className="px-3 py-2.5">Charge (kW)</th>
                  <th className="px-3 py-2.5">Discharge (kW)</th>
                  <th className="px-3 py-2.5">SOC (%)</th>
                  <th className="px-3 py-2.5">Unserved Crit (kW)</th>
                  <th className="px-3 py-2.5">Unserved Non-Crit (kW)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE5EF]/70">
                {rows.map((r) => (
                  <tr
                    key={r.hour}
                    className={
                      r.is_grid_outage ? 'bg-[#D94C4C]/8' : 'hover:bg-[#F8FAFD]'
                    }
                  >
                    <td className="px-3 py-2 text-left font-semibold text-[#172B4D]">
                      {formatHour(r.hour)}
                      {r.is_grid_outage ? (
                        <span className="ml-2 rounded bg-[#D94C4C]/15 px-1.5 py-0.5 text-[11px] font-bold text-[#D94C4C]">
                          OUTAGE
                        </span>
                      ) : null}
                    </td>
                    <td className="px-3 py-2 font-medium text-[#B8770E]">{r.solar_kw.toFixed(2)}</td>
                    <td className="px-3 py-2 font-medium text-[#172B4D]">{r.load_kw.toFixed(2)}</td>
                    <td className="px-3 py-2 font-medium text-[#3478C8]">{r.grid_import_kw.toFixed(2)}</td>
                    <td className="px-3 py-2 font-medium text-[#16865D]">{r.battery_charge_kw.toFixed(2)}</td>
                    <td className="px-3 py-2 font-medium text-[#16A477]">{r.battery_discharge_kw.toFixed(2)}</td>
                    <td className="px-3 py-2 font-bold text-[#172B4D]">
                      {r.soc_end_percent.toFixed(1)}%
                    </td>
                    <td
                      className={`px-3 py-2 ${
                        r.unserved_critical_kw > 1e-4
                          ? 'font-bold text-[#D94C4C]'
                          : 'text-[#718198]'
                      }`}
                    >
                      {r.unserved_critical_kw.toFixed(2)}
                    </td>
                    <td
                      className={`px-3 py-2 ${
                        r.unserved_noncritical_kw > 1e-4
                          ? 'font-semibold text-[#B86814]'
                          : 'text-[#718198]'
                      }`}
                    >
                      {r.unserved_noncritical_kw.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </section>
  );
}
