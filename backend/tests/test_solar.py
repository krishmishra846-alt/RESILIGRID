"""Unit tests for the solar generation model."""

import pytest

from app.data.scenarios import SUNNY_IRRADIANCE
from app.engine.solar import compute_solar_generation_kw


def test_solar_zero_at_night():
    gen = compute_solar_generation_kw(8.0, "sunny", 0.82)
    assert len(gen) == 24
    for h in [0, 1, 2, 3, 4, 18, 19, 20, 21, 22, 23]:
        assert gen[h] == 0.0


def test_solar_scales_linearly_with_capacity():
    gen_4 = compute_solar_generation_kw(4.0, "sunny", 0.82)
    gen_8 = compute_solar_generation_kw(8.0, "sunny", 0.82)
    for a, b in zip(gen_4, gen_8):
        assert b == pytest.approx(2.0 * a, abs=1e-9)


def test_weather_profile_ordering():
    sunny = sum(compute_solar_generation_kw(8.0, "sunny", 0.82))
    cloudy = sum(compute_solar_generation_kw(8.0, "cloudy", 0.82))
    monsoon = sum(compute_solar_generation_kw(8.0, "monsoon", 0.82))
    assert sunny > cloudy > monsoon > 0.0


def test_solar_matches_formula():
    gen = compute_solar_generation_kw(10.0, "sunny", 0.85)
    assert gen[12] == pytest.approx(10.0 * SUNNY_IRRADIANCE[12] * 0.85, abs=1e-9)
