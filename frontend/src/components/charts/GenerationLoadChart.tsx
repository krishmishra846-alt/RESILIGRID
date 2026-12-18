import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { SimulationResponse } from '../../types/simulation';

interface GenerationLoadChartProps {
  result: SimulationResponse;
}

export function GenerationLoadChart({ result }: GenerationLoadChartProps) {
  const data = result.metadata.hours.map((h) => ({
    time: `${String(h).padStart(2, '0')}:00`,
    solar_kw: Number(result.hourly_inputs.solar_generation_kw[h].toFixed(2)),
    load_kw: Number(result.hourly_inputs.load_kw[h].toFixed(2)),
    critical_load_kw: Number(result.hourly_inputs.critical_load_kw[h].toFixed(2)),
    isOutage: !result.hourly_inputs.grid_available[h],
  }));

  const outageBands = data.filter((d) => d.isOutage).map((d) => d.time);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Solar Generation vs Facility Load (24h)
          </h3>
          <p className="text-xs text-slate-500">
            Average hourly power in kW; shaded bands indicate scheduled grid outage.
          </p>
        </div>
      </div>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748b' }} interval={2} />
            <YAxis
              tick={{ fontSize: 11, fill: '#64748b' }}
              unit=" kW"
              width={54}
            />
            <Tooltip
              formatter={(value: number, name: string) => [`${value.toFixed(2)} kW`, name]}
              contentStyle={{ fontSize: '12px', borderRadius: '8px', borderColor: '#cbd5e1' }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            {outageBands.map((t) => (
              <ReferenceArea
                key={t}
                x1={t}
                x2={t}
                fill="#ef4444"
                fillOpacity={0.12}
                ifOverflow="extendDomain"
              />
            ))}
            <Area
              type="monotone"
              dataKey="solar_kw"
              name="Solar Generation"
              fill="#f59e0b"
              fillOpacity={0.18}
              stroke="#d97706"
              strokeWidth={2}
            />
            <Line
              type="monotone"
              dataKey="load_kw"
              name="Total Load"
              stroke="#1e293b"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="critical_load_kw"
              name="Critical Load"
              stroke="#dc2626"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              dot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
