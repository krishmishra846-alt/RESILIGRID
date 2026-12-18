# ResiliGrid

**Microgrid Digital Twin & Resilience Optimizer**  
*See your energy. Predict failures. Build resilience.*

ResiliGrid is an interactive **3D Microgrid Digital Twin & Resilience Optimizer** built for **STEM for Tomorrow 2026**. It models how rooftop solar generation, facility electricity demand, battery storage, and scheduled grid outages interact over a 24-hour period, comparing a transparent **self-consumption-first baseline** against a **constrained linear programming (LP) optimizer** (`scipy.optimize.linprog` with HiGHS).

> **Disclaimer:** ResiliGrid is an educational planning and decision-support prototype using **synthetic / illustrative demo data**. It does not use live weather, measured facility consumption, or verified utility tariffs, and it is not a certified electrical engineering design tool.

---

## Live Demonstration

- **Frontend (Vercel):** https://resiligrid.vercel.app
- **Backend API (Vercel FastAPI):** https://resiligrid-api.vercel.app
- **API Health Check:** https://resiligrid-api.vercel.app/api/health
- **API Docs (Swagger):** https://resiligrid-api.vercel.app/docs

---

## Problem Statement

Small facilities such as schools, community centres, and essential-services buildings need to know whether solar + battery storage can sustain critical loads during power outages. Because solar output, facility demand, and electricity tariffs vary by hour—and battery capacity and charge/discharge power are bounded—naive self-consumption can deplete stored energy before an evening outage arrives. ResiliGrid makes these engineering trade-offs visible and verifiable.

## Our Solution

ResiliGrid pairs an **interactive 3D microgrid command center** with a **FastAPI + SciPy HiGHS simulation engine**:
1. **3D Microgrid Twin:** Visualizes solar generation, battery SOC, facility critical/non-critical demand, and grid online/offline state hour by hour.
2. **Self-Consumption Baseline:** Serves demand immediately with solar, charges the battery from surplus, and discharges whenever solar is insufficient.
3. **Resilience-Oriented LP Optimizer:** Solves a 24-hour constrained linear program that preserves or charges battery storage ahead of known outages and prioritizes critical loads over non-critical loads.

---

## Technology Stack

- **Frontend:** React 19, TypeScript (strict), Vite, Tailwind CSS, Recharts, Three.js (`@react-three/fiber`, `@react-three/drei`), React Hook Form, Zod, Lucide React
- **Backend:** Python 3.11, FastAPI, Pydantic v2, NumPy, SciPy (`linprog` HiGHS solver), Uvicorn, Pytest

---

## Architecture

```text
React + TypeScript + Three.js + Recharts
                 |
          HTTP / JSON API
                 |
          FastAPI application
                 |
       Pydantic request validation
                 |
       Simulation orchestration
          /             \
 Solar + Battery       Optimizer
    Physics            SciPy LP (HiGHS)
          \             /
       Metrics + validation
                 |
       JSON simulation response
```

The Python backend is the single source of truth for all numerical calculations.

---

## Mathematical Foundation

- **Solar generation:** `P_solar,t = P_rated * G_t * PR` (zero at night; weather presets scale synthetic irradiance `G_t`).
- **Battery SOC dynamics:** `E_{t+1} = E_t + eta_c * C_t * dt - (D_t * dt) / eta_d`, bounded by `[SOC_min, SOC_max] * Capacity`.
- **AC Power balance:** `P_solar,t + P_grid,t + D_t + U_crit,t + U_noncrit,t = P_load,t + C_t + P_export,t + P_curtail,t`.
- **Illustrative TOU Tariff:** `₹6/kWh` (00:00–05:59, 22:00–23:59), `₹7/kWh` (06:00–16:59), `₹10/kWh` (17:00–21:59).
- **Optimizer weights:** `c_deg = ₹0.15/kWh`, `VOLL_noncritical = ₹100/kWh`, `VOLL_critical = ₹1000/kWh`.

Detailed equations and boundaries are documented in [docs/engineering-model.md](docs/engineering-model.md) and [docs/assumptions-and-limitations.md](docs/assumptions-and-limitations.md).

---

## Local Setup & Run Instructions

### 1. Backend (FastAPI)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
API docs: `http://localhost:8000/docs` | Health check: `http://localhost:8000/api/health`

### 2. Frontend (React + Vite)
```powershell
cd frontend
npm ci
npm run dev
```
Open `http://localhost:5173`.

### Environment Variables
- `backend/.env.example`: `APP_NAME`, `APP_VERSION`, `CORS_ORIGINS`
- `frontend/.env.example`: `VITE_API_BASE_URL`

---

## Testing

### Backend Tests (Pytest)
```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```
All 21 tests pass, covering solar physics, battery SOC transitions, zero-capacity edge cases, baseline dispatch, SciPy HiGHS LP optimization, constraint validation, and FastAPI endpoints.

### Frontend Production Build
```powershell
cd frontend
npm run build
```
Runs `tsc -b && vite build` and outputs to `frontend/dist/`.

---

## Assumptions & Limitations
- Uses synthetic illustrative hourly profiles; no live weather, measured site loads, or hardware inverter control.
- The LP optimizer receives scheduled outage hours in advance as a planning model.
- Not a certified electrical engineering design tool.

## Acknowledgements
Built with FastAPI, Pydantic, NumPy, SciPy (HiGHS), Uvicorn, Pytest, React, TypeScript, Vite, Tailwind CSS, Recharts, Three.js, React Three Fiber, Drei, React Hook Form, Zod, and Lucide React. AI-assisted development was used to scaffold and accelerate implementation under human engineering review.
