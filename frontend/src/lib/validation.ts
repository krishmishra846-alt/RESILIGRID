import { z } from 'zod';
import type { SimulationRequest } from '../types/simulation';

export const DEFAULT_CONFIG: SimulationRequest = {
  solar_capacity_kw: 8,
  battery_capacity_kwh: 16,
  max_charge_power_kw: 4,
  max_discharge_power_kw: 4,
  initial_soc_percent: 80,
  minimum_soc_percent: 15,
  maximum_soc_percent: 100,
  charge_efficiency: 0.95,
  discharge_efficiency: 0.95,
  solar_performance_ratio: 0.82,
  critical_load_fraction: 0.4,
  grid_import_limit_kw: 10,
  weather_profile: 'cloudy',
  facility_type: 'community_centre',
  outage_hours: [18, 19, 20, 21],
  export_allowed: false,
  export_power_limit_kw: 0,
};

export const simulationSchema = z
  .object({
    solar_capacity_kw: z.number().min(0, 'Min 0 kWp').max(1000, 'Max 1000 kWp'),
    battery_capacity_kwh: z.number().min(0, 'Min 0 kWh').max(10000, 'Max 10000 kWh'),
    max_charge_power_kw: z.number().min(0, 'Min 0 kW').max(1000, 'Max 1000 kW'),
    max_discharge_power_kw: z.number().min(0, 'Min 0 kW').max(1000, 'Max 1000 kW'),
    initial_soc_percent: z.number().min(0, 'Min 0%').max(100, 'Max 100%'),
    minimum_soc_percent: z.number().min(0, 'Min 0%').max(100, 'Max 100%'),
    maximum_soc_percent: z.number().gt(0, 'Must be > 0%').max(100, 'Max 100%'),
    charge_efficiency: z.number().gt(0, 'Must be > 0').max(1, 'Max 1.0'),
    discharge_efficiency: z.number().gt(0, 'Must be > 0').max(1, 'Max 1.0'),
    solar_performance_ratio: z.number().gt(0, 'Must be > 0').max(1, 'Max 1.0'),
    critical_load_fraction: z.number().min(0, 'Min 0').max(1, 'Max 1.0'),
    grid_import_limit_kw: z.number().min(0, 'Min 0 kW').max(10000, 'Max 10000 kW'),
    weather_profile: z.enum(['sunny', 'cloudy', 'monsoon']),
    facility_type: z.enum(['community_centre', 'school', 'essential_services']),
    outage_hours: z.array(z.number().int().min(0).max(23)),
    export_allowed: z.boolean(),
    export_power_limit_kw: z.number().min(0).max(10000),
  })
  .superRefine((data, ctx) => {
    if (data.maximum_soc_percent <= data.minimum_soc_percent) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['maximum_soc_percent'],
        message: 'Max SOC must be > Minimum SOC',
      });
    }
    if (data.minimum_soc_percent > data.initial_soc_percent) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['minimum_soc_percent'],
        message: 'Minimum SOC must be <= Initial SOC',
      });
    }
    if (data.initial_soc_percent > data.maximum_soc_percent) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['initial_soc_percent'],
        message: 'Initial SOC must be <= Max SOC',
      });
    }
  });
