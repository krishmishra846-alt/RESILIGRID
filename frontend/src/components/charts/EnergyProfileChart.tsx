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
import { formatHour } from '../../lib/formatters';
import type { SimulationResponse } from '../../types/simulation';

export function EnergyProfileChart({ result }: { result: SimulationResponse }) {
  const data = result.metadata.hours.map((h) => ({
    time: formatHour(h),
    solar_kw: Number(result.hourly_inputs.solar_generation_kw[h].toFixed(2)),
    load_kw: Number(result.hourly_inputs.load_kw[h].toFixed(2)),
    critical_load_kw: Number(result.hourly_inputs.critical_load_kw[h].toFixed(2)),
    isOutage: !result.hourly_inputs.grid_available[h],
  }));

  const outageBands = data.filter((d) => d.isOutage).map((d) => d.time);

  return (
    <div className="h-76 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 10, right: 16, left: -4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2EAF2" />
          <XAxis dataKey="time" tick={{ fontSize: 12, fill: '#52657D' }} interval={2} />
          <YAxis tick={{ fontSize: 12, fill: '#52657D' }} unit=" kW" width={60} />
          <Tooltip
            formatter={(value: number, name: string) => [`${value.toFixed(2)} kW`, name]}
            contentStyle={{
              backgroundColor: '#FFFFFF',
              borderColor: '#DCE5EF',
              borderRadius: '10px',
              color: '#172B4D',
              fontSize: '13px',
              boxShadow: '0 4px 12px rgba(23, 43, 77, 0.08)',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '13px', color: '#172B4D', paddingTop: '8px' }} />
          {outageBands.map((t) => (
            <ReferenceArea
              key={t}
              x1={t}
              x2={t}
              fill="#D94C4C"
              fillOpacity={0.1}
              stroke="#D94C4C"
              strokeOpacity={0.25}
              ifOverflow="extendDomain"
            />
          ))}
          <Area
            type="monotone"
            dataKey="solar_kw"
            name="Solar Generation (kW)"
            fill="#E9A326"
            fillOpacity={0.16}
            stroke="#E9A326"
            strokeWidth={2.5}
          />
          <Line
            type="monotone"
            dataKey="load_kw"
            name="Total Facility Load (kW)"
            stroke="#3478C8"
            strokeWidth={2.5}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="critical_load_kw"
            name="Critical Load (kW)"
            stroke="#8064C8"
            strokeWidth={2}
            strokeDasharray="5 4"
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
