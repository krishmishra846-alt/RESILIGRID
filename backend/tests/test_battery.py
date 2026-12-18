"""Unit tests for battery state-of-charge physics."""

import pytest

from app.engine.battery import (
    BatteryParams,
    energy_to_soc_percent,
    next_battery_energy_kwh,
)


def test_zero_capacity_battery_safe():
    batt = BatteryParams.from_config(
        capacity_kwh=0.0,
        max_charge_power_kw=4.0,
        max_discharge_power_kw=4.0,
        initial_soc_percent=80.0,
        minimum_soc_percent=15.0,
        maximum_soc_percent=100.0,
        charge_efficiency=0.95,
        discharge_efficiency=0.95,
    )
    assert batt.capacity_kwh == 0.0
    assert batt.max_charge_power_kw == 0.0
    assert batt.max_discharge_power_kw == 0.0
    assert batt.initial_energy_kwh == 0.0
    assert energy_to_soc_percent(0.0, batt.capacity_kwh) == 0.0


def test_battery_energy_transition_equation():
    e0 = 10.0
    e1 = next_battery_energy_kwh(
        energy_kwh=e0,
        charge_kw=2.0,
        discharge_kw=0.0,
        charge_efficiency=0.95,
        discharge_efficiency=0.95,
        dt_hours=1.0,
    )
    assert e1 == pytest.approx(10.0 + 0.95 * 2.0, abs=1e-9)

    e2 = next_battery_energy_kwh(
        energy_kwh=e1,
        charge_kw=0.0,
        discharge_kw=1.9,
        charge_efficiency=0.95,
        discharge_efficiency=0.95,
        dt_hours=1.0,
    )
    assert e2 == pytest.approx(e1 - (1.9 / 0.95), abs=1e-9)
