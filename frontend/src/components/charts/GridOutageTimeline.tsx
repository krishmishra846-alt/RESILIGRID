import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatHour, formatOutageSummary, type StrategyKey } from '../../lib/formatters';
import type { SimulationResponse } from '../../types/simulation';

interface GridOutageTimelineProps {
  outageHours: number[];
  onToggleHour: (hour: number) => void;
  onSelectEvening: () => void;
  onClearAll: () => void;
  compact?: boolean;
}

export function GridOutageTimeline({
  outageHours,
  onToggleHour,
  onSelectEvening,
  onClearAll,
  compact = false,
}: GridOutageTimelineProps) {
  const outageSet = new Set(outageHours);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-[#172B4D]">
          {formatOutageSummary(outageHours)}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSelectEvening}
            className="rounded-lg border border-[#DCE5EF] bg-white px-2.5 py-1 text-xs font-semibold text-[#172B4D] hover:bg-[#EDF3FA]"
          >
            Evening 18:00–21:00
          </button>
          <button
            type="button"
            onClick={onClearAll}
            className="rounded-lg border border-[#DCE5EF] bg-white px-2.5 py-1 text-xs font-semibold text-[#52657D] hover:bg-[#EDF3FA] hover:text-[#172B4D]"
          >
            Clear all
          </button>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className={`grid min-w-[520px] grid-cols-24 gap-1 ${compact ? '' : 'py-1'}`}>
          {Array.from({ length: 24 }, (_, h) => {
            const active = outageSet.has(h);
            return (
              <button
                key={h}
                type="button"
                onClick={() => onToggleHour(h)}
                aria-pressed={active}
                title={`Toggle outage at ${formatHour(h)}`}
                className={`flex flex-col items-center justify-center rounded-md border py-2 text-xs font-semibold tabular-nums transition ${
                  active
                    ? 'border-[#D94C4C] bg-[#D94C4C]/15 text-[#B82D2D]'
                    : 'border-[#DCE5EF] bg-white text-[#52657D] hover:bg-[#EDF3FA] hover:text-[#172B4D]'
                }`}
              >
                <span>{String(h).padStart(2, '0')}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function GridImportChart({
  result,
  strategy,
}: {
  result: SimulationResponse;
  strategy: StrategyKey;
}) {
  const data = result[strategy].hourly.map((r) => ({
    time: formatHour(r.hour),
    grid_import_kw: Number(r.grid_import_kw.toFixed(2)),
    isOutage: r.is_grid_outage,
  }));

  const outageBands = data.filter((d) => d.isOutage).map((d) => d.time);

  return (
    <div className="h-76 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: -4, bottom: 4 }}>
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
              fillOpacity={0.12}
              stroke="#D94C4C"
              strokeOpacity={0.28}
              ifOverflow="extendDomain"
            />
          ))}
          <Bar
            dataKey="grid_import_kw"
            name={`Grid Import (${strategy === 'optimized' ? 'Resilience-first LP' : 'Baseline'})`}
            fill="#3982C8"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
