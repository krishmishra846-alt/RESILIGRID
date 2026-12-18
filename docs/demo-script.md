# ResiliGrid — 3:30 Hackathon Demo Script

- **0:00–0:25 — Problem:** Small community facilities often install solar and batteries, but an evening grid outage after sunset can still leave critical loads unserved if the battery was already drained earlier in the day.
- **0:25–0:55 — Product & Integrity:** Introduce ResiliGrid (*"Design a smarter energy system before the next power outage"*) and point out the persistent synthetic-data disclaimer: all profiles are deterministic educational scenarios.
- **0:55–1:30 — Configure:** Show the default Community Centre + Cloudy weather + 8 kWp solar + 16 kWh battery + 18:00–21:00 outage timeline. Adjust a parameter (e.g. switch weather or outage hours) to show the "Out of date — run simulation again" state, then run the simulation.
- **1:30–2:10 — Simulate:** Walk through the KPI strip, the Solar vs Load chart (with shaded outage hours), and the Battery SOC chart comparing Baseline vs Optimized against the 15% minimum reserve line.
- **2:10–2:50 — Compare:** Explain why the self-consumption-first baseline drains the battery early, whereas the SciPy HiGHS LP optimizer preserves/charges battery energy ahead of the known evening outage to protect critical demand.
- **2:50–3:30 — Validate & Close:** Open the Engineering Validation panel to show PASS badges for energy balance residuals (`~1e-15 kW`), SOC bounds, power limits, outage zero-import, and CSV export. Close with educational impact and limitations.
