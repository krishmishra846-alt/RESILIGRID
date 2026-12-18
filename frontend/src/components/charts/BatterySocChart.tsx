import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatHour } from '../../lib/formatters';
import type { SimulationResponse } from '../../types/simulation';

export function BatterySOCChart({ result }: { result: SimulationResponse }) {
  const data = result.metadata.hours.map((h) => ({
    time: formatHour(h),
    baseline_soc: Number(result.baseline.hourly[h].soc_end_percent.toFixed(1)),
    optimized_soc: Number(result.optimized.hourly[h].soc_end_percent.toFixed(1)),
    isOutage: result.baseline.hourly[h].is_grid_outage,
  }));

  const outageBands = data.filter((d) => d.isOutage).map((d) => d.time);
  const minSoc = result.inputs.minimum_soc_percent;

  return (
    <div className="h-76 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 16, left: -8, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2EAF2" />
          <XAxis dataKey="time" tick={{ fontSize: 12, fill: '#52657D' }} interval={2} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#52657D' }} unit="%" width={52} />
          <Tooltip
            formatter={(value: number, name: string) => [`${value.toFixed(1)}%`, name]}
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
          <ReferenceLine
            y={minSoc}
            stroke="#E58B28"
            strokeDasharray="5 4"
            strokeWidth={2}
            label={{
              value: `Min Reserve (${minSoc}%)`,
              position: 'insideTopRight',
              fill: '#B86814',
              fontSize: 12,
              fontWeight: 600,
            }}
          />
          <Area
            type="monotone"
            dataKey="baseline_soc"
            name="Baseline Strategy SOC (%)"
            stroke="#718198"
            fill="#718198"
            fillOpacity={0.08}
            strokeWidth={2.25}
          />
          <Area
            type="monotone"
            dataKey="optimized_soc"
            name="Optimized Strategy SOC (%)"
            stroke="#16A477"
            fill="#16A477"
            fillOpacity={0.14}
            strokeWidth={2.75}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
