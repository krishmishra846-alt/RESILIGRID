"""Unit tests for the SciPy LP dispatch optimizer."""

import pytest

from app.data.scenarios import DEFAULT_SYSTEM_CONFIG
from app.engine.simulation import run_simulation


def test_optimizer_default_scenario_feasible_and_valid():
    result = run_simulation(dict(DEFAULT_SYSTEM_CONFIG))
    assert result["status"] == "success"
    assert result["validation"]["all_passed"] is True
    assert result["validation"]["optimized"]["solver_status"] == 0
    assert result["validation"]["optimized"]["no_simultaneous_charge_discharge"] is True

    for h in DEFAULT_SYSTEM_CONFIG["outage_hours"]:
        assert result["optimized"]["hourly"][h]["grid_import_kw"] == pytest.approx(0.0, abs=1e-6)


def test_optimizer_avoids_unserved_when_grid_available():
    cfg = dict(DEFAULT_SYSTEM_CONFIG)
    cfg["outage_hours"] = []
    result = run_simulation(cfg)
    assert result["optimized"]["metrics"]["total_unserved_kwh"] == pytest.approx(0.0, abs=1e-6)


def test_optimizer_prioritizes_critical_over_noncritical_under_scarcity():
    cfg = dict(DEFAULT_SYSTEM_CONFIG)
    cfg["solar_capacity_kw"] = 0.0
    cfg["battery_capacity_kwh"] = 4.0
    cfg["initial_soc_percent"] = 100.0
    cfg["minimum_soc_percent"] = 0.0
    cfg["outage_hours"] = [18, 19, 20, 21]
    result = run_simulation(cfg)

    opt_metrics = result["optimized"]["metrics"]
    assert opt_metrics["total_unserved_critical_kwh"] <= opt_metrics["total_unserved_noncritical_kwh"]
    assert result["validation"]["all_passed"] is True


def test_optimizer_zero_battery_and_zero_critical_load():
    cfg = dict(DEFAULT_SYSTEM_CONFIG)
    cfg["battery_capacity_kwh"] = 0.0
    cfg["critical_load_fraction"] = 0.0
    result = run_simulation(cfg)

    assert result["validation"]["all_passed"] is True
    assert result["optimized"]["metrics"]["critical_service_ratio_percent"] is None
    assert result["baseline"]["metrics"]["critical_service_ratio_percent"] is None


def test_optimizer_zero_solar_returns_null_self_consumption():
    cfg = dict(DEFAULT_SYSTEM_CONFIG)
    cfg["solar_capacity_kw"] = 0.0
    result = run_simulation(cfg)
    assert result["optimized"]["metrics"]["renewable_self_consumption_percent"] is None
    assert result["validation"]["all_passed"] is True
