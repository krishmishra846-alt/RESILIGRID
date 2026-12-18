import { Play, RotateCcw, Zap, Loader2 } from 'lucide-react';
import { SimulationStatus, type AppStatus } from './SimulationStatus';
import { FACILITY_LABELS, WEATHER_LABELS } from '../../lib/formatters';
import type { FacilityTypeId, WeatherProfileId } from '../../types/simulation';

interface DashboardHeaderProps {
  facilityType: FacilityTypeId;
  weatherProfile: WeatherProfileId;
  status: AppStatus;
  isSimulating: boolean;
  onReset: () => void;
  onRunSimulation: () => void;
}

export function DashboardHeader({
  facilityType,
  weatherProfile,
  status,
  isSimulating,
  onReset,
  onRunSimulation,
}: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#DCE5EF] bg-white/95 shadow-xs backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16865D]/12 text-[#16865D] ring-1 ring-[#16865D]/25">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold tracking-tight text-[#172B4D] sm:text-2xl">
                ResiliGrid
              </h1>
              <span className="hidden rounded-md border border-[#DCE5EF] bg-[#EDF3F8] px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[#52657D] sm:inline-block">
                Microgrid Intelligence
              </span>
            </div>
            <p className="text-xs font-medium text-[#52657D]">
              See your energy. Predict failures. Build resilience.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <div className="hidden items-center gap-2 rounded-lg border border-[#DCE5EF] bg-[#F8FAFD] px-3 py-1.5 text-xs text-[#52657D] md:flex">
            <span className="font-semibold text-[#172B4D]">{FACILITY_LABELS[facilityType]}</span>
            <span aria-hidden="true">·</span>
            <span>{WEATHER_LABELS[weatherProfile]}</span>
          </div>

          <SimulationStatus status={status} />

          <button
            type="button"
            onClick={onReset}
            disabled={isSimulating}
            aria-label="Reset demo to defaults"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE5EF] bg-white px-3 py-2 text-sm font-semibold text-[#172B4D] transition hover:bg-[#EDF3FA] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4 text-[#52657D]" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={onRunSimulation}
            disabled={isSimulating}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#16865D] px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#116B4B] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSimulating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                Run simulation
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
