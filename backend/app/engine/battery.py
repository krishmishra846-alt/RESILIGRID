"""Battery state-of-charge physics helpers."""

from dataclasses import dataclass

from app.config import DT_HOURS


@dataclass(frozen=True)
class BatteryParams:
    """Effective battery parameters, handling zero-capacity batteries safely."""

    capacity_kwh: float
    max_charge_power_kw: float
    max_discharge_power_kw: float
    initial_energy_kwh: float
    min_energy_kwh: float
    max_energy_kwh: float
    charge_efficiency: float
    discharge_efficiency: float

    @classmethod
    def from_config(
        cls,
        capacity_kwh: float,
        max_charge_power_kw: float,
        max_discharge_power_kw: float,
        initial_soc_percent: float,
        minimum_soc_percent: float,
        maximum_soc_percent: float,
        charge_efficiency: float,
        discharge_efficiency: float,
    ) -> "BatteryParams":
        """Build BatteryParams, forcing power limits to 0 when capacity is 0."""
        if capacity_kwh <= 0.0:
            return cls(
                capacity_kwh=0.0,
                max_charge_power_kw=0.0,
                max_discharge_power_kw=0.0,
                initial_energy_kwh=0.0,
                min_energy_kwh=0.0,
                max_energy_kwh=0.0,
                charge_efficiency=charge_efficiency,
                discharge_efficiency=discharge_efficiency,
            )

        return cls(
            capacity_kwh=capacity_kwh,
            max_charge_power_kw=max_charge_power_kw,
            max_discharge_power_kw=max_discharge_power_kw,
            initial_energy_kwh=capacity_kwh * (initial_soc_percent / 100.0),
            min_energy_kwh=capacity_kwh * (minimum_soc_percent / 100.0),
            max_energy_kwh=capacity_kwh * (maximum_soc_percent / 100.0),
            charge_efficiency=charge_efficiency,
            discharge_efficiency=discharge_efficiency,
        )


def next_battery_energy_kwh(
    energy_kwh: float,
    charge_kw: float,
    discharge_kw: float,
    charge_efficiency: float,
    discharge_efficiency: float,
    dt_hours: float = DT_HOURS,
) -> float:
    """Compute E_{t+1} = E_t + eta_c * C_t * dt - (D_t * dt) / eta_d."""
    return (
        energy_kwh
        + charge_efficiency * charge_kw * dt_hours
        - (discharge_kw * dt_hours) / discharge_efficiency
    )


def energy_to_soc_percent(energy_kwh: float, capacity_kwh: float) -> float:
    """Convert stored energy (kWh) to SOC (%). Returns 0.0 for zero-capacity battery."""
    if capacity_kwh <= 0.0:
        return 0.0
    return 100.0 * energy_kwh / capacity_kwh
