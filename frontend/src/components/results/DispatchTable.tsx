import { useState } from 'react';
import { Download } from 'lucide-react';
import type { SimulationResponse } from '../../types/simulation';
import { exportHourlyCsv } from '../../services/api';

interface DispatchTableProps {
  result: SimulationResponse;
}

export function DispatchTable({ result }: DispatchTableProps) {
  const [strategy, setStrategy] = useState<'optimized' | 'baseline'>('optimized');
  const rows = result[strategy].hourly;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Hourly Dispatch Schedule</h3>
          <p className="text-xs text-slate-500">
            24-hour energy flows (kW) and end-of-hour battery SOC (%).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setStrategy('optimized')}
              className={`rounded-md px-2.5 py-1 font-medium transition ${
                strategy === 'optimized'
                  ? 'bg-white text-emerald-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Optimized
            </button>
            <button
              type="button"
              onClick={() => setStrategy('baseline')}
              className={`rounded-md px-2.5 py-1 font-medium transition ${
                strategy === 'baseline'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Baseline
            </button>
          </div>

          <button
            type="button"
            onClick={() => exportHourlyCsv(result, strategy)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="max-h-96 overflow-auto rounded-lg border border-slate-200">
        <table className="w-full text-right text-xs tabular-nums">
          <thead className="sticky top-0 bg-slate-50 text-[11px] font-semibold text-slate-600">
            <tr className="border-b border-slate-200">
              <th className="px-2.5 py-2 text-left">Hour</th>
              <th className="px-2.5 py-2">Solar (kW)</th>
              <th className="px-2.5 py-2">Load (kW)</th>
              <th className="px-2.5 py-2">Grid (kW)</th>
              <th className="px-2.5 py-2">Charge (kW)</th>
              <th className="px-2.5 py-2">Discharge (kW)</th>
              <th className="px-2.5 py-2">SOC (%)</th>
              <th className="px-2.5 py-2">Unserved Crit</th>
              <th className="px-2.5 py-2">Unserved Non-Crit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r) => (
              <tr
                key={r.hour}
                className={r.is_grid_outage ? 'bg-red-50/60' : 'hover:bg-slate-50/70'}
              >
                <td className="px-2.5 py-1.5 text-left font-medium text-slate-800">
                  {String(r.hour).padStart(2, '0')}:00
                  {r.is_grid_outage ? (
                    <span className="ml-1.5 rounded bg-red-100 px-1 py-0.5 text-[10px] font-semibold text-red-700">
                      OUTAGE
                    </span>
                  ) : null}
                </td>
                <td className="px-2.5 py-1.5 text-amber-700">{r.solar_kw.toFixed(2)}</td>
                <td className="px-2.5 py-1.5 text-slate-800">{r.load_kw.toFixed(2)}</td>
                <td className="px-2.5 py-1.5 text-blue-700">{r.grid_import_kw.toFixed(2)}</td>
                <td className="px-2.5 py-1.5 text-emerald-700">{r.battery_charge_kw.toFixed(2)}</td>
                <td className="px-2.5 py-1.5 text-teal-700">{r.battery_discharge_kw.toFixed(2)}</td>
                <td className="px-2.5 py-1.5 font-medium text-slate-900">
                  {r.soc_end_percent.toFixed(1)}%
                </td>
                <td
                  className={`px-2.5 py-1.5 ${
                    r.unserved_critical_kw > 1e-4 ? 'font-semibold text-red-700' : 'text-slate-400'
                  }`}
                >
                  {r.unserved_critical_kw.toFixed(2)}
                </td>
                <td
                  className={`px-2.5 py-1.5 ${
                    r.unserved_noncritical_kw > 1e-4 ? 'font-medium text-orange-700' : 'text-slate-400'
                  }`}
                >
                  {r.unserved_noncritical_kw.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
