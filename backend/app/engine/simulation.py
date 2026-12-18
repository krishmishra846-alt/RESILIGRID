"""Simulation orchestration connecting inputs, physics, baseline, optimizer, metrics, and validation."""

from app.config import (
    DEFAULT_DEGRADATION_COST_INR_PER_KWH,
    DEFAULT_EXPORT_TARIFF_INR_PER_KWH,
    DEFAULT_VOLL_CRITICAL_INR_PER_KWH,
    DEFAULT_VOLL_NONCRITICAL_INR_PER_KWH,
    DT_HOURS,
    NUMERICAL_TOLERANCE,
)
from app.data.scenarios import DEFAULT_TARIFF_INR_PER_KWH, FACILITY_PROFILES, HOURS
from app.engine.baseline import run_baseline_dispatch
from app.engine.battery import BatteryParams
from app.engine.metrics import compute_strategy_metrics, generate_observations
from app.engine.optimizer import run_optimized_dispatch
from app.engine.solar import compute_solar_generation_kw
from app.engine.validation import validate_strategy_output


def run_simulation(config: dict) -> dict:
    """Run both baseline and optimized 24-hour simulations from identical inputs."""
    solar_kw = compute_solar_generation_kw(
        solar_capacity_kw=config["solar_capacity_kw"],
        weather_profile=config["weather_profile"],
        solar_performance_ratio=config["solar_performance_ratio"],
    )

    if config.get("load_override_kw") is not None:
        load_kw = [float(v) for v in config["load_override_kw"]]
    else:
        load_kw = [float(v) for v in FACILITY_PROFILES[config["facility_type"]]["load_kw"]]

    f_crit = config["critical_load_fraction"]
    critical_load_kw = [p * f_crit for p in load_kw]
    noncritical_load_kw = [p - c for p, c in zip(load_kw, critical_load_kw)]

    tariff_inr_per_kwh = list(DEFAULT_TARIFF_INR_PER_KWH)
    outage_hours_list = sorted(set(config["outage_hours"]))
    outage_hours_set = set(outage_hours_list)
    grid_available = [h not in outage_hours_set for h in HOURS]

    battery = BatteryParams.from_config(
        capacity_kwh=config["battery_capacity_kwh"],
        max_charge_power_kw=config["max_charge_power_kw"],
        max_discharge_power_kw=config["max_discharge_power_kw"],
        initial_soc_percent=config["initial_soc_percent"],
        minimum_soc_percent=config["minimum_soc_percent"],
        maximum_soc_percent=config["maximum_soc_percent"],
        charge_efficiency=config["charge_efficiency"],
        discharge_efficiency=config["discharge_efficiency"],
    )

    export_allowed = bool(config["export_allowed"])
    export_power_limit_kw = float(config.get("export_power_limit_kw", 0.0))

    baseline_hourly = run_baseline_dispatch(
        solar_kw=solar_kw,
        load_kw=load_kw,
        critical_load_kw=critical_load_kw,
        noncritical_load_kw=noncritical_load_kw,
        outage_hours=outage_hours_set,
        battery=battery,
        grid_import_limit_kw=config["grid_import_limit_kw"],
        export_allowed=export_allowed,
        export_power_limit_kw=export_power_limit_kw,
        dt_hours=DT_HOURS,
    )

    optimized_hourly, solver_info = run_optimized_dispatch(
        solar_kw=solar_kw,
        load_kw=load_kw,
        critical_load_kw=critical_load_kw,
        noncritical_load_kw=noncritical_load_kw,
        tariff_inr_per_kwh=tariff_inr_per_kwh,
        outage_hours=outage_hours_set,
        battery=battery,
        grid_import_limit_kw=config["grid_import_limit_kw"],
        export_allowed=export_allowed,
        export_power_limit_kw=export_power_limit_kw,
        dt_hours=DT_HOURS,
    )

    baseline_metrics = compute_strategy_metrics(baseline_hourly, tariff_inr_per_kwh, DT_HOURS)
    optimized_metrics = compute_strategy_metrics(optimized_hourly, tariff_inr_per_kwh, DT_HOURS)

    baseline_validation = validate_strategy_output(
        hourly=baseline_hourly,
        battery=battery,
        grid_import_limit_kw=config["grid_import_limit_kw"],
        outage_hours=outage_hours_set,
        solver_info=None,
    )
    optimized_validation = validate_strategy_output(
        hourly=optimized_hourly,
        battery=battery,
        grid_import_limit_kw=config["grid_import_limit_kw"],
        outage_hours=outage_hours_set,
        solver_info=solver_info,
    )

    observations = generate_observations(
        baseline_hourly=baseline_hourly,
        optimized_hourly=optimized_hourly,
        baseline_metrics=baseline_metrics,
        optimized_metrics=optimized_metrics,
        outage_hours=outage_hours_list,
    )

    return {
        "status": "success",
        "metadata": {
            "time_step_hours": DT_HOURS,
            "hours": HOURS,
            "weather_profile": config["weather_profile"],
            "facility_type": config["facility_type"],
            "data_label": "synthetic_illustrative",
        },
        "inputs": config,
        "assumptions": {
            "data_disclaimer": "Synthetic educational scenario — not live weather, measured facility consumption, or verified utility tariffs.",
            "degradation_cost_inr_per_kwh": DEFAULT_DEGRADATION_COST_INR_PER_KWH,
            "voll_noncritical_inr_per_kwh": DEFAULT_VOLL_NONCRITICAL_INR_PER_KWH,
            "voll_critical_inr_per_kwh": DEFAULT_VOLL_CRITICAL_INR_PER_KWH,
            "export_tariff_inr_per_kwh": DEFAULT_EXPORT_TARIFF_INR_PER_KWH,
            "numerical_tolerance": NUMERICAL_TOLERANCE,
            "outage_knowledge_note": "The LP optimizer receives the scheduled outage hours in advance as a planning model; it does not predict unexpected outages.",
        },
        "hourly_inputs": {
            "solar_generation_kw": [round(v, 4) for v in solar_kw],
            "load_kw": [round(v, 4) for v in load_kw],
            "critical_load_kw": [round(v, 4) for v in critical_load_kw],
            "noncritical_load_kw": [round(v, 4) for v in noncritical_load_kw],
            "grid_tariff_inr_per_kwh": tariff_inr_per_kwh,
            "grid_available": grid_available,
        },
        "baseline": {
            "metrics": baseline_metrics,
            "hourly": baseline_hourly,
        },
        "optimized": {
            "metrics": optimized_metrics,
            "hourly": optimized_hourly,
        },
        "validation": {
            "baseline": baseline_validation,
            "optimized": optimized_validation,
            "all_passed": baseline_validation["all_passed"] and optimized_validation["all_passed"],
        },
        "observations": observations,
    }
