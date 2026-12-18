"""API integration tests for ResiliGrid FastAPI endpoints."""

from fastapi.testclient import TestClient

from app.api import routes as api_routes
from app.data.scenarios import DEFAULT_SYSTEM_CONFIG
from app.engine.optimizer import OptimizationError
from app.main import app

client = TestClient(app)


def test_health_endpoint():
    resp = client.get("/api/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"
    assert body["optimizer_available"] is True


def test_scenarios_endpoint():
    resp = client.get("/api/scenarios")
    assert resp.status_code == 200
    body = resp.json()
    assert body["data_label"] == "synthetic_illustrative"
    assert len(body["weather_profiles"]) == 3
    assert len(body["facility_profiles"]) == 3
    assert len(body["default_tariff_inr_per_kwh"]) == 24


def test_simulate_default_success():
    resp = client.post("/api/simulate", json=DEFAULT_SYSTEM_CONFIG)
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "success"
    assert len(body["baseline"]["hourly"]) == 24
    assert len(body["optimized"]["hourly"]) == 24
    assert body["validation"]["all_passed"] is True


def test_simulate_rejects_invalid_inputs():
    bad_soc = dict(DEFAULT_SYSTEM_CONFIG, minimum_soc_percent=90.0, initial_soc_percent=50.0)
    assert client.post("/api/simulate", json=bad_soc).status_code == 422

    bad_outage = dict(DEFAULT_SYSTEM_CONFIG, outage_hours=[24])
    assert client.post("/api/simulate", json=bad_outage).status_code == 422

    bad_profile = dict(DEFAULT_SYSTEM_CONFIG, weather_profile="blizzard")
    assert client.post("/api/simulate", json=bad_profile).status_code == 422

    bad_eff = dict(DEFAULT_SYSTEM_CONFIG, charge_efficiency=0.0)
    assert client.post("/api/simulate", json=bad_eff).status_code == 422


def test_simulate_returns_structured_error_on_solver_failure(monkeypatch):
    def fake_fail(_config):
        raise OptimizationError("Simulated HiGHS solver failure")

    monkeypatch.setattr(api_routes, "run_simulation", fake_fail)
    resp = client.post("/api/simulate", json=DEFAULT_SYSTEM_CONFIG)
    assert resp.status_code == 422
    body = resp.json()
    assert body["detail"]["error"] == "optimization_failed"
    assert "Simulated HiGHS solver failure" in body["detail"]["message"]
