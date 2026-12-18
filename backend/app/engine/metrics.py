"""Summary metrics and deterministic plain-language observations."""

from app.config import DEFAULT_EXPORT_TARIFF_INR_PER_KWH, DT_HOURS


def compute_strategy_metrics(
    hourly: list[dict],
    tariff_inr_per_kwh: list[float],
    dt_hours: float = DT_HOURS,
    export_tariff_inr_per_kwh: float = DEFAULT_EXPORT_TARIFF_INR_PER_KWH,
) -> dict:
    """Compute all required metrics from hourly dispatch output."""
    total_solar_kwh = sum(row["solar_kw"] * dt_hours for row in hourly)
    total_load_kwh = sum(row["load_kw"] * dt_hours for row in hourly)
    total_critical_load_kwh = sum(row["critical_load_kw"] * dt_hours for row in hourly)
    total_grid_import_kwh = sum(row["grid_import_kw"] * dt_hours for row in hourly)
    total_grid_export_kwh = sum(row["grid_export_kw"] * dt_hours for row in hourly)
    total_curtailment_kwh = sum(row["curtailment_kw"] * dt_hours for row in hourly)
    total_battery_charge_kwh = sum(row["battery_charge_kw"] * dt_hours for row in hourly)
    total_battery_discharge_kwh = sum(row["battery_discharge_kw"] * dt_hours for row in hourly)
    total_unserved_critical_kwh = sum(row["unserved_critical_kw"] * dt_hours for row in hourly)
    total_unserved_noncritical_kwh = sum(row["unserved_noncritical_kw"] * dt_hours for row in hourly)
    total_unserved_kwh = total_unserved_critical_kwh + total_unserved_noncritical_kwh

    final_soc_percent = hourly[-1]["soc_end_percent"] if hourly else 0.0

    if total_critical_load_kwh > 0.0:
        critical_service_ratio_percent: float | None = 100.0 * (
            1.0 - total_unserved_critical_kwh / total_critical_load_kwh
        )
    else:
        critical_service_ratio_percent = None

    if total_solar_kwh > 0.0:
        renewable_self_consumption_percent: float | None = 100.0 * (
            (total_solar_kwh - total_grid_export_kwh - total_curtailment_kwh) / total_solar_kwh
        )
    else:
        renewable_self_consumption_percent = None

    illustrative_grid_cost_inr = sum(
        (row["grid_import_kw"] * tariff_inr_per_kwh[row["hour"]] - row["grid_export_kw"] * export_tariff_inr_per_kwh)
        * dt_hours
        for row in hourly
    )

    max_energy_balance_error_kw = max(
        (abs(row["energy_balance_error_kw"]) for row in hourly),
        default=0.0,
    )

    return {
        "total_solar_kwh": round(total_solar_kwh, 4),
        "total_load_kwh": round(total_load_kwh, 4),
        "total_critical_load_kwh": round(total_critical_load_kwh, 4),
        "total_grid_import_kwh": round(total_grid_import_kwh, 4),
        "total_grid_export_kwh": round(total_grid_export_kwh, 4),
        "total_curtailment_kwh": round(total_curtailment_kwh, 4),
        "total_battery_charge_kwh": round(total_battery_charge_kwh, 4),
        "total_battery_discharge_kwh": round(total_battery_discharge_kwh, 4),
        "final_soc_percent": round(final_soc_percent, 2),
        "total_unserved_critical_kwh": round(total_unserved_critical_kwh, 4),
        "total_unserved_noncritical_kwh": round(total_unserved_noncritical_kwh, 4),
        "total_unserved_kwh": round(total_unserved_kwh, 4),
        "critical_service_ratio_percent": (
            round(critical_service_ratio_percent, 2)
            if critical_service_ratio_percent is not None
            else None
        ),
        "renewable_self_consumption_percent": (
            round(renewable_self_consumption_percent, 2)
            if renewable_self_consumption_percent is not None
            else None
        ),
        "illustrative_grid_cost_inr": round(illustrative_grid_cost_inr, 2),
        "max_energy_balance_error_kw": max_energy_balance_error_kw,
    }


def generate_observations(
    baseline_hourly: list[dict],
    optimized_hourly: list[dict],
    baseline_metrics: dict,
    optimized_metrics: dict,
    outage_hours: list[int],
) -> list[str]:
    """Generate deterministic, evidence-backed plain-language observations."""
    observations: list[str] = []

    if outage_hours:
        first_outage = min(outage_hours)
        b_soc_at_outage = baseline_hourly[first_outage]["soc_start_percent"]
        o_soc_at_outage = optimized_hourly[first_outage]["soc_start_percent"]
        if o_soc_at_outage > b_soc_at_outage + 1.0:
            observations.append(
                f"The optimized schedule preserved more battery energy before the scheduled outage "
                f"({o_soc_at_outage:.1f}% vs {b_soc_at_outage:.1f}% SOC at {first_outage:02d}:00)."
            )

    b_crit_unserved = baseline_metrics["total_unserved_critical_kwh"]
    o_crit_unserved = optimized_metrics["total_unserved_critical_kwh"]

    if o_crit_unserved < b_crit_unserved - 1e-3:
        observations.append(
            f"Optimization reduced unmet critical demand from {b_crit_unserved:.2f} kWh "
            f"(baseline) to {o_crit_unserved:.2f} kWh."
        )
    elif o_crit_unserved > 1e-3:
        observations.append(
            "Critical demand was not fully served during the selected outage; "
            "this configuration has insufficient stored energy for the selected critical load and outage duration."
        )
    elif outage_hours and o_crit_unserved <= 1e-3:
        observations.append(
            "The optimized schedule served 100% of critical demand across the 24-hour period, including the scheduled outage."
        )

    b_cost = baseline_metrics["illustrative_grid_cost_inr"]
    o_cost = optimized_metrics["illustrative_grid_cost_inr"]
    if o_cost < b_cost - 0.01 and o_crit_unserved <= b_crit_unserved + 1e-3:
        observations.append(
            f"Illustrative grid energy cost was lower under the optimized schedule "
            f"(₹{o_cost:.2f} vs ₹{b_cost:.2f} baseline) without increasing unmet critical demand."
        )

    return observations
