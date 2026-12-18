---
title: "ResiliGrid — Antigravity Master Build Prompt"
subtitle: "Complete product, engineering, implementation, testing, and submission specification"
author: "STEM for Tomorrow 2026"
date: "18 December 2026"
lang: en
geometry: margin=0.72in
fontsize: 10pt
colorlinks: true
linkcolor: blue
urlcolor: blue
toc: true
toc-depth: 3
header-includes:
  - '\usepackage{fancyhdr}'
  - '\usepackage{titlesec}'
  - '\usepackage{enumitem}'
  - '\usepackage{longtable}'
  - '\usepackage{booktabs}'
  - '\usepackage{listings}'
  - '\usepackage{xcolor}'
  - '\usepackage{microtype}'
  - '\setmainfont{DejaVu Sans}'
  - '\setmonofont{DejaVu Sans Mono}'
  - '\pagestyle{fancy}'
  - '\fancyhf{}'
  - '\lhead{ResiliGrid -- Antigravity Master Prompt}'
  - '\rhead{STEM for Tomorrow 2026}'
  - '\cfoot{\thepage}'
  - '\setlength{\headheight}{14pt}'
  - '\definecolor{codebg}{HTML}{F3F6FA}'
  - '\lstset{basicstyle=\ttfamily\small,breaklines=true,frame=single,backgroundcolor=\color{codebg},rulecolor=\color{black!15},columns=fullflexible,showstringspaces=false}'
---

# MASTER PROMPT — COPY EVERYTHING BELOW INTO ANTIGRAVITY

> **Operating instruction:** Treat this document as the authoritative product and build specification. Build the actual application in the currently opened workspace. Do not respond with only a plan, mockup, or tutorial. Inspect the workspace, make sensible decisions, create the files, run the application, test it, fix errors, and leave the project in a working state. Do not wait for approval between routine implementation steps. If something is ambiguous, use the defaults in this document and record the decision in the README.

---

## 1. Your role and mission

You are acting as a senior full-stack engineer, energy-systems modeling engineer, optimization engineer, product designer, QA engineer, and technical writer working as one coordinated team.

Build **ResiliGrid**, an interactive **Microgrid Digital Twin and Resilience Optimizer** for the **STEM for Tomorrow 2026** international student hackathon.

**Product tagline:** *Design a smarter energy system before the next power outage.*

The application must help a user understand how a small facility's solar generation, electricity demand, battery storage, and grid availability interact over a 24-hour period. It must compare a transparent rule-based baseline with a constrained mathematical optimization strategy, especially when a planned grid outage threatens critical electricity demand.

The project must visibly demonstrate STEM knowledge: electrical-energy modeling, conservation of energy, battery state-of-charge dynamics, constrained optimization, numerical validation, and engineering trade-offs. It must be more than a static dashboard or an AI chatbot.

### Primary product goal

A judge should be able to open the deployed app, change system parameters, choose a weather and facility profile, schedule an outage, run the simulation, and see credible, reproducible results for:

- hourly solar generation and facility demand;
- battery charge/discharge and state of charge;
- grid imports and periods when the grid is unavailable;
- unmet critical and non-critical demand;
- total illustrative energy cost;
- baseline-versus-optimized operating schedules;
- energy-balance and battery-constraint validation.

### Definition of done

The project is done only when all of the following are true:

1. The frontend and Python backend run locally using documented commands.
2. The interface is responsive and usable on desktop and mobile.
3. Every visible control has a real effect on the next simulation.
4. All displayed simulation numbers come from the backend calculation engine. No fabricated KPI values, fake chart data, or hard-coded success claims.
5. The conventional baseline and optimizer use the same inputs and assumptions.
6. The solver returns feasible results or a clear, actionable error; it must never quietly invent fallback results.
7. Energy balance, SOC bounds, power limits, and outage constraints are checked programmatically.
8. Automated tests cover the physics model, optimization model, and API validation.
9. README, mathematical-model documentation, assumptions, limitations, acknowledgements, and setup instructions are included.
10. A production build completes and deployment instructions are ready.

Do not promise that the project will win. Optimize quality against the published judging rubric: innovation, technical implementation, real-world impact, functionality, and presentation.

---

## 2. Competition and integrity constraints

This is a student STEM hackathon project. Follow these rules throughout development:

- Make meaningful original development during the official hackathon period.
- Do not copy another submission or misrepresent existing work as newly built.
- Use open-source packages and AI-assisted tools only in accordance with their licenses and the competition rules.
- Record external libraries, APIs, datasets, code snippets, generated assets, and AI assistance in an acknowledgements section.
- Do not invent field measurements, customer deployments, measured savings, real outage data, or validated engineering performance.
- The initial scenario data must be labeled **synthetic / illustrative demo data**. Do not describe it as live weather, measured facility consumption, or a real installation.
- Do not integrate hardware, control an actual inverter, or claim the prototype is safe for real-world electrical installation.
- Clearly state that ResiliGrid is an educational planning and decision-support prototype, not a certified engineering design tool. Real projects require site-specific measurements, utility rules, protection studies, qualified engineers, and local regulatory checks.
- Preserve project ownership and include package licenses / notices where required.

**Deadline handling:** The event description supplied by the participant gives a deadline of December 18, 2026 at 11:59 PM PST (approximately December 19, 2026 at 1:29 PM India Standard Time). The event page may display a one-minute schedule discrepancy. Verify the actual deadline on the participant's Devpost submission page. Target a complete submission by **12:00 PM IST on December 19**, or earlier. Do not spend the final minutes adding optional features.

---

## 3. Product positioning and users

### Target users

- students learning renewable energy and energy storage;
- educators demonstrating microgrid concepts;
- community-facility planners exploring resilience scenarios;
- hackathon judges evaluating engineering depth and execution.

### The problem statement

Small facilities such as schools, community centres, and essential-services buildings may consider rooftop solar and battery storage to reduce grid dependence and maintain critical services during outages. Planning is not just a solar-generation calculation. Solar availability changes over the day and with weather; load changes by hour; battery capacity and power are limited; and an outage may happen when the battery is depleted.

### The solution

ResiliGrid is a browser-based microgrid digital twin. It lets a user configure a hypothetical facility and its energy assets, simulate a 24-hour period, introduce a grid outage, and compare:

- a deterministic, explainable self-consumption-first baseline; and
- an optimization model that considers tariffs, battery limits, outage hours, and priority for critical loads.

### Value proposition

ResiliGrid makes energy trade-offs visible before a real-world decision is made. It helps answer: *What happens to critical loads during an outage, and how might a different battery dispatch schedule change the result?*

---

## 4. Scope: build this first, not everything

### P0 — required MVP

1. Single-page responsive engineering dashboard.
2. Editable system configuration form.
3. Three synthetic weather profiles: sunny, cloudy, and monsoon-like low-solar.
4. Three facility profiles: school, community centre, and essential-services facility.
5. Editable outage-hour selection for 24 hourly slots.
6. 24-hour solar, load, battery, and grid simulation.
7. Rule-based baseline dispatch.
8. Constrained optimization using SciPy.
9. Baseline-versus-optimized comparison.
10. Hourly charts and energy metrics.
11. Validation panel for energy balance and battery constraints.
12. FastAPI backend with request validation and clear errors.
13. Automated tests and technical README.

### P1 — add only after P0 works

- critical-load fraction input;
- editable hourly load and solar profile overrides;
- battery-capacity sensitivity analysis (e.g. 8, 12, 16, 20, 24 kWh);
- downloadable CSV for hourly results;
- scenario comparison for sunny / cloudy / monsoon-like conditions;
- short, deterministic recommendations generated from computed results;
- a compact engineering-methodology panel explaining equations and constraints.

### Explicitly out of scope for the hackathon MVP

- user login, accounts, roles, or password reset;
- a production database;
- payment, billing, subscriptions, or organization management;
- live IoT or inverter control;
- native Android / iOS applications;
- live weather integration;
- generative AI chat or LLM-driven calculations;
- machine-learning forecasting without a suitable dataset and validation;
- complex geospatial or utility-network modeling.

Do not add an out-of-scope feature unless all P0 items pass tests and the deployed application works.

---

## 5. Required user journey

Implement this end-to-end journey:

1. User opens ResiliGrid and understands the product from the dashboard heading and short explanation.
2. User selects a facility profile (default: Community Centre).
3. User selects a weather profile (default: Cloudy).
4. User configures solar capacity, battery capacity, battery power, initial SOC, minimum SOC, efficiencies, and critical-load fraction.
5. User selects outage hours on a 24-hour timeline (default demo: hours 18, 19, 20, and 21).
6. User presses **Run simulation**.
7. Frontend sends validated configuration to the backend.
8. Backend calculates baseline and optimized dispatch from the exact same scenario data.
9. UI displays both strategies, charts, summary metrics, assumptions, and validation results.
10. User changes battery capacity or outage hours and reruns to see the results change.
11. User can reset to the default demo scenario and export hourly results to CSV if P1 export is implemented.

Show loading, empty, validation-error, solver-error, API-unavailable, and successful-result states. Never show stale results as if they belong to changed inputs. When inputs change after a run, mark results as **Out of date — run simulation again** or rerun deliberately.

---

## 6. Technical stack and architecture

Use this stack unless a required package is unavailable. Do not add unnecessary infrastructure.

### Frontend

- React
- TypeScript with strict type checking
- Vite
- Tailwind CSS
- shadcn/ui components where useful
- Recharts for charts
- Lucide React icons
- React Hook Form and Zod for form validation

### Backend

- Python 3.11 or newer
- FastAPI
- Pydantic v2
- NumPy
- SciPy (`scipy.optimize.linprog` for the initial linear program)
- Pytest
- Uvicorn for local serving

### Persistence and hosting

- No database required for the MVP.
- Use browser `localStorage` only to remember the last user configuration, if time permits.
- Frontend deployment target: Vercel.
- Backend deployment target: Render or another simple Python ASGI host.
- Keep deployment configuration and environment variables documented.

### Architecture

```text
React + TypeScript + Tailwind + Recharts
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
    Physics            SciPy LP
          \             /
       Metrics + validation
                 |
       JSON simulation response
```

The browser must not independently reimplement the energy model. The backend is the source of truth for all numerical results. Frontend code may format and visualize returned values, but not calculate a competing version of the simulation.

### Suggested repository structure

```text
resiligrid/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── schemas.py
│   │   ├── api/
│   │   │   └── routes.py
│   │   ├── data/
│   │   │   └── scenarios.py
│   │   └── engine/
│   │       ├── solar.py
│   │       ├── battery.py
│   │       ├── baseline.py
│   │       ├── optimizer.py
│   │       ├── simulation.py
│   │       ├── metrics.py
│   │       └── validation.py
│   ├── tests/
│   │   ├── test_solar.py
│   │   ├── test_battery.py
│   │   ├── test_baseline.py
│   │   ├── test_optimizer.py
│   │   ├── test_validation.py
│   │   └── test_api.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   ├── dashboard/
│   │   │   ├── configuration/
│   │   │   ├── charts/
│   │   │   ├── results/
│   │   │   └── engineering/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── services/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── .env.example
├── docs/
│   ├── engineering-model.md
│   ├── assumptions-and-limitations.md
│   └── demo-script.md
├── README.md
├── LICENSE
└── .gitignore
```

If the workspace already contains a project, inspect it before changing anything. Reuse valid existing setup, but do not overwrite unrelated files blindly. Keep the final structure coherent.

---

## 7. Mathematical and engineering model

This section is authoritative. Implement these definitions consistently in code, tests, charts, and documentation.

### 7.1 Time convention and units

- The MVP has 24 intervals, indexed `t = 0 ... 23`.
- Each interval represents one hour: `dt = 1.0 hour`.
- Use local display labels `00:00`, `01:00`, ... `23:00`.
- Power values are in kW.
- Energy values are in kWh.
- Battery capacity and stored energy are in kWh.
- Tariffs are illustrative Indian rupees per kWh (INR/kWh), shown as `₹/kWh`.
- Costs are illustrative INR, not a real electricity bill or a verified local tariff.
- Use floating-point calculations internally and a consistent tolerance for numerical validation.

For a one-hour interval, a constant average power of 1 kW corresponds to 1 kWh of energy. Keep the `dt` multiplier in formulas and code so the model remains dimensionally correct if timestep duration changes later.

### 7.2 System configuration defaults

Use these as the default demo configuration, while allowing editing:

| Parameter | Default | Validation |
|---|---:|---|
| Solar rated capacity | 8 kWp | 0 to 1000 kWp |
| Battery capacity | 16 kWh | 0 to 10000 kWh |
| Max charge power | 4 kW | 0 to 1000 kW |
| Max discharge power | 4 kW | 0 to 1000 kW |
| Initial SOC | 80% | 0 to 100% |
| Minimum SOC reserve | 15% | 0 to 100% and <= initial SOC |
| Maximum SOC | 100% | > minimum SOC and <= 100% |
| Charge efficiency | 0.95 | > 0 and <= 1 |
| Discharge efficiency | 0.95 | > 0 and <= 1 |
| Solar performance ratio | 0.82 | > 0 and <= 1 |
| Critical load fraction | 0.40 | 0 to 1 |
| Grid import power limit | 10 kW | >= 0 |
| Export allowed | false | boolean |
| Export power limit | 0 kW | >= 0 |

For zero-capacity batteries, force charge and discharge power to zero and handle the scenario without division by zero.

### 7.3 Solar generation

For each time interval:

$$
P_{solar,t} = P_{rated} \times G_t \times PR
$$

Where:

- `P_solar,t` is average solar output in kW;
- `P_rated` is installed solar capacity in kWp;
- `G_t` is a normalized hourly solar availability / irradiance factor between 0 and 1;
- `PR` is the solar performance ratio, accounting for simplified system losses.

Hourly solar energy is:

$$
E_{solar,t} = P_{solar,t} \times dt
$$

Solar generation must be zero at night. Weather presets change the normalized availability profile, not the installed solar capacity.

### 7.4 Synthetic weather profiles

Use deterministic, clearly labeled synthetic profiles. The base sunny-day normalized hourly availability vector is:

```python
SUNNY_IRRADIANCE = [
    0.00, 0.00, 0.00, 0.00, 0.00, 0.03,
    0.12, 0.30, 0.52, 0.70, 0.82, 0.90,
    0.94, 0.88, 0.72, 0.50, 0.25, 0.08,
    0.00, 0.00, 0.00, 0.00, 0.00, 0.00
]
```

Create the other deterministic profiles by scaling the base profile:

- `sunny`: factor 1.00;
- `cloudy`: factor 0.55;
- `monsoon`: factor 0.25.

Clamp each value to `[0, 1]`. These multipliers are illustrative scenario assumptions, not a meteorological forecast or validated irradiance data. Label the presets accordingly in the UI and README.

### 7.5 Synthetic facility load profiles

Use deterministic, non-zero hourly average load arrays in kW. Use the following initial community-centre profile:

```python
COMMUNITY_CENTRE_LOAD_KW = [
    1.0, 0.9, 0.9, 0.9, 0.9, 1.0,
    1.4, 2.0, 2.4, 2.7, 2.8, 2.6,
    2.3, 2.2, 2.4, 2.8, 3.2, 3.8,
    4.2, 3.8, 3.0, 2.0, 1.5, 1.2
]
```

Use these separate 24-element arrays for the other facility presets. They are plausible illustrative shapes, not claims about measured sites. Use the same deterministic arrays on every run so a judge can reproduce the demo.

```python
SCHOOL_LOAD_KW = [
    0.55, 0.50, 0.50, 0.50, 0.55, 0.80,
    1.40, 2.20, 3.00, 3.40, 3.60, 3.40,
    3.20, 3.00, 3.10, 3.00, 2.70, 2.00,
    1.20, 0.80, 0.70, 0.60, 0.55, 0.55
]

ESSENTIAL_SERVICES_LOAD_KW = [
    2.40, 2.30, 2.30, 2.30, 2.40, 2.50,
    2.80, 3.20, 3.50, 3.60, 3.70, 3.60,
    3.50, 3.50, 3.60, 3.80, 4.00, 4.20,
    4.30, 4.00, 3.70, 3.30, 2.90, 2.60
]
```

All three facility profiles and all weather profiles must have exactly 24 values, be nonnegative, and be labeled synthetic / illustrative in the API response and UI.

Split each facility load into:

$$
P_{critical,t} = P_{load,t} \times f_{critical}
$$

$$
P_{noncritical,t} = P_{load,t} - P_{critical,t}
$$

where `f_critical` is configurable between 0 and 1. Do not treat all facility loads as critical.

### 7.6 Illustrative tariff profile

Use a simple default time-of-use tariff profile, documented as synthetic demo assumptions:

- 00:00-05:59: ₹6/kWh;
- 06:00-16:59: ₹7/kWh;
- 17:00-21:59: ₹10/kWh;
- 22:00-23:59: ₹6/kWh.

Allow a future tariff override, but P0 only needs this deterministic profile. Do not claim these are the user's actual utility rates.

### 7.7 Battery state of charge

Represent battery stored energy at the start of each interval as `E_t` in kWh. Let `C_t` be AC-side charging power in kW and `D_t` AC-side discharging power in kW.

$$
E_{t+1} = E_t + \eta_c C_t dt - \frac{D_t dt}{\eta_d}
$$

Where `eta_c` is charge efficiency and `eta_d` is discharge efficiency.

Initial energy:

$$
E_0 = Capacity \times SOC_{initial}
$$

SOC limits:

$$
Capacity \times SOC_{min} \le E_t \le Capacity \times SOC_{max}
$$

Power limits:

$$
0 \le C_t \le P_{charge,max}
$$

$$
0 \le D_t \le P_{discharge,max}
$$

Do not let charging exceed available solar plus permitted grid energy. Do not let discharging deliver more than the load / export needs. SOC reported in the chart is `100 * E_t / Capacity`; handle zero capacity explicitly.

### 7.8 Grid outage representation

Represent outage hours as a list of integer interval indices in `[0, 23]`. For every outage interval:

$$
GridImport_t = 0
$$

The UI must clearly label interval indices and their corresponding clock times. The default demonstration outage is `[18, 19, 20, 21]`, meaning four hourly intervals from 18:00 through the end of the 21:00 interval. Do not describe this as an actual outage event.

### 7.9 Energy balance

For every interval, enforce the AC-side power balance:

$$
P_{solar,t} + P_{grid,t} + D_t + U_{critical,t} + U_{noncritical,t}
= P_{load,t} + C_t + P_{export,t} + P_{curtail,t}
$$

Where:

- `P_grid` is grid import;
- `P_export` is energy exported to the grid;
- `P_curtail` is available PV deliberately not used;
- `U_critical` is unmet critical load;
- `U_noncritical` is unmet non-critical load.

Unserved terms appear on the supply side of this equation as the amount of demand not actually served. Also expose served demand or calculate it as `load - unserved`.

Default `export_allowed = false`, so export is fixed to zero. If export is disabled and surplus solar cannot charge the battery or serve load, it must be curtailed. Curtailment is not the same as unserved load.

All displayed energy totals must use `power * dt` and the same interval convention.

---

## 8. Baseline dispatch algorithm

Implement a deterministic, explainable baseline in `engine/baseline.py`. Name it **Self-consumption-first baseline**. It is not an optimizer.

For each hour, follow this order:

1. Split total load into critical and non-critical demand using the configured critical fraction.
2. Use available solar to serve critical load first, then non-critical load.
3. If solar remains, charge the battery subject to charge power and SOC headroom limits.
4. If solar still remains, export only if export is enabled and capacity allows it; otherwise curtail.
5. If demand remains, discharge the battery subject to discharge power and energy above the minimum SOC reserve. Allocate battery-supported supply to critical demand first, then non-critical demand.
6. If demand remains and the grid is available, import from grid up to the configured grid power limit; serve critical demand first, then non-critical demand.
7. If demand remains during an outage or after the grid limit is reached, record unserved non-critical load first, then unserved critical load. Do not create energy to fill the gap.
8. Update SOC using the battery equation and record all hourly flows.

This baseline deliberately prioritizes immediate solar self-consumption and uses the battery to cover deficits before grid import. It may therefore use stored energy earlier in the day than a strategy that anticipates a planned outage. This gives the optimizer a meaningful planning problem while keeping the baseline transparent.

Make the hour-by-hour dispatch trace visible in the returned JSON so the frontend can plot and explain it.

---

## 9. Optimization engine

Implement a constrained linear optimization model using `scipy.optimize.linprog` with method `highs`. Put the formulation in `engine/optimizer.py` and document every variable, objective term, and constraint in `docs/engineering-model.md`.

### 9.1 Decision variables per hour

Use non-negative variables for:

- `grid_import_t` (kW);
- `charge_t` (kW);
- `discharge_t` (kW);
- `export_t` (kW, fixed to zero when disabled);
- `curtail_t` (kW);
- `unserved_critical_t` (kW);
- `unserved_noncritical_t` (kW);
- battery stored energy `E_t` (kWh) for interval boundaries `t = 0 ... 24`.

Use bounds to enforce:

- `0 <= grid_import_t <= grid_import_limit_kw` when grid is available;
- `grid_import_t = 0` during outage intervals;
- `0 <= charge_t <= max_charge_power_kw`;
- `0 <= discharge_t <= max_discharge_power_kw`;
- `0 <= unserved_critical_t <= critical_load_t`;
- `0 <= unserved_noncritical_t <= noncritical_load_t`;
- `0 <= curtail_t <= solar_generation_t`;
- `0 <= export_t <= export_power_limit_kw` when export is enabled, otherwise `export_t = 0`;
- SOC lower and upper bounds for every boundary state `E_0 ... E_24`;
- initial stored energy `E_0` equals configured initial SOC times capacity.

Do not rely only on post-solve checks for these bounds: encode them in the LP variable bounds wherever possible.

### 9.2 State transition constraints

For each interval:

$$
E_{t+1} - E_t - \eta_c C_t dt + \frac{D_t dt}{\eta_d} = 0
$$

### 9.3 Power-balance constraints

For each interval:

$$
P_{solar,t}+Grid_t+Discharge_t+U_{critical,t}+U_{noncritical,t}
- Charge_t-Export_t-Curtail_t=P_{load,t}
$$

This is the linear equality form of the energy balance described earlier.

### 9.4 Objective function

Minimize the total illustrative operating cost and shortage penalty:

$$
\begin{aligned}
\min \quad \sum_t dt \Big[&
Tariff_t Grid_t
+ c_{deg}(Charge_t+Discharge_t)\\
&+ VOLL_{critical} U_{critical,t}
+ VOLL_{noncritical} U_{noncritical,t}\\
&- ExportTariff_t Export_t
\Big]
\end{aligned}
$$

Use documented illustrative default weights:

- battery throughput / degradation proxy `c_deg = ₹0.15/kWh`;
- non-critical unmet-demand penalty `VOLL_noncritical = ₹100/kWh`;
- critical unmet-demand penalty `VOLL_critical = ₹1000/kWh`.

These shortage penalties are optimization weights, not actual compensation, real financial loss, or measured value-of-lost-load. Their purpose is to make the optimizer prioritize critical loads over non-critical loads under constrained conditions. Clearly label them in technical documentation.

All tariffs and penalties must be nonnegative in the MVP. Keep export disabled by default. Use a tiny positive throughput penalty if needed to discourage unnecessary cycling.

### 9.5 Simultaneous charge and discharge

The initial LP is designed for a standard nonnegative tariff, no export by default, and positive battery throughput penalty. Under these assumptions, simultaneous charging and discharging should not be useful in an optimal solution. Nevertheless:

- inspect the returned solution;
- report any hour with both charge and discharge above numerical tolerance;
- do not hide the condition;
- if it occurs, investigate objective coefficients and constraints and correct the formulation;
- do not silently label the solution physically valid.

A mixed-integer model with mutually exclusive charge/discharge mode can be considered only if necessary and time permits. Do not make the MVP depend on an unnecessarily complex solver.

### 9.6 Solver result handling

- Check solver success and status.
- Check all decision variables are finite.
- Check every equality residual within tolerance.
- Check SOC and power constraints.
- Check imports are zero during outages.
- Check unserved energy never exceeds the corresponding demand.
- Return a structured error with a clear message if the solver fails.
- Never fall back to fake values or silently show baseline values as optimized values.

### 9.7 Fair comparison

Both strategies must use exactly the same:

- solar generation profile;
- facility load profile;
- critical-load fraction;
- tariff profile;
- initial battery SOC;
- capacity and power limits;
- efficiencies;
- reserve SOC;
- grid import limit;
- outage hours.

The optimizer may use knowledge of the scheduled outage because it is a planning/scheduling model. Explain that it is given the outage schedule in advance; do not imply it predicts unexpected outages.

---

## 10. Metrics and interpretation

Calculate metrics from hourly model output. Do not write separate approximate formulas in the frontend.

Required metrics per strategy:

1. Total solar generation (kWh).
2. Total facility consumption / demand (kWh).
3. Total grid import (kWh).
4. Total grid export (kWh; zero by default).
5. Total battery charge input (kWh).
6. Total battery discharge output (kWh).
7. Final battery SOC (%).
8. Total unserved critical energy (kWh).
9. Total unserved non-critical energy (kWh).
10. Critical-load service ratio (%).
11. Total unserved energy (kWh).
12. Illustrative grid energy cost (₹).
13. Renewable self-consumption ratio or share, with a clearly defined denominator.
14. Energy-balance maximum absolute error.

Define critical-load service ratio as:

$$
100 \times \left(1 - \frac{\sum_t U_{critical,t}dt}{\sum_t P_{critical,t}dt}\right)
$$

If total critical demand is zero, return `null` or a clearly labeled not-applicable state rather than dividing by zero.

Define unserved energy as:

$$
\sum_t (U_{critical,t}+U_{noncritical,t})dt
$$

Define renewable self-consumption share as the fraction of generated solar energy that is neither exported nor curtailed:

$$
100 \times \frac{E_{solar,total}-E_{export,total}-E_{curtailed,total}}{E_{solar,total}}
$$

Return `null` / not applicable if total solar generation is zero. Since export is disabled in the MVP, the numerator is solar generation minus curtailed solar energy. Explain this as a simplified energy-flow metric, not a full lifecycle or financial measure.

Define illustrative grid energy cost as imports times tariff minus exports times export tariff. If export remains disabled, export revenue is zero. Do not include a fabricated capital expenditure, payback period, ROI, or lifecycle cost in P0.

For all comparison percentages, handle zero denominators and label the baseline used. Do not call a metric a percentage “improvement” when the reference value is zero.

Add deterministic plain-language observations from computed metrics, for example:

- “The optimized schedule preserved more battery energy before the scheduled outage.”
- “Critical demand was not fully served during the selected outage.”
- “This configuration has insufficient stored energy for the selected critical load and outage duration.”

Only show an observation when the calculation supports it. Do not generate unsupported recommendations.

---

## 11. Backend API contract

Build a small, documented REST API.

### `GET /api/health`

Return a health status and application version. This endpoint must not imply that the optimizer is working unless the required package is loaded.

### `GET /api/scenarios`

Return available weather profiles, facility profiles, tariff assumptions, and default system configuration. Include metadata that labels all preset datasets as synthetic / illustrative.

### `POST /api/simulate`

Request body (the exact property names may be adjusted to idiomatic snake_case, but frontend and backend types must match exactly):

```json
{
  "solar_capacity_kw": 8,
  "battery_capacity_kwh": 16,
  "max_charge_power_kw": 4,
  "max_discharge_power_kw": 4,
  "initial_soc_percent": 80,
  "minimum_soc_percent": 15,
  "maximum_soc_percent": 100,
  "charge_efficiency": 0.95,
  "discharge_efficiency": 0.95,
  "solar_performance_ratio": 0.82,
  "critical_load_fraction": 0.40,
  "grid_import_limit_kw": 10,
  "weather_profile": "cloudy",
  "facility_type": "community_centre",
  "outage_hours": [18, 19, 20, 21],
  "export_allowed": false
}
```

Optional hourly profile overrides can be added for P1, but each array must have exactly 24 finite values and must pass range validation. Keep deterministic server-side preset arrays for the MVP.

### Response structure

Return:

```json
{
  "status": "success",
  "metadata": {
    "time_step_hours": 1,
    "hours": [0, 1, 2],
    "weather_profile": "cloudy",
    "facility_type": "community_centre",
    "data_label": "synthetic_illustrative"
  },
  "inputs": {},
  "assumptions": {},
  "hourly_inputs": {
    "solar_generation_kw": [],
    "load_kw": [],
    "critical_load_kw": [],
    "noncritical_load_kw": [],
    "grid_tariff_inr_per_kwh": [],
    "grid_available": []
  },
  "baseline": {
    "metrics": {},
    "hourly": []
  },
  "optimized": {
    "metrics": {},
    "hourly": []
  },
  "validation": {
    "baseline": {},
    "optimized": {},
    "all_passed": true
  }
}
```

Each hourly result item should include at least:

```json
{
  "hour": 18,
  "solar_kw": 0,
  "load_kw": 0,
  "critical_load_kw": 0,
  "noncritical_load_kw": 0,
  "grid_import_kw": 0,
  "battery_charge_kw": 0,
  "battery_discharge_kw": 0,
  "battery_energy_start_kwh": 0,
  "battery_energy_end_kwh": 0,
  "soc_start_percent": 0,
  "soc_end_percent": 0,
  "grid_export_kw": 0,
  "curtailment_kw": 0,
  "unserved_critical_kw": 0,
  "unserved_noncritical_kw": 0,
  "energy_balance_error_kw": 0,
  "is_grid_outage": true
}
```

Use actual calculated values, not these example zeroes. Pydantic schemas should validate both request and response objects where practical.

### API and application quality

- Enable CORS only for the frontend development origin locally and the deployed frontend origin in production.
- Use environment variables for the allowed frontend origin and API base URL.
- Return useful 4xx messages for invalid input.
- Return a clear 5xx response for unexpected internal errors without leaking stack traces to users.
- Add API docs through FastAPI's OpenAPI / Swagger UI.
- Keep the response reasonably small and deterministic.

---

## 12. Frontend experience and visual direction

The visual target is a credible energy-management engineering console: clean, precise, calm, and data-first. It should look like a professional product, not a generic hackathon template.

### Visual design system

- Overall: light theme, warm off-white / very light cool-grey page background, white cards.
- Primary text: deep navy / charcoal.
- Primary accent: teal or deep green for energy / successful operation.
- Solar generation: restrained amber.
- Battery: teal / emerald.
- Grid: blue.
- Outage / unserved load / warnings: red or orange, used sparingly.
- Borders: subtle cool-grey.
- Use consistent spacing, 8px-based rhythm, restrained shadows, and medium corner radii.
- Typography: highly readable modern sans serif. Use a strong heading hierarchy and tabular numerals for metrics.
- Use icons only when they aid scanning; do not fill the UI with decorative icons.
- Avoid gradient-heavy backgrounds, giant empty hero sections, glassmorphism overload, fake 3D devices, and gratuitous animations.

### Responsive behavior

- Desktop: left navigation or compact top navigation, main content grid, configuration panel, wide charts.
- Tablet: two-column cards where possible; stack charts as needed.
- Mobile: single-column flow, inputs before results, horizontally scrollable chart only when necessary, large accessible controls.
- No horizontal page overflow.

### Required main screen layout

1. **Header / top bar**
   - ResiliGrid mark and product name.
   - Subtitle: “Microgrid Digital Twin & Resilience Optimizer”.
   - Status chip: Ready / Simulating / Results available / Error.
   - Button: Reset demo.

2. **Intro strip**
   - One concise sentence explaining the simulation.
   - Persistent label: “Synthetic educational scenario — not live facility data”.

3. **Scenario configuration**
   - Facility dropdown.
   - Weather dropdown.
   - Solar capacity input with kWp unit.
   - Battery capacity input with kWh unit.
   - Max charge and discharge power inputs in kW.
   - Initial SOC and minimum reserve controls.
   - Critical load fraction control.
   - Outage timeline for 24 intervals, with selected intervals highlighted.
   - Run simulation button.
   - Validation hints next to invalid inputs.

4. **KPI strip**
   - Critical-load service ratio.
   - Grid import.
   - Illustrative energy cost.
   - Unserved energy.
   - Each KPI must identify which strategy is shown, or clearly display baseline and optimized values together.

5. **Energy overview chart**
   - Line / area chart with solar generation and load over 24 hours.
   - Use a clear legend and units.

6. **Battery SOC chart**
   - Baseline and optimized SOC lines.
   - Show minimum SOC reserve reference line.
   - Make outage periods visually identifiable.

7. **Strategy comparison**
   - Two clearly labeled columns / tabs: Self-consumption-first baseline and Optimized schedule.
   - Compare cost, grid import, critical-load service, unserved energy, final SOC, and battery throughput.
   - Use correct directional labels; a lower cost is better only when reliability constraints are also considered.

8. **Hourly dispatch table**
   - Hour, solar, load, grid import, battery charge, battery discharge, SOC, unserved critical, unserved non-critical.
   - Make this table useful but not visually overwhelming.

9. **Engineering validation panel**
   - Energy balance: PASS / FAIL and maximum residual.
   - Battery SOC limits: PASS / FAIL.
   - Charge/discharge limits: PASS / FAIL.
   - Grid outage imports: PASS / FAIL.
   - Optimization solver status.
   - Expandable explanation of equations / assumptions.

10. **Footer / about**
    - Project purpose and synthetic-data disclaimer.
    - Link to GitHub repository when known.
    - Version / hackathon label if useful.

### Interaction details

- “Run simulation” must disable while request is in progress and show a clear loading indicator.
- After success, scroll or focus to the results area without disorienting the user.
- If user changes any relevant input after a run, mark displayed results stale.
- Reset demo restores all default inputs and clears stale / error states.
- Display errors close to the relevant control and a concise global error summary for API / solver errors.
- Do not use fake skeleton data that looks like actual results. Skeletons may be neutral placeholders only.
- Charts need tooltip values with units, readable axes, and clear legends.
- Do not imply a KPI is real-world measured performance.

---

## 13. Recommended component breakdown

Implement reusable components rather than one enormous file.

- `AppShell`: page structure, navigation, responsive layout.
- `TopBar`: name, status, reset action.
- `ScenarioForm`: facility and weather selectors.
- `SystemParameterForm`: capacities, efficiencies, SOC, critical fraction.
- `OutageTimeline`: interactive 24-hour outage selector.
- `RunSimulationButton`: loading / disabled states.
- `KpiCard`: title, value, unit, strategy context, tooltip.
- `GenerationLoadChart`: solar and demand.
- `BatterySocChart`: both strategy SOC traces plus reserve line.
- `StrategyComparison`: metrics side by side.
- `DispatchTable`: hourly operations.
- `ValidationPanel`: model checks and solver status.
- `AssumptionsPanel`: synthetic data and model notes.
- `ErrorState`: API / solver errors.

Keep chart data and frontend response types in their own modules. Use a single API client service with typed request and response interfaces.

---

## 14. Testing and quality assurance

Testing is a core judging advantage. Implement automated tests before polishing optional UI.

### Physics and numerical tests

1. Solar output is zero when irradiance is zero.
2. Solar output scales linearly with installed capacity and irradiance for the simplified model.
3. Sunny profile generates more daily solar energy than cloudy; cloudy more than monsoon.
4. SOC never exceeds max SOC.
5. SOC never goes below minimum SOC.
6. Charge and discharge power remain within limits.
7. A zero-capacity battery produces no charge/discharge and no division-by-zero error.
8. Battery energy transition matches the SOC equation within tolerance.
9. Every hourly energy-balance residual is within tolerance.
10. Grid imports are zero in every outage interval.
11. Unserved critical / non-critical load is nonnegative and does not exceed its demand.
12. Critical service ratio handles zero critical demand safely.

### Baseline tests

- sunny solar surplus charges battery before curtailment;
- deficit uses battery within SOC reserve;
- outage prevents grid import;
- unmet non-critical load is recorded before unmet critical load when supply is insufficient;
- repeated identical input returns identical results.

### Optimizer tests

- solver returns a successful feasible result for the default scenario;
- all constraints pass independently after solving;
- grid imports are zero during outage intervals;
- critical unmet-demand penalty is higher than non-critical penalty;
- a feasible case with available grid and critical demand should avoid unnecessary unserved demand;
- repeated identical input returns numerically stable results;
- if solver failure is simulated, API returns a clear error rather than fake metrics.

### API / frontend tests

- health endpoint returns success;
- invalid capacities, SOC values, efficiencies, profile names, and outage indices are rejected;
- a valid simulation request returns both baseline and optimized objects;
- loading and error UI states work;
- charts render with a full 24-point series after a successful response;
- changing an input marks the old results as stale.

Use a tolerance such as `1e-6` for internal equality residuals where appropriate, but choose tolerances based on numerical scale and document them. Do not use exact float equality for solver outputs.

### Manual test checklist

- fresh clone / clean setup;
- local backend startup;
- local frontend startup;
- default scenario simulation;
- sunny / cloudy / monsoon scenarios;
- each facility profile;
- no outage;
- short outage;
- long outage;
- empty / zero solar;
- no battery;
- zero critical load;
- battery at reserve;
- mobile layout;
- production frontend-to-backend request;
- deployed API health check.

---

## 15. Error handling, security, and reliability

- Validate all user inputs on both frontend and backend.
- Treat backend validation as authoritative.
- Avoid arbitrary code execution, unsafe deserialization, and dynamic evaluation.
- Do not store secrets in source code.
- Provide `.env.example` files without real credentials.
- Configure CORS narrowly.
- Add reasonable request size limits if profile overrides are introduced.
- Use clear API timeouts and actionable frontend errors.
- Keep calculations deterministic; do not use random values in the demo.
- If synthetic profiles are randomized for an optional experiment, use a fixed seed and display it.
- Never suppress a failed validation check simply to make the dashboard appear green.

---

## 16. Documentation and GitHub deliverables

Write a professional `README.md` with:

1. Project name and tagline.
2. One-paragraph overview.
3. Problem statement.
4. Proposed solution and user journey.
5. Screenshots (capture actual application screens).
6. Live demo URL (add after deployment; never fabricate).
7. Tech stack and what each technology does.
8. Architecture diagram.
9. Scientific / mathematical model summary.
10. Optimization method and constraints.
11. Synthetic data and tariff assumptions.
12. Local setup instructions.
13. Environment variables.
14. Test instructions and actual test command.
15. Limitations and future work.
16. Acknowledgements, AI assistance disclosure, and third-party licenses.

Create `docs/engineering-model.md` with equations, variable definitions, units, baseline logic, LP variables, objective, constraints, numerical tolerances, and validation approach.

Create `docs/assumptions-and-limitations.md` with the synthetic nature of the data, simplified model boundaries, no hardware control, no real tariff claim, no field validation, and need for qualified engineering review before real deployment.

Create `docs/demo-script.md` with a 3-to-4-minute demonstration flow.

Keep the repository clean. Add `.gitignore` for Python virtual environments, caches, frontend build output, local environment files, and editor files. Add a license only if the owner intends to make the project open source; do not assume a license without making the choice explicit.

---

## 17. Deployment requirements

### Local development

Document exact commands. Suggested flow:

```bash
# Backend
cd backend
python -m venv .venv
# Activate the environment for the current shell
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

```bash
# Frontend, in another terminal
cd frontend
npm install
npm run dev
```

Use a frontend environment variable such as `VITE_API_BASE_URL=http://localhost:8000` and document it in `.env.example`.

### Production

- Build frontend with `npm run build` and resolve TypeScript / lint / build errors.
- Deploy frontend to Vercel.
- Deploy FastAPI backend to Render or another ASGI-compatible provider.
- Set production `CORS_ORIGINS` and frontend API base URL.
- Verify `/api/health` and perform a real production `/api/simulate` request.
- Verify browser console and server logs for errors.
- Keep exact live URLs in README and Devpost only after confirmed.
- If deployment fails near deadline, provide a reliable local run path and a truthful explanation; never claim a broken URL works.

---

## 18. Hackathon demonstration and Devpost story

The live demo should tell one coherent engineering story. Use the same inputs for both strategies.

### Suggested 3:30 demo sequence

- **0:00-0:25 — Problem:** A community facility uses solar and battery storage. What happens when grid power fails after sunset?
- **0:25-0:55 — Product:** Introduce ResiliGrid and the synthetic-data disclaimer.
- **0:55-1:30 — Configure:** Choose cloudy weather, community-centre demand, system capacity, and an evening outage.
- **1:30-2:10 — Simulate:** Show solar, load, SOC, grid imports, and outage period.
- **2:10-2:50 — Compare:** Switch between the self-consumption-first baseline and optimized schedule. Explain why the optimizer may preserve or recharge the battery before a known outage.
- **2:50-3:30 — Validate:** Show energy-balance residuals, SOC constraints, outage-import check, and the critical-load service ratio. Close with the intended impact and limitations.

Record a real run of the deployed application. Do not edit the video to imply calculations or functionality that do not exist.

### Devpost fields to prepare

- **Title:** ResiliGrid
- **Tagline:** Microgrid Digital Twin & Resilience Optimizer
- **Problem:** Small facilities need to understand whether solar and battery storage can support essential loads during grid outages.
- **Solution:** An interactive 24-hour digital twin that compares a rule-based energy-management baseline with a constrained optimization strategy.
- **Technology:** React, TypeScript, Vite, Tailwind CSS, FastAPI, Python, NumPy, SciPy, Recharts, and Pytest (list only what is actually used).
- **Demonstration:** Public live URL, 2-5 minute video, and screenshots.
- **Source code:** Public or accessible GitHub repository.
- **Acknowledgements:** Open-source packages, data assumptions, assets, and AI-assisted development tools actually used.

Do not claim actual deployment at a school, community centre, or utility. Describe the potential impact rather than an unverified realized impact.

---

## 19. Work sequence and time management

Prioritize work in this exact order. The working application is the priority, not a perfect folder structure or elaborate documentation before the core engine exists.

### Phase 1 — Inspect and establish

- Inspect existing workspace and repository state.
- Identify installed runtimes and package managers.
- Create or adapt frontend and backend projects.
- Add a brief `IMPLEMENTATION_PLAN.md` with chosen defaults.
- Confirm local frontend and backend start.

### Phase 2 — Correct engineering engine

- Create deterministic scenario data.
- Implement solar generation.
- Implement battery state transition.
- Implement baseline dispatch.
- Implement optimizer and objective / constraints.
- Implement metrics and validation.
- Write and run numerical tests.

### Phase 3 — API and frontend

- Implement schemas and endpoints.
- Create responsive dashboard shell.
- Create configuration form and outage timeline.
- Connect API.
- Add charts, comparison, hourly table, and validation panel.
- Verify that inputs change returned results.

### Phase 4 — Finish and deploy

- Run full test suite.
- Fix all critical errors.
- Run frontend production build.
- Deploy and verify if credentials / deployment access are available.
- Add screenshots, README, docs, acknowledgements, and demo script.
- Freeze features.

### Time-saving decision rules

- If a feature takes too long, remove it rather than shipping a broken version.
- If optimizer implementation is blocked, keep the app honest: expose the baseline and mark optimization as unavailable, but continue to solve the issue. Do not present baseline output as optimizer output.
- If charts take too long, prioritize two accurate charts: generation versus load and battery SOC baseline versus optimized.
- If hosting is blocked, finish local reproducibility and provide deployment instructions.
- Spend the final hour verifying submission assets, links, video, repository access, and Devpost completeness.

---

## 20. Final acceptance checklist

Before declaring the build complete, check each item and report the actual result.

### Product

- [ ] Product name, purpose, and synthetic-data note are visible.
- [ ] Default demo scenario loads without manual setup.
- [ ] Configuration fields are editable and validated.
- [ ] Outage hours can be changed.
- [ ] Run simulation invokes the backend.
- [ ] Baseline and optimized results are separate and comparable.
- [ ] Charts and tables use actual returned results.
- [ ] Reset demo works.
- [ ] Mobile layout is usable.

### Engineering

- [ ] Units are consistent.
- [ ] Solar is zero at night.
- [ ] Battery SOC respects limits.
- [ ] Charge and discharge power respect limits.
- [ ] Grid import is zero during outages.
- [ ] Unserved demand is represented correctly.
- [ ] Energy balance passes within documented tolerance.
- [ ] Optimizer status and constraints are validated.
- [ ] No simultaneous charge/discharge issue is hidden.
- [ ] Same inputs produce reproducible outputs.

### Delivery

- [ ] Backend tests pass.
- [ ] Frontend production build passes.
- [ ] README has actual commands and environment variables.
- [ ] Engineering model and assumptions are documented.
- [ ] Acknowledgements are accurate.
- [ ] Screenshots come from the real application.
- [ ] Demo video shows a real run.
- [ ] GitHub repository is accessible to judges.
- [ ] Deployed URL is verified, or limitation is stated honestly.
- [ ] Devpost form is complete and submitted before the verified cutoff.

---

## 21. How you should work and communicate

Use this execution protocol:

1. First inspect the workspace and summarize what already exists in no more than 8 concise bullets.
2. State a short implementation sequence and then start coding immediately.
3. Create or update files directly. Do not return only code snippets for the user to assemble.
4. Work in small, testable increments. Run tests after implementing the engineering engine and again after integration.
5. If a command fails, inspect the error, fix the cause, and retry. Do not hide failed commands.
6. Do not ask the user to choose minor technical details. Apply this specification's defaults.
7. Ask a question only if a missing secret, external account permission, or irreversible action truly blocks progress. Do not request credentials in chat; explain how the user can add them securely as environment variables.
8. Keep a short `BUILD_STATUS.md` with completed work, current blocker, test results, run commands, and remaining tasks.
9. Do not claim a deployment, test, feature, or submission is complete unless it has actually been verified.
10. Finish by reporting: what was built, the actual file structure, how to run it, tests and build results, live URLs if verified, remaining limitations, and the precise next action for the participant.

**Start now. Inspect the workspace, then implement ResiliGrid according to this specification.**

---

# END OF MASTER PROMPT

## Quick use note

Paste the full “MASTER PROMPT” section into Antigravity with the ResiliGrid workspace open. If Antigravity has a planning mode, let it inspect the workspace and produce the short implementation sequence, but direct it to continue into implementation rather than stopping after planning. Keep this Markdown file as the copyable source of truth; use the PDF as the readable reference copy.
