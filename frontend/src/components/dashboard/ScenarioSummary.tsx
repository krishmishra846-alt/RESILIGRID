import { SlidersHorizontal, Sun, Building2, ShieldAlert, Pause, Play } from 'lucide-react';
import {
  FACILITY_LABELS,
  WEATHER_LABELS,
  formatHour,
  formatOutageSummary,
  type StrategyKey,
} from '../../lib/formatters';
import type { SimulationRequest } from '../../types/simulation';
import { StrategySelector } from '../results/StrategySelector';

interface ScenarioSummaryProps {
  config: SimulationRequest;
  strategy: StrategyKey;
  onStrategyChange: (strategy: StrategyKey) => void;
  selectedHour: number;
  onHourChange: (hour: number) => void;
  isAutoPlaying: boolean;
  onToggleAutoPlay: () => void;
  onOpenConfig: () => void;
}

export function ScenarioSummary({
  config,
  strategy,
  onStrategyChange,
  selectedHour,
  onHourChange,
  isAutoPlaying,
  onToggleAutoPlay,
  onOpenConfig,
}: ScenarioSummaryProps) {
  return (
    <aside className="flex h-full flex-col justify-between rounded-2xl border border-[#DCE5EF] bg-white p-5 shadow-xs">
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#52657D]">Scenario Summary</p>
            <h2 className="mt-0.5 text-xl font-bold text-[#172B4D]">
              {FACILITY_LABELS[config.facility_type]}
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenConfig}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE5EF] bg-white px-3 py-2 text-sm font-semibold text-[#172B4D] transition hover:bg-[#EDF3FA]"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#16865D]" />
            Configure System
          </button>
        </div>

        <dl className="space-y-3 rounded-xl border border-[#DCE5EF] bg-[#F8FAFD] p-4 text-sm">
          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-2 font-medium text-[#52657D]">
              <Building2 className="h-4 w-4 text-[#3478C8]" />
              Assets
            </dt>
            <dd className="font-semibold tabular-nums text-[#172B4D]">
              {config.solar_capacity_kw} kWp Solar · {config.battery_capacity_kwh} kWh Battery
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-2 font-medium text-[#52657D]">
              <Sun className="h-4 w-4 text-[#E9A326]" />
              Weather
            </dt>
            <dd className="font-semibold text-[#172B4D]">
              {WEATHER_LABELS[config.weather_profile]}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-2 font-medium text-[#52657D]">
              <ShieldAlert className="h-4 w-4 text-[#D94C4C]" />
              Outage
            </dt>
            <dd className="font-semibold tabular-nums text-[#172B4D]">
              {formatOutageSummary(config.outage_hours)}
            </dd>
          </div>
        </dl>

        <div className="space-y-2">
          <span className="block text-sm font-semibold text-[#172B4D]">
            Active Operating Strategy
          </span>
          <StrategySelector strategy={strategy} onChange={onStrategyChange} />
        </div>
      </div>

      {/* 24h Time Scrubber for 3D Twin */}
      <div className="mt-5 rounded-xl border border-[#DCE5EF] bg-[#EDF3F8] p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-semibold text-[#172B4D]">
            3D Twin Inspection Hour
          </span>
          <div className="flex items-center gap-2">
            <span className="rounded-md border border-[#DCE5EF] bg-white px-2.5 py-0.5 text-sm font-bold tabular-nums text-[#172B4D]">
              {formatHour(selectedHour)}
            </span>
            <button
              type="button"
              onClick={onToggleAutoPlay}
              aria-label={isAutoPlaying ? 'Pause 24h playback' : 'Play 24h playback'}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5EF] bg-white text-[#172B4D] hover:bg-[#EDF3FA]"
            >
              {isAutoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={23}
          step={1}
          value={selectedHour}
          onChange={(e) => onHourChange(Number(e.target.value))}
          aria-label="Inspect hour in 3D microgrid"
          className="w-full accent-[#16865D]"
        />
        <div className="mt-1 flex justify-between text-xs font-medium tabular-nums text-[#52657D]">
          <span>00:00</span>
          <span>06:00</span>
          <span>12:00</span>
          <span>18:00</span>
          <span>23:00</span>
        </div>
      </div>
    </aside>
  );
}
