"""Programmatic validation of physics, battery, power, and outage constraints."""

from app.config import DT_HOURS, NUMERICAL_TOLERANCE
from app.engine.battery import BatteryParams, next_battery_energy_kwh


def validate_strategy_output(
    hourly: list[dict],
    battery: BatteryParams,
    grid_import_limit_kw: float,
    outage_hours: set[int],
    solver_info: dict | None = None,
    tolerance: float = NUMERICAL_TOLERANCE,
    dt_hours: float = DT_HOURS,
) -> dict:
    """Independently check all physical and operational constraints."""
    max_balance_err = 0.0
    max_soc_transition_err = 0.0
    soc_bounds_ok = True
    power_limits_ok = True
    outage_imports_ok = True
    unserved_bounds_ok = True
    no_simultaneous_charge_discharge = True

    for row in hourly:
        t = row["hour"]
        max_balance_err = max(max_balance_err, abs(row["energy_balance_error_kw"]))

        expected_end = next_battery_energy_kwh(
            energy_kwh=row["battery_energy_start_kwh"],
            charge_kw=row["battery_charge_kw"],
            discharge_kw=row["battery_discharge_kw"],
            charge_efficiency=battery.charge_efficiency,
            discharge_efficiency=battery.discharge_efficiency,
            dt_hours=dt_hours,
        )
        max_soc_transition_err = max(
            max_soc_transition_err,
            abs(row["battery_energy_end_kwh"] - expected_end),
        )

        if (
            row["battery_energy_start_kwh"] < battery.min_energy_kwh - tolerance
            or row["battery_energy_start_kwh"] > battery.max_energy_kwh + tolerance
            or row["battery_energy_end_kwh"] < battery.min_energy_kwh - tolerance
            or row["battery_energy_end_kwh"] > battery.max_energy_kwh + tolerance
        ):
            soc_bounds_ok = False

        if (
            row["battery_charge_kw"] < -tolerance
            or row["battery_charge_kw"] > battery.max_charge_power_kw + tolerance
            or row["battery_discharge_kw"] < -tolerance
            or row["battery_discharge_kw"] > battery.max_discharge_power_kw + tolerance
            or row["grid_import_kw"] < -tolerance
            or row["grid_import_kw"] > grid_import_limit_kw + tolerance
        ):
            power_limits_ok = False

        if t in outage_hours and row["grid_import_kw"] > tolerance:
            outage_imports_ok = False

        if (
            row["unserved_critical_kw"] < -tolerance
            or row["unserved_critical_kw"] > row["critical_load_kw"] + tolerance
            or row["unserved_noncritical_kw"] < -tolerance
            or row["unserved_noncritical_kw"] > row["noncritical_load_kw"] + tolerance
        ):
            unserved_bounds_ok = False

        if row["battery_charge_kw"] > tolerance and row["battery_discharge_kw"] > tolerance:
            no_simultaneous_charge_discharge = False

    energy_balance_ok = max_balance_err <= tolerance
    soc_transition_ok = max_soc_transition_err <= tolerance
    solver_ok = True if solver_info is None else bool(solver_info.get("success", False))

    all_passed = all(
        [
            energy_balance_ok,
            soc_transition_ok,
            soc_bounds_ok,
            power_limits_ok,
            outage_imports_ok,
            unserved_bounds_ok,
            no_simultaneous_charge_discharge,
            solver_ok,
        ]
    )

    result = {
        "energy_balance_passed": energy_balance_ok,
        "max_energy_balance_error_kw": max_balance_err,
        "soc_transition_passed": soc_transition_ok,
        "max_soc_transition_error_kwh": max_soc_transition_err,
        "soc_limits_passed": soc_bounds_ok,
        "power_limits_passed": power_limits_ok,
        "outage_imports_passed": outage_imports_ok,
        "unserved_bounds_passed": unserved_bounds_ok,
        "no_simultaneous_charge_discharge": no_simultaneous_charge_discharge,
        "tolerance": tolerance,
        "all_passed": all_passed,
    }
    if solver_info is not None:
        result["solver_status"] = solver_info["status"]
        result["solver_message"] = solver_info["message"]
        result["simultaneous_charge_discharge_hours"] = solver_info[
            "simultaneous_charge_discharge_hours"
        ]
    return result
