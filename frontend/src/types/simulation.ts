export type WeatherProfileId = 'sunny' | 'cloudy' | 'monsoon';
export type FacilityTypeId = 'community_centre' | 'school' | 'essential_services';

export interface SimulationRequest {
  solar_capacity_kw: number;
  battery_capacity_kwh: number;
  max_charge_power_kw: number;
  max_discharge_power_kw: number;
  initial_soc_percent: number;
  minimum_soc_percent: number;
  maximum_soc_percent: number;
  charge_efficiency: number;
  discharge_efficiency: number;
  solar_performance_ratio: number;
  critical_load_fraction: number;
  grid_import_limit_kw: number;
  weather_profile: WeatherProfileId;
  facility_type: FacilityTypeId;
  outage_hours: number[];
  export_allowed: boolean;
  export_power_limit_kw: number;
}

export interface WeatherProfileMeta {
  id: WeatherProfileId;
  label: string;
  description: string;
  multiplier: number;
  irradiance_factor: number[];
}

export interface FacilityProfileMeta {
  id: FacilityTypeId;
  label: string;
  description: string;
  load_kw: number[];
}

export interface ScenariosResponse {
  data_label: string;
  disclaimer: string;
  hours: number[];
  hour_labels: string[];
  weather_profiles: WeatherProfileMeta[];
  facility_profiles: FacilityProfileMeta[];
  default_tariff_inr_per_kwh: number[];
  default_config: SimulationRequest;
}

export interface HourlyDispatchItem {
  hour: number;
  solar_kw: number;
  load_kw: number;
  critical_load_kw: number;
  noncritical_load_kw: number;
  grid_import_kw: number;
  battery_charge_kw: number;
  battery_discharge_kw: number;
  battery_energy_start_kwh: number;
  battery_energy_end_kwh: number;
  soc_start_percent: number;
  soc_end_percent: number;
  grid_export_kw: number;
  curtailment_kw: number;
  unserved_critical_kw: number;
  unserved_noncritical_kw: number;
  energy_balance_error_kw: number;
  is_grid_outage: boolean;
}

export interface StrategyMetrics {
  total_solar_kwh: number;
  total_load_kwh: number;
  total_critical_load_kwh: number;
  total_grid_import_kwh: number;
  total_grid_export_kwh: number;
  total_curtailment_kwh: number;
  total_battery_charge_kwh: number;
  total_battery_discharge_kwh: number;
  final_soc_percent: number;
  total_unserved_critical_kwh: number;
  total_unserved_noncritical_kwh: number;
  total_unserved_kwh: number;
  critical_service_ratio_percent: number | null;
  renewable_self_consumption_percent: number | null;
  illustrative_grid_cost_inr: number;
  max_energy_balance_error_kw: number;
}

export interface StrategyResult {
  metrics: StrategyMetrics;
  hourly: HourlyDispatchItem[];
}

export interface StrategyValidation {
  energy_balance_passed: boolean;
  max_energy_balance_error_kw: number;
  soc_transition_passed: boolean;
  max_soc_transition_error_kwh: number;
  soc_limits_passed: boolean;
  power_limits_passed: boolean;
  outage_imports_passed: boolean;
  unserved_bounds_passed: boolean;
  no_simultaneous_charge_discharge: boolean;
  tolerance: number;
  all_passed: boolean;
  solver_status?: number | null;
  solver_message?: string | null;
  simultaneous_charge_discharge_hours?: number[] | null;
}

export interface SimulationResponse {
  status: 'success';
  metadata: {
    time_step_hours: number;
    hours: number[];
    weather_profile: WeatherProfileId;
    facility_type: FacilityTypeId;
    data_label: 'synthetic_illustrative';
  };
  inputs: SimulationRequest;
  assumptions: {
    data_disclaimer: string;
    degradation_cost_inr_per_kwh: number;
    voll_noncritical_inr_per_kwh: number;
    voll_critical_inr_per_kwh: number;
    export_tariff_inr_per_kwh: number;
    numerical_tolerance: number;
    outage_knowledge_note: string;
  };
  hourly_inputs: {
    solar_generation_kw: number[];
    load_kw: number[];
    critical_load_kw: number[];
    noncritical_load_kw: number[];
    grid_tariff_inr_per_kwh: number[];
    grid_available: boolean[];
  };
  baseline: StrategyResult;
  optimized: StrategyResult;
  validation: {
    baseline: StrategyValidation;
    optimized: StrategyValidation;
    all_passed: boolean;
  };
  observations: string[];
}
