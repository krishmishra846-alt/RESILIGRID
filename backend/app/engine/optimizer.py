"""Constrained linear programming (LP) microgrid dispatch optimizer using SciPy HiGHS."""

import numpy as np
from scipy.optimize import linprog

from app.config import (
    DEFAULT_DEGRADATION_COST_INR_PER_KWH,
    DEFAULT_EXPORT_TARIFF_INR_PER_KWH,
    DEFAULT_VOLL_CRITICAL_INR_PER_KWH,
    DEFAULT_VOLL_NONCRITICAL_INR_PER_KWH,
    DT_HOURS,
    N_HOURS,
    NUMERICAL_TOLERANCE,
)
from app.engine.battery import BatteryParams, energy_to_soc_percent


class OptimizationError(RuntimeError):
    """Raised when the LP optimizer fails or produces an invalid solution."""


def run_optimized_dispatch(
    solar_kw: list[float],
    load_kw: list[float],
    critical_load_kw: list[float],
    noncritical_load_kw: list[float],
    tariff_inr_per_kwh: list[float],
    outage_hours: set[int],
    battery: BatteryParams,
    grid_import_limit_kw: float,
    export_allowed: bool,
    export_power_limit_kw: float,
    dt_hours: float = DT_HOURS,
    degradation_cost_inr_per_kwh: float = DEFAULT_DEGRADATION_COST_INR_PER_KWH,
    voll_noncritical_inr_per_kwh: float = DEFAULT_VOLL_NONCRITICAL_INR_PER_KWH,
    voll_critical_inr_per_kwh: float = DEFAULT_VOLL_CRITICAL_INR_PER_KWH,
    export_tariff_inr_per_kwh: float = DEFAULT_EXPORT_TARIFF_INR_PER_KWH,
) -> tuple[list[dict], dict]:
    """Solve the 24-hour LP dispatch problem and return (hourly_results, solver_info)."""
    T = N_HOURS

    # Variable index blocks:
    # 0..T-1       : grid_import_t
    # T..2T-1      : charge_t
    # 2T..3T-1     : discharge_t
    # 3T..4T-1     : export_t
    # 4T..5T-1     : curtail_t
    # 5T..6T-1     : unserved_critical_t
    # 6T..7T-1     : unserved_noncritical_t
    # 7T..8T       : E_t (boundary stored energy, T+1 variables)
    idx_grid = 0
    idx_charge = T
    idx_discharge = 2 * T
    idx_export = 3 * T
    idx_curtail = 4 * T
    idx_ucrit = 5 * T
    idx_unoncrit = 6 * T
    idx_energy = 7 * T
    n_vars = 7 * T + (T + 1)

    c = np.zeros(n_vars, dtype=float)
    bounds: list[tuple[float, float]] = [(0.0, 0.0)] * n_vars

    for t in range(T):
        is_outage = t in outage_hours

        c[idx_grid + t] = dt_hours * tariff_inr_per_kwh[t]
        c[idx_charge + t] = dt_hours * degradation_cost_inr_per_kwh
        c[idx_discharge + t] = dt_hours * degradation_cost_inr_per_kwh
        c[idx_export + t] = -dt_hours * export_tariff_inr_per_kwh
        c[idx_curtail + t] = 0.0
        c[idx_ucrit + t] = dt_hours * voll_critical_inr_per_kwh
        c[idx_unoncrit + t] = dt_hours * voll_noncritical_inr_per_kwh

        bounds[idx_grid + t] = (0.0, 0.0 if is_outage else max(0.0, grid_import_limit_kw))
        bounds[idx_charge + t] = (0.0, max(0.0, battery.max_charge_power_kw))
        bounds[idx_discharge + t] = (0.0, max(0.0, battery.max_discharge_power_kw))
        bounds[idx_export + t] = (
            (0.0, max(0.0, export_power_limit_kw)) if export_allowed else (0.0, 0.0)
        )
        bounds[idx_curtail + t] = (0.0, max(0.0, solar_kw[t]))
        bounds[idx_ucrit + t] = (0.0, max(0.0, critical_load_kw[t]))
        bounds[idx_unoncrit + t] = (0.0, max(0.0, noncritical_load_kw[t]))

    # Boundary energy bounds E_0 .. E_T
    bounds[idx_energy] = (battery.initial_energy_kwh, battery.initial_energy_kwh)
    for t in range(1, T + 1):
        bounds[idx_energy + t] = (battery.min_energy_kwh, battery.max_energy_kwh)

    # Equality constraints: 2*T rows
    # Rows 0..T-1: E_{t+1} - E_t - eta_c*dt*charge_t + (dt/eta_d)*discharge_t = 0
    # Rows T..2T-1: grid_t + discharge_t + u_crit_t + u_noncrit_t - charge_t - export_t - curtail_t = load_t - solar_t
    A_eq = np.zeros((2 * T, n_vars), dtype=float)
    b_eq = np.zeros(2 * T, dtype=float)

    for t in range(T):
        # State transition row t
        A_eq[t, idx_energy + t + 1] = 1.0
        A_eq[t, idx_energy + t] = -1.0
        A_eq[t, idx_charge + t] = -battery.charge_efficiency * dt_hours
        A_eq[t, idx_discharge + t] = dt_hours / battery.discharge_efficiency
        b_eq[t] = 0.0

        # Power balance row T + t
        row = T + t
        A_eq[row, idx_grid + t] = 1.0
        A_eq[row, idx_discharge + t] = 1.0
        A_eq[row, idx_ucrit + t] = 1.0
        A_eq[row, idx_unoncrit + t] = 1.0
        A_eq[row, idx_charge + t] = -1.0
        A_eq[row, idx_export + t] = -1.0
        A_eq[row, idx_curtail + t] = -1.0
        b_eq[row] = load_kw[t] - solar_kw[t]

    result = linprog(c=c, A_eq=A_eq, b_eq=b_eq, bounds=bounds, method="highs")

    if not result.success or result.x is None:
        raise OptimizationError(
            f"Optimization solver failed (status={result.status}): {result.message}"
        )

    x = result.x
    if not np.all(np.isfinite(x)):
        raise OptimizationError("Optimization solver returned non-finite decision variables.")

    # Verify equality residuals independently
    residuals = np.abs(A_eq @ x - b_eq)
    max_eq_residual = float(np.max(residuals)) if residuals.size > 0 else 0.0
    if max_eq_residual > NUMERICAL_TOLERANCE:
        raise OptimizationError(
            f"Optimization equality residual ({max_eq_residual:.3e}) exceeded tolerance ({NUMERICAL_TOLERANCE:.3e})."
        )

    hourly: list[dict] = []
    simultaneous_hours: list[int] = []

    for t in range(T):
        grid_import_kw = float(max(0.0, x[idx_grid + t]))
        charge_kw = float(max(0.0, x[idx_charge + t]))
        discharge_kw = float(max(0.0, x[idx_discharge + t]))
        export_kw = float(max(0.0, x[idx_export + t]))
        curtail_kw = float(max(0.0, x[idx_curtail + t]))
        unserved_critical_kw = float(max(0.0, x[idx_ucrit + t]))
        unserved_noncritical_kw = float(max(0.0, x[idx_unoncrit + t]))
        energy_start = float(x[idx_energy + t])
        energy_end = float(x[idx_energy + t + 1])

        if charge_kw > NUMERICAL_TOLERANCE and discharge_kw > NUMERICAL_TOLERANCE:
            simultaneous_hours.append(t)

        supply = (
            solar_kw[t]
            + grid_import_kw
            + discharge_kw
            + unserved_critical_kw
            + unserved_noncritical_kw
        )
        demand = load_kw[t] + charge_kw + export_kw + curtail_kw
        energy_balance_error_kw = supply - demand

        hourly.append(
            {
                "hour": t,
                "solar_kw": solar_kw[t],
                "load_kw": load_kw[t],
                "critical_load_kw": critical_load_kw[t],
                "noncritical_load_kw": noncritical_load_kw[t],
                "grid_import_kw": grid_import_kw,
                "battery_charge_kw": charge_kw,
                "battery_discharge_kw": discharge_kw,
                "battery_energy_start_kwh": energy_start,
                "battery_energy_end_kwh": energy_end,
                "soc_start_percent": energy_to_soc_percent(energy_start, battery.capacity_kwh),
                "soc_end_percent": energy_to_soc_percent(energy_end, battery.capacity_kwh),
                "grid_export_kw": export_kw,
                "curtailment_kw": curtail_kw,
                "unserved_critical_kw": unserved_critical_kw,
                "unserved_noncritical_kw": unserved_noncritical_kw,
                "energy_balance_error_kw": energy_balance_error_kw,
                "is_grid_outage": t in outage_hours,
            }
        )

    solver_info = {
        "status": int(result.status),
        "success": bool(result.success),
        "message": str(result.message),
        "objective_value": float(result.fun),
        "max_equality_residual": max_eq_residual,
        "simultaneous_charge_discharge_hours": simultaneous_hours,
    }

    return hourly, solver_info
