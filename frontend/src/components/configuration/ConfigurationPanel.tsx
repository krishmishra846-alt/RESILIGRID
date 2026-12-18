import { Play, Loader2 } from 'lucide-react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import type { FacilityProfileMeta, SimulationRequest, WeatherProfileMeta } from '../../types/simulation';

interface ConfigurationPanelProps {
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

interface NumberFieldProps {
  label: string;
  unit?: string;
  name: keyof SimulationRequest;
  step?: string;
  register: UseFormRegister<SimulationRequest>;
  error?: string;
}

function NumberField({ label, unit, name, step = 'any', register, error }: NumberFieldProps) {
  return (
    <div>
      <label htmlFor={name} className="block text-xs font-medium text-slate-700">
        {label}
        {unit ? <span className="ml-1 font-normal text-slate-400">({unit})</span> : null}
      </label>
      <input
        id={name}
        type="number"
        step={step}
        {...register(name, { valueAsNumber: true })}
        className={`mt-1 w-full rounded-lg border px-2.5 py-1.5 text-sm tabular-nums text-slate-900 focus:outline-none focus:ring-2 ${
          error
            ? 'border-red-300 bg-red-50/40 focus:ring-red-200'
            : 'border-slate-200 bg-white focus:border-emerald-600 focus:ring-emerald-100'
        }`}
      />
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
    </div>
  );
}

export function ConfigurationPanel({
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
}: ConfigurationPanelProps) {
  const outageSet = new Set(outageHours);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Scenario &amp; System Configuration</h2>
          <p className="text-xs text-slate-500">
            Configure synthetic facility load, weather preset, battery assets, and outage window.
          </p>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="space-y-5"
      >
        {/* Presets */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="facility_type" className="block text-xs font-medium text-slate-700">
              Facility Profile
            </label>
            <select
              id="facility_type"
              {...register('facility_type')}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            >
              {facilityProfiles.map((fp) => (
                <option key={fp.id} value={fp.id}>
                  {fp.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="weather_profile" className="block text-xs font-medium text-slate-700">
              Weather Profile
            </label>
            <select
              id="weather_profile"
              {...register('weather_profile')}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            >
              {weatherProfiles.map((wp) => (
                <option key={wp.id} value={wp.id}>
                  {wp.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* System Parameters */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <NumberField
            label="Solar Capacity"
            unit="kWp"
            name="solar_capacity_kw"
            step="0.5"
            register={register}
            error={errors.solar_capacity_kw?.message}
          />
          <NumberField
            label="Battery Capacity"
            unit="kWh"
            name="battery_capacity_kwh"
            step="1"
            register={register}
            error={errors.battery_capacity_kwh?.message}
          />
          <NumberField
            label="Max Charge Power"
            unit="kW"
            name="max_charge_power_kw"
            step="0.5"
            register={register}
            error={errors.max_charge_power_kw?.message}
          />
          <NumberField
            label="Max Discharge Power"
            unit="kW"
            name="max_discharge_power_kw"
            step="0.5"
            register={register}
            error={errors.max_discharge_power_kw?.message}
          />
          <NumberField
            label="Initial SOC"
            unit="%"
            name="initial_soc_percent"
            step="1"
            register={register}
            error={errors.initial_soc_percent?.message}
          />
          <NumberField
            label="Min SOC Reserve"
            unit="%"
            name="minimum_soc_percent"
            step="1"
            register={register}
            error={errors.minimum_soc_percent?.message}
          />
          <NumberField
            label="Max SOC"
            unit="%"
            name="maximum_soc_percent"
            step="1"
            register={register}
            error={errors.maximum_soc_percent?.message}
          />
          <NumberField
            label="Critical Load Fraction"
            unit="0–1"
            name="critical_load_fraction"
            step="0.05"
            register={register}
            error={errors.critical_load_fraction?.message}
          />
          <NumberField
            label="Charge Efficiency"
            unit="0–1"
            name="charge_efficiency"
            step="0.01"
            register={register}
            error={errors.charge_efficiency?.message}
          />
          <NumberField
            label="Discharge Efficiency"
            unit="0–1"
            name="discharge_efficiency"
            step="0.01"
            register={register}
            error={errors.discharge_efficiency?.message}
          />
          <NumberField
            label="Solar Performance Ratio"
            unit="0–1"
            name="solar_performance_ratio"
            step="0.01"
            register={register}
            error={errors.solar_performance_ratio?.message}
          />
          <NumberField
            label="Grid Import Limit"
            unit="kW"
            name="grid_import_limit_kw"
            step="0.5"
            register={register}
            error={errors.grid_import_limit_kw?.message}
          />
        </div>

        {/* Outage Timeline */}
        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold text-slate-800">
                Scheduled Grid Outage Hours (24-Hour Timeline)
              </span>
              <span className="ml-2 text-xs text-slate-500">
                {outageHours.length === 0
                  ? 'No outage selected'
                  : `${outageHours.length}h selected (${outageHours.map((h) => `${String(h).padStart(2, '0')}:00`).join(', ')})`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onSelectEveningOutage}
                className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
              >
                Evening 18–21h
              </button>
              <button
                type="button"
                onClick={onClearOutages}
                className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
              >
                Clear all
              </button>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-12">
            {Array.from({ length: 24 }, (_, h) => {
              const active = outageSet.has(h);
              return (
                <button
                  key={h}
                  type="button"
                  onClick={() => onToggleOutageHour(h)}
                  aria-pressed={active}
                  title={`Toggle outage for ${String(h).padStart(2, '0')}:00–${String(h).padStart(2, '0')}:59`}
                  className={`rounded-md border px-1.5 py-1.5 text-center text-xs font-medium tabular-nums transition ${
                    active
                      ? 'border-red-500 bg-red-600 text-white shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {String(h).padStart(2, '0')}h
                </button>
              );
            })}
          </div>
        </div>

        {/* Submit */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-slate-500">
            All calculations run on the FastAPI + SciPy HiGHS backend.
          </p>
          <button
            type="submit"
            disabled={isSimulating}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSimulating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Running simulation...
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                Run simulation
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
