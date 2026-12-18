import type { FacilityTypeId, HourlyDispatchItem, SimulationResponse, WeatherProfileId } from '../types/simulation';

export type StrategyKey = 'baseline' | 'optimized';

export const FACILITY_LABELS: Record<FacilityTypeId, string> = {
  community_centre: 'Community Centre',
  school: 'School',
  essential_services: 'Essential Services',
};

export const WEATHER_LABELS: Record<WeatherProfileId, string> = {
  sunny: 'Sunny',
  cloudy: 'Cloudy',
  monsoon: 'Monsoon-like Low Solar',
};

export function formatHour(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}

export function formatOutageSummary(outageHours: number[]): string {
  if (outageHours.length === 0) return 'No scheduled outage';
  const sorted = [...outageHours].sort((a, b) => a - b);
  const ranges: string[] = [];
  let start = sorted[0];
  let prev = sorted[0];

  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === prev + 1) {
      prev = sorted[i];
    } else {
      ranges.push(start === prev ? formatHour(start) : `${formatHour(start)}–${formatHour(prev)}`);
      start = sorted[i];
      prev = sorted[i];
    }
  }
  ranges.push(start === prev ? formatHour(start) : `${formatHour(start)}–${formatHour(prev)}`);
  return `${ranges.join(', ')} (${sorted.length}h)`;
}

export function getHourlySnapshot(
  result: SimulationResponse | null,
  strategy: StrategyKey,
  hour: number
): HourlyDispatchItem | null {
  if (!result) return null;
  const rows = result[strategy].hourly;
  return rows[hour] ?? null;
}

export function buildTradeoffExplanation(result: SimulationResponse): string {
  const b = result.baseline.metrics;
  const o = result.optimized.metrics;
  const bCrit = b.critical_service_ratio_percent ?? 100;
  const oCrit = o.critical_service_ratio_percent ?? 100;
  const costDiff = o.illustrative_grid_cost_inr - b.illustrative_grid_cost_inr;

  if (oCrit > bCrit + 0.1 && costDiff > 0.05) {
    return 'The resilience-oriented strategy preserves battery energy before the scheduled outage, protecting essential demand. This comes at a higher grid-energy cost in this scenario.';
  }
  if (oCrit > bCrit + 0.1 && costDiff <= 0.05) {
    return 'The resilience-oriented strategy schedules battery dispatch to protect essential demand during the outage without increasing illustrative grid cost.';
  }
  if (costDiff < -0.05 && oCrit >= bCrit - 0.1) {
    return 'Both strategies maintain the same critical-load service level, while the LP optimizer shifts grid imports away from higher-tariff hours.';
  }
  return 'Both strategies use identical solar, load, tariff, and outage inputs; compare reliability and operating cost side by side.';
}
