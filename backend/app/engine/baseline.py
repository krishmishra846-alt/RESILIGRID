"""Deterministic rule-based self-consumption-first baseline dispatch."""

from app.config import DT_HOURS, N_HOURS
from app.engine.battery import (
    BatteryParams,
    energy_to_soc_percent,
    next_battery_energy_kwh,
)


def run_baseline_dispatch(
    solar_kw: list[float],
    load_kw: list[float],
    critical_load_kw: list[float],
    noncritical_load_kw: list[float],
    outage_hours: set[int],
    battery: BatteryParams,
    grid_import_limit_kw: float,
    export_allowed: bool,
    export_power_limit_kw: float,
    dt_hours: float = DT_HOURS,
) -> list[dict]:
    """Run the 24-hour self-consumption-first baseline dispatch."""
    hourly: list[dict] = []
    energy_kwh = battery.initial_energy_kwh

    for t in range(N_HOURS):
        is_outage = t in outage_hours
        p_solar = solar_kw[t]
        p_load = load_kw[t]
        p_crit = critical_load_kw[t]
        p_noncrit = noncritical_load_kw[t]

        energy_start = energy_kwh
        soc_start = energy_to_soc_percent(energy_start, battery.capacity_kwh)

        # 1-2. Use available solar to serve critical load first, then non-critical load.
        rem_crit = p_crit
        rem_noncrit = p_noncrit
        rem_solar = p_solar

        solar_to_crit = min(rem_solar, rem_crit)
        rem_solar -= solar_to_crit
        rem_crit -= solar_to_crit

        solar_to_noncrit = min(rem_solar, rem_noncrit)
        rem_solar -= solar_to_noncrit
        rem_noncrit -= solar_to_noncrit

        # 3. If solar remains, charge battery subject to power and SOC headroom limits.
        charge_kw = 0.0
        if rem_solar > 0.0 and battery.capacity_kwh > 0.0 and battery.max_charge_power_kw > 0.0:
            headroom_kwh = max(0.0, battery.max_energy_kwh - energy_start)
            max_charge_from_headroom = headroom_kwh / (battery.charge_efficiency * dt_hours)
            charge_kw = min(rem_solar, battery.max_charge_power_kw, max_charge_from_headroom)
            rem_solar -= charge_kw

        # 4. If solar still remains, export if allowed, otherwise curtail.
        export_kw = 0.0
        curtail_kw = 0.0
        if rem_solar > 0.0:
            if export_allowed and export_power_limit_kw > 0.0:
                export_kw = min(rem_solar, export_power_limit_kw)
                rem_solar -= export_kw
            curtail_kw = rem_solar
            rem_solar = 0.0

        # 5. If demand remains, discharge battery within power and minimum SOC reserve.
        discharge_kw = 0.0
        rem_demand = rem_crit + rem_noncrit
        if rem_demand > 0.0 and battery.capacity_kwh > 0.0 and battery.max_discharge_power_kw > 0.0:
            available_energy_kwh = max(0.0, energy_start - battery.min_energy_kwh)
            max_discharge_from_energy = (available_energy_kwh * battery.discharge_efficiency) / dt_hours
            discharge_kw = min(rem_demand, battery.max_discharge_power_kw, max_discharge_from_energy)

            batt_to_crit = min(discharge_kw, rem_crit)
            rem_crit -= batt_to_crit
            batt_to_noncrit = min(discharge_kw - batt_to_crit, rem_noncrit)
            rem_noncrit -= batt_to_noncrit

        # 6. If demand remains and grid is available, import up to grid limit.
        grid_import_kw = 0.0
        rem_demand = rem_crit + rem_noncrit
        if rem_demand > 0.0 and not is_outage and grid_import_limit_kw > 0.0:
            grid_import_kw = min(rem_demand, grid_import_limit_kw)
            grid_to_crit = min(grid_import_kw, rem_crit)
            rem_crit -= grid_to_crit
            grid_to_noncrit = min(grid_import_kw - grid_to_crit, rem_noncrit)
            rem_noncrit -= grid_to_noncrit

        # 7. Remaining demand is unserved (non-critical left unserved before critical).
        unserved_noncritical_kw = max(0.0, rem_noncrit)
        unserved_critical_kw = max(0.0, rem_crit)

        # 8. Update SOC using battery equation.
        energy_end = next_battery_energy_kwh(
            energy_kwh=energy_start,
            charge_kw=charge_kw,
            discharge_kw=discharge_kw,
            charge_efficiency=battery.charge_efficiency,
            discharge_efficiency=battery.discharge_efficiency,
            dt_hours=dt_hours,
        )
        soc_end = energy_to_soc_percent(energy_end, battery.capacity_kwh)

        supply = p_solar + grid_import_kw + discharge_kw + unserved_critical_kw + unserved_noncritical_kw
        demand = p_load + charge_kw + export_kw + curtail_kw
        energy_balance_error_kw = supply - demand

        hourly.append(
            {
                "hour": t,
                "solar_kw": p_solar,
                "load_kw": p_load,
                "critical_load_kw": p_crit,
                "noncritical_load_kw": p_noncrit,
                "grid_import_kw": grid_import_kw,
                "battery_charge_kw": charge_kw,
                "battery_discharge_kw": discharge_kw,
                "battery_energy_start_kwh": energy_start,
                "battery_energy_end_kwh": energy_end,
                "soc_start_percent": soc_start,
                "soc_end_percent": soc_end,
                "grid_export_kw": export_kw,
                "curtailment_kw": curtail_kw,
                "unserved_critical_kw": unserved_critical_kw,
                "unserved_noncritical_kw": unserved_noncritical_kw,
                "energy_balance_error_kw": energy_balance_error_kw,
                "is_grid_outage": is_outage,
            }
        )

        energy_kwh = energy_end

    return hourly
