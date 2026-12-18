# ResiliGrid — Official 5-Minute Hackathon Demo Script & Storyboard

**Product:** ResiliGrid — Microgrid Digital Twin & Resilience Optimizer  
**Tagline:** *See your energy. Predict failures. Build resilience.*  
**Target Duration:** ~4:52 (292 seconds) | **Resolution:** 1920×1080 @ 30 FPS

---

## Scene 1 — Strong Opening (00:00 – 00:20)
- **Visual:** Light opening title card (`RESILIGRID — Microgrid Digital Twin & Resilience Optimizer`) transitioning into the live 3D microgrid scene.
- **On-Screen Label:** `RESILIGRID · STEM FOR TOMORROW 2026`
- **Voiceover:**
  > Electricity powers our schools, community centres, and essential services. But what happens when the electricity grid suddenly fails? Can solar panels and battery storage keep these facilities running? We built ResiliGrid to explore and solve this challenge through engineering and simulation.

## Scene 2 — Explain the Problem (00:20 – 00:50)
- **Visual:** Live 3D microgrid scene on the dashboard, orbiting gently around the solar array, community building, battery container, and utility grid tower.
- **On-Screen Labels:** `SOLAR GENERATION`, `BATTERY STORAGE`, `GRID OUTAGE`
- **Voiceover:**
  > Solar energy is not constant. Solar generation changes throughout the day and with weather conditions. Electricity demand also changes throughout the day. And when a grid outage happens, a building may lose access to electricity even when it has solar panels and a battery. Planning the right combination of solar generation and storage is therefore an important engineering problem.

## Scene 3 — Introduce ResiliGrid (00:50 – 01:25)
- **Visual:** Full ResiliGrid dashboard view, scrubbing the 24-hour 3D twin inspection slider from midday (`12:00`, showing solar amber flow and battery charging) to evening (`18:00`, showing `GRID OFFLINE` and battery discharging).
- **On-Screen Label:** `24-HOUR SIMULATION`
- **Voiceover:**
  > ResiliGrid is an interactive microgrid digital twin. It allows users to design and test a small energy system before considering a real-world installation. The platform brings together solar generation, battery storage, electricity demand, and grid availability in one simulation. Instead of just showing static statistics, it models how these components interact over a complete twenty-four-hour period.

## Scene 4 — Configure the Energy System (01:25 – 02:05)
- **Visual:** Click **Configure System** to open the right-side drawer. Highlight Facility (`Community Centre`), Weather (`Cloudy`), Solar (`8 kWp`, `0.82` PR), Battery (`16 kWh`, `4 kW` charge/discharge, `80%` initial SOC, `15%` minimum reserve), Critical load fraction (`0.4`), and the 24-hour outage timeline (`18:00–21:00`).
- **On-Screen Label:** `CRITICAL LOAD & OUTAGE SCHEDULE`
- **Voiceover:**
  > Users can configure the facility, weather conditions, solar capacity, and battery specifications. We can also define how much electricity is considered critical, meaning electricity needed for essential services. For this experiment, we use a synthetic community centre, an eight-kilowatt-peak solar system, and a sixteen-kilowatt-hour battery. We also introduce a four-hour evening grid outage from eighteen hundred to twenty-one hundred hours. These settings allow us to examine how the system performs under challenging conditions.

## Scene 5 — Run the Simulation (02:05 – 02:45)
- **Visual:** Click **Apply & Run Simulation**, showing the loading state, backend response from FastAPI, updated 3D scene during the evening outage (`GRID OFFLINE`), and battery state of charge.
- **On-Screen Label:** `FASTAPI + SCIPY HIGHS BACKEND`
- **Voiceover:**
  > Once the configuration is ready, ResiliGrid runs its simulation through a Python FastAPI backend. The system calculates solar generation and facility demand for every hour. It also tracks battery charging, discharging, and state of charge. During scheduled grid outages, grid imports are strictly restricted to zero. The simulation then evaluates two different energy management strategies using the exact same inputs.

## Scene 6 — Show the Results (02:45 – 03:35)
- **Visual:** Focus on the four KPI cards: Critical Power Served (`100.0%` Optimized vs `75.0%` Baseline), Grid Electricity (`18.04 kWh` vs `4.93 kWh`), Estimated Cost (`₹125.08` vs `₹38.49`), and Unserved Energy (`0.20 kWh` vs `13.00 kWh`).
- **On-Screen Label:** `REAL BACKEND SIMULATION RESULTS`
- **Voiceover:**
  > Here are the actual results returned by our simulation. We compare four important measurements. First, critical-load service tells us how much essential electricity demand is successfully supplied. Second, grid import shows how much electricity the facility takes from the grid. Third, we calculate an illustrative electricity cost using our synthetic time-of-use tariff. Finally, unserved energy shows how much demand could not be supplied. In this scenario, the optimized strategy maintains one hundred percent critical-load service, while the baseline serves seventy-five percent and leaves five point two kilowatt-hours of critical demand unmet.

## Scene 7 — Explain the Optimization and Its Trade-off (03:35 – 04:15)
- **Visual:** Scroll to Strategy Comparison; click between **Self-Consumption Baseline** and **Resilience-Oriented Optimization**; highlight the trade-off explanation and Battery Health chart (`99.2%` vs `15.0%` SOC at `18:00`).
- **On-Screen Labels:** `SELF-CONSUMPTION BASELINE`, `LINEAR OPTIMIZATION`
- **Voiceover:**
  > The first strategy is a self-consumption-first baseline. It uses available solar power and manages the battery using a conventional rule-based approach. The second strategy uses constrained linear optimization with the SciPy HiGHS solver. It chooses a battery schedule by considering grid electricity costs, battery limits, outages, and unmet demand. An important result is that better resilience does not always mean lower electricity costs. In our example, the optimized strategy preserves ninety-nine point two percent battery state of charge before the outage, compared to fifteen percent in the baseline. It imports more grid electricity and costs more, but protects essential demand. This demonstrates the real trade-off between operating cost and reliability.

## Scene 8 — Scientific Visualization (04:15 – 04:40)
- **Visual:** Switch across the three chart tabs (**Energy profile**, **Battery health**, **Grid and outage**), then expand **Explore Hourly Dispatch** and show the **Export CSV** button.
- **On-Screen Label:** `HOURLY ANALYTICS & CSV EXPORT`
- **Voiceover:**
  > ResiliGrid also provides detailed hourly visualizations. We can examine solar generation, total demand, critical demand, battery state of charge, and grid imports across all twenty-four hours. The hourly dispatch table gives us the exact power values used in the simulation and can be exported as a CSV report.

## Scene 9 — Engineering Validation and Closing (04:40 – 05:00)
- **Visual:** Expand **Engineering & Physics** showing PASS indicators for energy conservation (`~10^-16 kW` residual), SOC bounds, power limits, zero outage import, no simultaneous charge/discharge, and HiGHS solver status; finish with closing title card.
- **On-Screen Label:** `ENGINEERING VALIDATION`
- **Voiceover:**
  > Most importantly, we validate the engineering model. Both strategies are checked for energy conservation, battery limits, grid outage constraints, and valid power flows. ResiliGrid is an educational prototype using synthetic scenarios, not a certified electrical design tool. Our goal is to make energy system planning easier to understand through interactive engineering simulation. This is ResiliGrid. Thank you.
