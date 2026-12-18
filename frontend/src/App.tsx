import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, Info } from 'lucide-react';

import { DashboardHeader } from './components/layout/DashboardHeader';
import type { AppStatus } from './components/layout/SimulationStatus';
import { ScenarioSummary } from './components/dashboard/ScenarioSummary';
import { KpiCards } from './components/results/KPICard';
import { StrategyComparison } from './components/results/StrategyComparison';
import { EnergyProfileChart } from './components/charts/EnergyProfileChart';
import { BatterySOCChart } from './components/charts/BatterySocChart';
import { GridImportChart, GridOutageTimeline } from './components/charts/GridOutageTimeline';
import { ConfigurationDrawer } from './components/configuration/ConfigurationDrawer';
import { EngineeringValidation } from './components/engineering/EngineeringValidation';
import { HourlyDispatchTable } from './components/results/HourlyDispatchTable';
import { DEFAULT_CONFIG, simulationSchema } from './lib/validation';
import { getHourlySnapshot, type StrategyKey } from './lib/formatters';
import { fetchScenarios, runSimulationApi } from './services/api';
import type {
  FacilityProfileMeta,
  SimulationRequest,
  SimulationResponse,
  WeatherProfileMeta,
} from './types/simulation';

const MicrogridScene = lazy(() =>
  import('./components/dashboard/MicrogridScene').then((m) => ({ default: m.MicrogridScene }))
);

const FALLBACK_WEATHER: WeatherProfileMeta[] = [
  { id: 'sunny', label: 'Sunny (Synthetic)', description: '', multiplier: 1.0, irradiance_factor: [] },
  { id: 'cloudy', label: 'Cloudy (Synthetic)', description: '', multiplier: 0.55, irradiance_factor: [] },
  { id: 'monsoon', label: 'Monsoon-like Low Solar (Synthetic)', description: '', multiplier: 0.25, irradiance_factor: [] },
];

const FALLBACK_FACILITIES: FacilityProfileMeta[] = [
  { id: 'community_centre', label: 'Community Centre (Synthetic)', description: '', load_kw: [] },
  { id: 'school', label: 'School (Synthetic)', description: '', load_kw: [] },
  { id: 'essential_services', label: 'Essential Services (Synthetic)', description: '', load_kw: [] },
];

type ChartTab = 'energy' | 'battery' | 'grid';

export function App() {
  const [weatherProfiles, setWeatherProfiles] = useState<WeatherProfileMeta[]>(FALLBACK_WEATHER);
  const [facilityProfiles, setFacilityProfiles] = useState<FacilityProfileMeta[]>(FALLBACK_FACILITIES);
  const [result, setResult] = useState<SimulationResponse | null>(null);
  const [strategy, setStrategy] = useState<StrategyKey>('optimized');
  const [selectedHour, setSelectedHour] = useState<number>(18);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [activeChartTab, setActiveChartTab] = useState<ChartTab>('energy');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isStale, setIsStale] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<SimulationRequest>({
    resolver: zodResolver(simulationSchema),
    defaultValues: DEFAULT_CONFIG,
    mode: 'onChange',
  });

  const watchedConfig = watch();

  const executeSimulation = useCallback(async (payload: SimulationRequest, closeDrawer = false) => {
    setIsSimulating(true);
    setErrorMsg(null);
    try {
      const data = await runSimulationApi(payload);
      setResult(data);
      setIsStale(false);
      if (closeDrawer) {
        setIsDrawerOpen(false);
      }
      if (payload.outage_hours.length > 0) {
        setSelectedHour(payload.outage_hours[0]);
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to reach the simulation backend. Verify the FastAPI server is running.';
      setErrorMsg(msg);
    } finally {
      setIsSimulating(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchScenarios(controller.signal)
      .then((sc) => {
        setWeatherProfiles(sc.weather_profiles);
        setFacilityProfiles(sc.facility_profiles);
      })
      .catch(() => {
        // Fallback labels remain active; simulation call will surface API errors clearly.
      });

    executeSimulation(DEFAULT_CONFIG, false);
    return () => controller.abort();
  }, [executeSimulation]);

  // Mark results stale when form inputs change
  useEffect(() => {
    const subscription = watch(() => {
      if (result) {
        setIsStale(true);
      }
    });
    return () => subscription.unsubscribe();
  }, [watch, result]);

  // Optional 24h playback for 3D scene
  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = window.setInterval(() => {
      setSelectedHour((prev) => (prev + 1) % 24);
    }, 1100);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying]);

  const handleToggleOutageHour = (hour: number) => {
    const current = new Set(watchedConfig.outage_hours);
    if (current.has(hour)) {
      current.delete(hour);
    } else {
      current.add(hour);
    }
    setValue(
      'outage_hours',
      Array.from(current).sort((a, b) => a - b),
      { shouldDirty: true }
    );
  };

  const handleResetDemo = () => {
    reset(DEFAULT_CONFIG);
    setStrategy('optimized');
    setSelectedHour(18);
    setIsAutoPlaying(false);
    setErrorMsg(null);
    setIsStale(false);
    executeSimulation(DEFAULT_CONFIG, false);
  };

  const onRunSubmit = handleSubmit((data) => {
    executeSimulation(data, true);
  });

  const status: AppStatus = isSimulating
    ? 'simulating'
    : errorMsg
    ? 'error'
    : isStale
    ? 'stale'
    : result
    ? 'results'
    : 'ready';

  const snapshot = getHourlySnapshot(result, strategy, selectedHour);

  return (
    <div className="min-h-screen bg-[#F5F8FC] text-[#172B4D]">
      <DashboardHeader
        facilityType={watchedConfig.facility_type}
        weatherProfile={watchedConfig.weather_profile}
        status={status}
        isSimulating={isSimulating}
        onReset={handleResetDemo}
        onRunSimulation={onRunSubmit}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {/* Error Banner */}
        {errorMsg ? (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-[#D94C4C]/40 bg-[#D94C4C]/8 p-4 text-sm text-[#172B4D]"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D94C4C]" />
            <div>
              <p className="font-bold text-[#D94C4C]">Simulation Unavailable</p>
              <p className="mt-0.5 text-sm text-[#52657D]">{errorMsg}</p>
            </div>
          </div>
        ) : null}

        {/* Stale Banner */}
        {isStale && result ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E58B28]/40 bg-[#E58B28]/10 px-4 py-3 text-sm text-[#172B4D]">
            <span>
              <strong className="text-[#B86814]">Configuration changed:</strong> Run simulation to
              update 3D telemetry, KPIs, and charts.
            </span>
            <button
              type="button"
              onClick={onRunSubmit}
              disabled={isSimulating}
              className="rounded-lg bg-[#16865D] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#116B4B] disabled:opacity-50"
            >
              Rerun now
            </button>
          </div>
        ) : null}

        {/* Section A — Main Hero (65% 3D Scene + 35% Scenario Summary) */}
        <section aria-label="Interactive 3D Microgrid" className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Suspense
              fallback={
                <div className="flex h-[360px] items-center justify-center rounded-2xl border border-[#DCE5EF] bg-[#E8F4FF] text-sm font-medium text-[#52657D] sm:h-[430px]">
                  Loading 3D Microgrid Twin...
                </div>
              }
            >
              <MicrogridScene
                snapshot={snapshot}
                weatherProfile={result?.metadata.weather_profile ?? watchedConfig.weather_profile}
                strategy={strategy}
                selectedHour={selectedHour}
                batteryCapacityKwh={
                  result?.inputs.battery_capacity_kwh ?? watchedConfig.battery_capacity_kwh
                }
              />
            </Suspense>
          </div>

          <div className="lg:col-span-4">
            <ScenarioSummary
              config={watchedConfig}
              strategy={strategy}
              onStrategyChange={setStrategy}
              selectedHour={selectedHour}
              onHourChange={(h) => {
                setIsAutoPlaying(false);
                setSelectedHour(h);
              }}
              isAutoPlaying={isAutoPlaying}
              onToggleAutoPlay={() => setIsAutoPlaying((p) => !p)}
              onOpenConfig={() => setIsDrawerOpen(true)}
            />
          </div>
        </section>

        {/* Section B — Four Major KPI Cards */}
        {result ? (
          <>
            <KpiCards
              baseline={result.baseline.metrics}
              optimized={result.optimized.metrics}
              strategy={strategy}
              isStale={isStale}
            />

            {/* Section C — Strategy Comparison */}
            <StrategyComparison
              result={result}
              strategy={strategy}
              onSelectStrategy={setStrategy}
            />

            {/* Section D — Compact Tabbed Analytics */}
            <section className="rounded-2xl border border-[#DCE5EF] bg-white p-5 shadow-xs">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-[#172B4D]">24-Hour Analytics</h3>
                  <p className="text-sm text-[#52657D]">
                    Inspect hourly generation, battery state of charge, and grid outage intervals.
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Analytics chart tabs"
                  className="inline-flex overflow-x-auto rounded-xl border border-[#DCE5EF] bg-[#EDF3F8] p-1 text-sm"
                >
                  {(
                    [
                      { id: 'energy', label: 'Energy profile' },
                      { id: 'battery', label: 'Battery health' },
                      { id: 'grid', label: 'Grid and outage' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={activeChartTab === tab.id}
                      onClick={() => setActiveChartTab(tab.id)}
                      className={`whitespace-nowrap rounded-lg px-3.5 py-1.5 font-semibold transition ${
                        activeChartTab === tab.id
                          ? 'bg-white text-[#172B4D] shadow-xs'
                          : 'text-[#52657D] hover:text-[#172B4D]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {activeChartTab === 'energy' ? <EnergyProfileChart result={result} /> : null}
              {activeChartTab === 'battery' ? <BatterySOCChart result={result} /> : null}
              {activeChartTab === 'grid' ? (
                <div className="space-y-4">
                  <GridImportChart result={result} strategy={strategy} />
                  <div className="rounded-xl border border-[#DCE5EF] bg-[#EDF3F8] p-4">
                    <p className="mb-2 text-xs font-semibold text-[#52657D]">
                      Quick Outage Schedule Editor (click hours to toggle, then rerun simulation)
                    </p>
                    <GridOutageTimeline
                      outageHours={watchedConfig.outage_hours}
                      onToggleHour={handleToggleOutageHour}
                      onSelectEvening={() =>
                        setValue('outage_hours', [18, 19, 20, 21], { shouldDirty: true })
                      }
                      onClearAll={() => setValue('outage_hours', [], { shouldDirty: true })}
                    />
                  </div>
                </div>
              ) : null}
            </section>

            {/* Section E — Collapsible Hourly Dispatch & Engineering Validation */}
            <HourlyDispatchTable
              result={result}
              strategy={strategy}
              onStrategyChange={setStrategy}
            />

            <EngineeringValidation result={result} />
          </>
        ) : !isSimulating && !errorMsg ? (
          <div className="rounded-2xl border border-dashed border-[#DCE5EF] bg-white p-10 text-center text-sm text-[#52657D]">
            Click <strong className="text-[#172B4D]">Run simulation</strong> to compute 24-hour
            baseline and resilience-first LP dispatch results.
          </div>
        ) : null}
      </main>

      {/* Configuration Drawer */}
      <ConfigurationDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        register={register}
        errors={errors}
        outageHours={watchedConfig.outage_hours}
        onToggleOutageHour={handleToggleOutageHour}
        onClearOutages={() => setValue('outage_hours', [], { shouldDirty: true })}
        onSelectEveningOutage={() =>
          setValue('outage_hours', [18, 19, 20, 21], { shouldDirty: true })
        }
        weatherProfiles={weatherProfiles}
        facilityProfiles={facilityProfiles}
        isSimulating={isSimulating}
        onSubmit={onRunSubmit}
      />

      {/* Persistent Educational Prototype Disclaimer Footer */}
      <footer className="mt-12 border-t border-[#DCE5EF] bg-white py-5 text-xs text-[#52657D]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 shrink-0 text-[#3478C8]" />
            <span>
              <strong className="text-[#172B4D]">
                Synthetic educational scenario — not live facility data.
              </strong>{' '}
              ResiliGrid is an educational planning prototype, not a certified engineering design
              tool.
            </span>
          </div>
          <span className="font-medium">STEM for Tomorrow 2026 · v1.0.0</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
