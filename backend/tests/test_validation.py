"""Unit tests for independent physics and constraint validation."""

from app.engine.battery import BatteryParams
from app.engine.validation import validate_strategy_output


def test_validation_catches_outage_grid_import():
    batt = BatteryParams.from_config(16.0, 4.0, 4.0, 50.0, 15.0, 100.0, 0.95, 0.95)
    row = {
        "hour": 18,
        "solar_kw": 0.0,
        "load_kw": 2.0,
        "critical_load_kw": 1.0,
        "noncritical_load_kw": 1.0,
        "grid_import_kw": 2.0,  # Violation during outage
        "battery_charge_kw": 0.0,
        "battery_discharge_kw": 0.0,
        "battery_energy_start_kwh": 8.0,
        "battery_energy_end_kwh": 8.0,
        "soc_start_percent": 50.0,
        "soc_end_percent": 50.0,
        "grid_export_kw": 0.0,
        "curtailment_kw": 0.0,
        "unserved_critical_kw": 0.0,
        "unserved_noncritical_kw": 0.0,
        "energy_balance_error_kw": 0.0,
        "is_grid_outage": True,
    }
    res = validate_strategy_output([row], batt, 10.0, {18})
    assert res["outage_imports_passed"] is False
    assert res["all_passed"] is False


def test_validation_catches_simultaneous_charge_discharge():
    batt = BatteryParams.from_config(16.0, 4.0, 4.0, 50.0, 15.0, 100.0, 0.95, 0.95)
    row = {
        "hour": 10,
        "solar_kw": 2.0,
        "load_kw": 2.0,
        "critical_load_kw": 1.0,
        "noncritical_load_kw": 1.0,
        "grid_import_kw": 0.0,
        "battery_charge_kw": 1.0,
        "battery_discharge_kw": 1.0,
        "battery_energy_start_kwh": 8.0,
        "battery_energy_end_kwh": 8.0 + 0.95 - (1.0 / 0.95),
        "soc_start_percent": 50.0,
        "soc_end_percent": 50.0,
        "grid_export_kw": 0.0,
        "curtailment_kw": 0.0,
        "unserved_critical_kw": 0.0,
        "unserved_noncritical_kw": 0.0,
        "energy_balance_error_kw": 0.0,
        "is_grid_outage": False,
    }
    res = validate_strategy_output([row], batt, 10.0, set())
    assert res["no_simultaneous_charge_discharge"] is False
    assert res["all_passed"] is False
