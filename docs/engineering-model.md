# ResiliGrid — Engineering & Mathematical Model

## 1. Time Convention and Units
- **Horizon:** 24 discrete hourly intervals indexed `t = 0 ... 23` (`00:00` to `23:00`).
- **Time step:** `dt = 1.0 hour`.
- **Power:** kilowatts (`kW`).
- **Energy & Battery Capacity:** kilowatt-hours (`kWh`).
- **Tariffs & Cost Weights:** illustrative Indian Rupees per kWh (`INR/kWh`, displayed as `₹/kWh`).
- **Numerical Tolerance:** `1e-6` for equality residuals, SOC bounds, power limits, and outage import checks.

## 2. Solar Generation Model
For each interval `t`:
$$P_{\text{solar},t} = P_{\text{rated}} \times G_t \times PR$$
$$E_{\text{solar},t} = P_{\text{solar},t} \times dt$$
Where `P_rated` is installed solar capacity (kWp), `G_t in [0, 1]` is the normalized synthetic irradiance factor for the selected weather preset (`sunny = 1.00x`, `cloudy = 0.55x`, `monsoon = 0.25x`), and `PR` is the solar performance ratio (default `0.82`). Solar output is zero at night (`t in {0..4, 18..23}`).

## 3. Load Decomposition
Total facility load `P_load,t` is split into critical and non-critical components:
$$P_{\text{critical},t} = P_{\text{load},t} \times f_{\text{critical}}$$
$$P_{\text{noncritical},t} = P_{\text{load},t} - P_{\text{critical},t}$$

## 4. Battery State-of-Charge (SOC) Dynamics
Let `E_t` (kWh) be stored energy at the start of interval `t`, `C_t` (kW) be AC-side charge power, and `D_t` (kW) be AC-side discharge power:
$$E_{t+1} = E_t + \eta_c C_t dt - \frac{D_t dt}{\eta_d}$$
$$E_0 = \text{Capacity} \times \text{SOC}_{\text{initial}}$$
$$\text{Capacity} \times \text{SOC}_{\min} \le E_t \le \text{Capacity} \times \text{SOC}_{\max}$$
$$0 \le C_t \le P_{\text{charge,max}}, \quad 0 \le D_t \le P_{\text{discharge,max}}$$
Zero-capacity batteries force `P_charge,max = P_discharge,max = 0` and report `SOC = 0%` without division by zero.

## 5. AC Power Balance & Outages
For every interval `t`:
$$P_{\text{solar},t} + P_{\text{grid},t} + D_t + U_{\text{critical},t} + U_{\text{noncritical},t} = P_{\text{load},t} + C_t + P_{\text{export},t} + P_{\text{curtail},t}$$
During scheduled outage intervals `t in OutageHours`, `P_grid,t = 0`. By default, `export_allowed = false`, so `P_export,t = 0`.

## 6. Self-Consumption-First Baseline (`engine/baseline.py`)
A deterministic rule-based heuristic:
1. Serve critical load, then non-critical load using available solar.
2. Charge battery from remaining solar up to charge power and SOC headroom limits.
3. Export (if enabled) or curtail any remaining solar.
4. Discharge battery (within power and `SOC_min` reserve) to serve remaining critical, then non-critical load.
5. Import from grid (if not in outage, up to `grid_import_limit_kw`) to serve remaining critical, then non-critical load.
6. Record any remaining deficit as unserved non-critical load first, then unserved critical load.

## 7. Constrained Linear Programming Optimizer (`engine/optimizer.py`)
Solved via `scipy.optimize.linprog(..., method="highs")` over 193 continuous non-negative variables (`grid_import_t`, `charge_t`, `discharge_t`, `export_t`, `curtail_t`, `unserved_critical_t`, `unserved_noncritical_t` for `t=0..23`, and `E_t` for `t=0..24`):

$$\min \sum_{t=0}^{23} dt \left[ \text{Tariff}_t P_{\text{grid},t} + c_{\text{deg}}(C_t + D_t) + \text{VOLL}_{\text{crit}} U_{\text{critical},t} + \text{VOLL}_{\text{noncrit}} U_{\text{noncritical},t} - \text{ExportTariff}_t P_{\text{export},t} \right]$$

Default illustrative weights: `c_deg = ₹0.15/kWh`, `VOLL_noncrit = ₹100/kWh`, `VOLL_crit = ₹1000/kWh`. Equality constraints enforce the 24 battery state transitions and 24 power balance equations; variable bounds enforce grid limits, outage zero-import, power limits, SOC bounds, and unserved-demand caps.

## 8. Post-Solve Independent Validation (`engine/validation.py`)
Every run independently checks:
- Energy balance residual `<= 1e-6` kW.
- Battery transition error `<= 1e-6` kWh.
- SOC bounds, power limits, and unserved-load bounds within tolerance.
- Zero grid import during outage intervals.
- Absence of simultaneous charging and discharging above `1e-6` kW.
