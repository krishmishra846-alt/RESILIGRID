"""Unit tests for the self-consumption-first baseline dispatch."""

import pytest

from app.data.scenarios import COMMUNITY_CENTRE_LOAD_KW
from app.engine.baseline import run_baseline_dispatch
from app.engine.battery import BatteryParams
from app.engine.solar import compute_solar_generation_kw
from app.engine.validation import validate_strategy_output


def _default_battery(capacity=16.0, init_soc=80.0):
    return BatteryParams.from_config(
        capacity_kwh=capacity,
        max_charge_power_kw=4.0,
        max_discharge_power_kw=4.0,
        initial_soc_percent=init_soc,
        minimum_soc_percent=15.0,
        maximum_soc_percent=100.0,
        charge_efficiency=0.95,
        discharge_efficiency=0.95,
    )


def test_baseline_sunny_surplus_charges_battery_before_curtailment():
    solar = compute_solar_generation_kw(15.0, "sunny", 0.82)
    load = list(COMMUNITY_CENTRE_LOAD_KW)
    crit = [0.4 * x for x in load]
    noncrit = [x - c for x, c in zip(load, crit)]
    batt = _default_battery(capacity=16.0, init_soc=20.0)

    hourly = run_baseline_dispatch(
        solar_kw=solar,
        load_kw=load,
        critical_load_kw=crit,
        noncritical_load_kw=noncrit,
        outage_hours=set(),
        battery=batt,
        grid_import_limit_kw=10.0,
        export_allowed=False,
        export_power_limit_kw=0.0,
    )
    total_charge = sum(r["battery_charge_kw"] for r in hourly)
    assert total_charge > 0.0
    val = validate_strategy_output(hourly, batt, 10.0, set())
    assert val["all_passed"]


def test_baseline_outage_prevents_grid_import_and_prioritizes_critical():
    solar = [0.0] * 24
    load = [10.0] * 24
    crit = [4.0] * 24
    noncrit = [6.0] * 24
    batt = _default_battery(capacity=0.0, init_soc=0.0)
    outage = {18, 19, 20, 21}

    hourly = run_baseline_dispatch(
        solar_kw=solar,
        load_kw=load,
        critical_load_kw=crit,
        noncritical_load_kw=noncrit,
        outage_hours=outage,
        battery=batt,
        grid_import_limit_kw=10.0,
        export_allowed=False,
        export_power_limit_kw=0.0,
    )
    for h in outage:
        assert hourly[h]["grid_import_kw"] == 0.0
        assert hourly[h]["unserved_noncritical_kw"] == pytest.approx(6.0, abs=1e-6)
        assert hourly[h]["unserved_critical_kw"] == pytest.approx(4.0, abs=1e-6)


def test_baseline_deterministic_reproducibility():
    solar = compute_solar_generation_kw(8.0, "cloudy", 0.82)
    load = list(COMMUNITY_CENTRE_LOAD_KW)
    crit = [0.4 * x for x in load]
    noncrit = [x - c for x, c in zip(load, crit)]
    batt = _default_battery()

    run1 = run_baseline_dispatch(solar, load, crit, noncrit, {18, 19}, batt, 10.0, False, 0.0)
    run2 = run_baseline_dispatch(solar, load, crit, noncrit, {18, 19}, batt, 10.0, False, 0.0)
    assert run1 == run2
