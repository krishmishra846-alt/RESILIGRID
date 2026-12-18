# ResiliGrid — Implementation Plan

## Chosen Defaults & Decisions
- **Workspace:** Greenfield repository (`ResiliGrid_Antigravity_Master_Prompt.md` and `.pdf` only).
- **Backend:** Python 3.11.6, FastAPI, Pydantic v2, NumPy, SciPy (`linprog` with `highs`), Uvicorn, Pytest.
- **Frontend:** React + TypeScript (strict) + Vite + Tailwind CSS + Recharts + Lucide React + React Hook Form + Zod.
- **Time Convention:** 24 intervals (`t = 0..23`), `dt = 1.0` hour.
- **Default Scenario:** Community Centre, Cloudy weather, 8 kWp solar, 16 kWh battery (4 kW charge/discharge, 80% initial SOC, 15% min SOC, 100% max SOC, 0.95 charge/discharge eff, 0.82 PR), 40% critical load fraction, 10 kW grid limit, outage `[18, 19, 20, 21]`, export disabled.
- **Numerical Tolerance:** `1e-6` for LP equality residuals, SOC bounds, power limits, and energy balance checks.

## Implementation Sequence
1. **Phase 1 — Establish:** Create `.gitignore`, `IMPLEMENTATION_PLAN.md`, `BUILD_STATUS.md`, backend virtual environment, and frontend Vite/React/TS/Tailwind scaffold.
2. **Phase 2 — Engineering Engine:** Implement `scenarios.py`, `solar.py`, `battery.py`, `baseline.py`, `optimizer.py`, `metrics.py`, `validation.py`, `simulation.py`, and comprehensive Pytest unit tests.
3. **Phase 3 — API & Frontend:** Implement FastAPI schemas and routes (`/api/health`, `/api/scenarios`, `/api/simulate`), API tests, and the responsive React dashboard (configuration, outage timeline, KPIs, charts, comparison, dispatch table, validation panel, assumptions).
4. **Phase 4 — Verify & Document:** Run full backend test suite, run frontend TypeScript check + production build, verify live local end-to-end simulation, and write `README.md` and `docs/`.
