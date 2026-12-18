import { X, Play, Loader2 } from 'lucide-react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import type { FacilityProfileMeta, SimulationRequest, WeatherProfileMeta } from '../../types/simulation';
import { GridOutageTimeline } from '../charts/GridOutageTimeline';

interface ConfigurationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  register: UseFormRegister<SimulationRequest>;
  errors: FieldErrors<SimulationRequest>;
  outageHours: number[];
  onToggleOutageHour: (hour: number) => void;
  onClearOutages: () => void;
  onSelectEveningOutage: () => void;
  weatherProfiles: WeatherProfileMeta[];
  facilityProfiles: FacilityProfileMeta[];
  isSimulating: boolean;
  onSubmit: () => void;
}

interface DrawerNumberInputProps {
  label: string;
  unit: string;
  name: keyof SimulationRequest;
  step?: string;
  hint?: string;
  register: UseFormRegister<SimulationRequest>;
  error?: string;
}

function DrawerNumberInput({
  label,
  unit,
  name,
  step = 'any',
  hint,
  register,
  error,
}: DrawerNumberInputProps) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={`drawer-${name}`} className="text-sm font-medium text-[#172B4D]">
          {label}
        </label>
        <span className="text-xs font-medium text-[#718198]">{unit}</span>
      </div>
      <input
        id={`drawer-${name}`}
        type="number"
        step={step}
        {...register(name, { valueAsNumber: true })}
        className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-sm font-medium tabular-nums text-[#172B4D] focus:outline-none focus:ring-2 ${
          error
            ? 'border-[#D94C4C] bg-[#D94C4C]/5 focus:ring-[#D94C4C]/25'
            : 'border-[#DCE5EF] bg-[#F8FAFD] focus:border-[#16865D] focus:bg-white focus:ring-[#16865D]/20'
        }`}
      />
      {error ? (
        <p className="mt-1 text-xs font-medium text-[#D94C4C]">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-[#52657D]">{hint}</p>
      ) : null}
    </div>
  );
}

export function ConfigurationDrawer({
  isOpen,
  onClose,
  register,
  errors,
  outageHours,
  onToggleOutageHour,
  onClearOutages,
  onSelectEveningOutage,
  weatherProfiles,
  facilityProfiles,
  isSimulating,
  onSubmit,
}: ConfigurationDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#172B4D]/35 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Configure Energy System"
        className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-[#DCE5EF] bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#DCE5EF] px-5 py-4">
          <div>
            <h2 className="text-lg font-bold text-[#172B4D]">Configure Energy System</h2>
            <p className="text-xs text-[#52657D]">
              Adjust synthetic scenario assets, efficiencies, and outage hours.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close configuration drawer"
            className="rounded-lg border border-[#DCE5EF] bg-[#F8FAFD] p-2 text-[#52657D] hover:bg-[#EDF3FA] hover:text-[#172B4D]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
          className="flex-1 space-y-5 overflow-y-auto bg-[#F5F8FC] px-5 py-5"
        >
          {/* Group 1: Facility */}
          <div className="space-y-3 rounded-xl border border-[#DCE5EF] bg-white p-4 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#3478C8]">
              1. Facility
            </h3>
            <div>
              <label htmlFor="drawer-facility" className="block text-sm font-medium text-[#172B4D]">
                Facility Profile
              </label>
              <select
                id="drawer-facility"
                {...register('facility_type')}
                className="mt-1.5 w-full rounded-lg border border-[#DCE5EF] bg-[#F8FAFD] px-3 py-2 text-sm font-medium text-[#172B4D] focus:border-[#16865D] focus:bg-white focus:outline-none"
              >
                {facilityProfiles.map((fp) => (
                  <option key={fp.id} value={fp.id}>
                    {fp.label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-[#52657D]">
                Deterministic 24-hour synthetic demand curve.
              </p>
            </div>
            <DrawerNumberInput
              label="Critical Load Fraction"
              unit="0–1"
              name="critical_load_fraction"
              step="0.05"
              hint="Share of facility demand treated as essential/critical."
              register={register}
              error={errors.critical_load_fraction?.message}
            />
          </div>

          {/* Group 2: Solar */}
          <div className="space-y-3 rounded-xl border border-[#DCE5EF] bg-white p-4 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#B8770E]">
              2. Solar Generation
            </h3>
            <div>
              <label htmlFor="drawer-weather" className="block text-sm font-medium text-[#172B4D]">
                Weather Profile
              </label>
              <select
                id="drawer-weather"
                {...register('weather_profile')}
                className="mt-1.5 w-full rounded-lg border border-[#DCE5EF] bg-[#F8FAFD] px-3 py-2 text-sm font-medium text-[#172B4D] focus:border-[#16865D] focus:bg-white focus:outline-none"
              >
                {weatherProfiles.map((wp) => (
                  <option key={wp.id} value={wp.id}>
                    {wp.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <DrawerNumberInput
                label="Solar Capacity"
                unit="kWp"
                name="solar_capacity_kw"
                step="0.5"
                register={register}
                error={errors.solar_capacity_kw?.message}
              />
              <DrawerNumberInput
                label="Performance Ratio"
                unit="0–1"
                name="solar_performance_ratio"
                step="0.01"
                register={register}
                error={errors.solar_performance_ratio?.message}
              />
            </div>
          </div>

          {/* Group 3: Battery */}
          <div className="space-y-3 rounded-xl border border-[#DCE5EF] bg-white p-4 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#16865D]">
              3. Battery Storage
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <DrawerNumberInput
                label="Battery Capacity"
                unit="kWh"
                name="battery_capacity_kwh"
                step="1"
                register={register}
                error={errors.battery_capacity_kwh?.message}
              />
              <DrawerNumberInput
                label="Initial SOC"
                unit="%"
                name="initial_soc_percent"
                step="1"
                register={register}
                error={errors.initial_soc_percent?.message}
              />
              <DrawerNumberInput
                label="Max Charge Power"
                unit="kW"
                name="max_charge_power_kw"
                step="0.5"
                register={register}
                error={errors.max_charge_power_kw?.message}
              />
              <DrawerNumberInput
                label="Max Discharge Power"
                unit="kW"
                name="max_discharge_power_kw"
                step="0.5"
                register={register}
                error={errors.max_discharge_power_kw?.message}
              />
              <DrawerNumberInput
                label="Minimum SOC"
                unit="%"
                name="minimum_soc_percent"
                step="1"
                register={register}
                error={errors.minimum_soc_percent?.message}
              />
              <DrawerNumberInput
                label="Maximum SOC"
                unit="%"
                name="maximum_soc_percent"
                step="1"
                register={register}
                error={errors.maximum_soc_percent?.message}
              />
              <DrawerNumberInput
                label="Charge Efficiency"
                unit="0–1"
                name="charge_efficiency"
                step="0.01"
                register={register}
                error={errors.charge_efficiency?.message}
              />
              <DrawerNumberInput
                label="Discharge Efficiency"
                unit="0–1"
                name="discharge_efficiency"
                step="0.01"
                register={register}
                error={errors.discharge_efficiency?.message}
              />
            </div>
          </div>

          {/* Group 4: Grid & Outage */}
          <div className="space-y-3 rounded-xl border border-[#DCE5EF] bg-white p-4 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#D94C4C]">
              4. Grid &amp; Scheduled Outages
            </h3>
            <DrawerNumberInput
              label="Grid Import Limit"
              unit="kW"
              name="grid_import_limit_kw"
              step="0.5"
              register={register}
              error={errors.grid_import_limit_kw?.message}
            />
            <div className="pt-1">
              <span className="mb-2 block text-sm font-medium text-[#172B4D]">
                Scheduled Outage Intervals (00:00–23:00)
              </span>
              <GridOutageTimeline
                outageHours={outageHours}
                onToggleHour={onToggleOutageHour}
                onSelectEvening={onSelectEveningOutage}
                onClearAll={onClearOutages}
                compact
              />
            </div>
          </div>
        </form>

        <div className="flex items-center justify-end gap-2.5 border-t border-[#DCE5EF] bg-white px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#DCE5EF] bg-white px-4 py-2 text-sm font-semibold text-[#52657D] hover:bg-[#EDF3FA] hover:text-[#172B4D]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={isSimulating}
            className="inline-flex items-center gap-2 rounded-lg bg-[#16865D] px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-[#116B4B] disabled:opacity-60"
          >
            {isSimulating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Simulating...
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                Apply &amp; Run Simulation
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
