# ResiliGrid — Assumptions and Limitations

## Synthetic Data Disclaimer
- All weather irradiance factors (`sunny`, `cloudy`, `monsoon`), facility demand profiles (`community_centre`, `school`, `essential_services`), and time-of-use electricity tariffs (`₹6–10/kWh`) are **synthetic / illustrative demo assumptions**.
- They do not represent live weather forecasts, measured building meter data, or verified utility tariffs.

## Modeling Simplifications
- **Hourly resolution (`dt = 1.0 h`):** Sub-hourly cloud transients, inverter ramp rates, and motor inrush currents are not modeled.
- **Constant efficiencies:** Charge/discharge efficiencies (`0.95`) and solar performance ratio (`0.82`) are treated as constant rather than temperature- or C-rate-dependent.
- **Perfect outage foresight in LP:** The optimization model is given the scheduled outage hours in advance as a deterministic planning/scheduling problem. It does not predict unexpected faults or stochastic outages.
- **Illustrative penalty weights:** `c_deg = ₹0.15/kWh`, `VOLL_noncritical = ₹100/kWh`, and `VOLL_critical = ₹1000/kWh` are optimization priority weights, not actual financial loss estimates.
- **No CapEx / ROI:** Capital expenditure, payback period, and lifecycle replacement costs are intentionally excluded.

## Safety & Engineering Boundary
- ResiliGrid is an **educational planning and decision-support prototype**, not a certified electrical engineering design tool.
- It does not interface with physical hardware or control real inverters.
- Any real-world microgrid installation requires site-specific load audits, protection and short-circuit studies, utility interconnection approval, and sign-off by qualified electrical engineers.
