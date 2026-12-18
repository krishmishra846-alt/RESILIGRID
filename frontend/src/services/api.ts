import type { ScenariosResponse, SimulationRequest, SimulationResponse } from '../types/simulation';

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') ||
  (import.meta.env.DEV ? 'http://localhost:8000' : '');

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function handleResponse<T>(resp: Response): Promise<T> {
  if (!resp.ok) {
    let message = `Request failed with status ${resp.status}`;
    try {
      const body = await resp.json();
      if (body?.detail?.message) {
        message = body.detail.message;
      } else if (Array.isArray(body?.detail)) {
        message = body.detail.map((d: { loc?: string[]; msg?: string }) => `${d.loc?.slice(-1)[0] ?? 'input'}: ${d.msg}`).join('; ');
      } else if (typeof body?.detail === 'string') {
        message = body.detail;
      }
    } catch {
      // ignore JSON parse failure
    }
    throw new ApiError(message, resp.status);
  }
  return resp.json() as Promise<T>;
}

export async function fetchScenarios(signal?: AbortSignal): Promise<ScenariosResponse> {
  const resp = await fetch(`${API_BASE_URL}/api/scenarios`, { signal });
  return handleResponse<ScenariosResponse>(resp);
}

export async function runSimulationApi(
  payload: SimulationRequest,
  signal?: AbortSignal
): Promise<SimulationResponse> {
  const resp = await fetch(`${API_BASE_URL}/api/simulate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal,
  });
  return handleResponse<SimulationResponse>(resp);
}

export function exportHourlyCsv(result: SimulationResponse, strategy: 'baseline' | 'optimized'): void {
  const rows = result[strategy].hourly;
  const headers = [
    'hour',
    'time',
    'is_grid_outage',
    'solar_kw',
    'load_kw',
    'critical_load_kw',
    'noncritical_load_kw',
    'grid_import_kw',
    'battery_charge_kw',
    'battery_discharge_kw',
    'soc_start_percent',
    'soc_end_percent',
    'curtailment_kw',
    'unserved_critical_kw',
    'unserved_noncritical_kw',
    'energy_balance_error_kw',
  ];
  const lines = [
    headers.join(','),
    ...rows.map((r) =>
      [
        r.hour,
        `${String(r.hour).padStart(2, '0')}:00`,
        r.is_grid_outage,
        r.solar_kw.toFixed(4),
        r.load_kw.toFixed(4),
        r.critical_load_kw.toFixed(4),
        r.noncritical_load_kw.toFixed(4),
        r.grid_import_kw.toFixed(4),
        r.battery_charge_kw.toFixed(4),
        r.battery_discharge_kw.toFixed(4),
        r.soc_start_percent.toFixed(2),
        r.soc_end_percent.toFixed(2),
        r.curtailment_kw.toFixed(4),
        r.unserved_critical_kw.toFixed(4),
        r.unserved_noncritical_kw.toFixed(4),
        r.energy_balance_error_kw.toFixed(8),
      ].join(',')
    ),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `resiligrid_${strategy}_${result.metadata.facility_type}_${result.metadata.weather_profile}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
