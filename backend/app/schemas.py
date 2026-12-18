"""Pydantic v2 request and response schemas for ResiliGrid API."""

import math
from typing import Literal

from pydantic import BaseModel, Field, field_validator, model_validator

from app.data.scenarios import FacilityTypeId, WeatherProfileId


class SimulationRequest(BaseModel):
    """Validated simulation configuration request."""

    solar_capacity_kw: float = Field(default=8.0, ge=0.0, le=1000.0)
    battery_capacity_kwh: float = Field(default=16.0, ge=0.0, le=10000.0)
    max_charge_power_kw: float = Field(default=4.0, ge=0.0, le=1000.0)
    max_discharge_power_kw: float = Field(default=4.0, ge=0.0, le=1000.0)
    initial_soc_percent: float = Field(default=80.0, ge=0.0, le=100.0)
    minimum_soc_percent: float = Field(default=15.0, ge=0.0, le=100.0)
    maximum_soc_percent: float = Field(default=100.0, gt=0.0, le=100.0)
    charge_efficiency: float = Field(default=0.95, gt=0.0, le=1.0)
    discharge_efficiency: float = Field(default=0.95, gt=0.0, le=1.0)
    solar_performance_ratio: float = Field(default=0.82, gt=0.0, le=1.0)
    critical_load_fraction: float = Field(default=0.40, ge=0.0, le=1.0)
    grid_import_limit_kw: float = Field(default=10.0, ge=0.0, le=10000.0)
    weather_profile: WeatherProfileId = "cloudy"
    facility_type: FacilityTypeId = "community_centre"
    outage_hours: list[int] = Field(default_factory=lambda: [18, 19, 20, 21])
    export_allowed: bool = False
    export_power_limit_kw: float = Field(default=0.0, ge=0.0, le=10000.0)
    load_override_kw: list[float] | None = Field(default=None)

    @field_validator("outage_hours")
    @classmethod
    def validate_outage_hours(cls, value: list[int]) -> list[int]:
        for h in value:
            if h < 0 or h > 23:
                raise ValueError(f"Outage hour {h} must be an integer between 0 and 23.")
        return sorted(set(value))

    @field_validator("load_override_kw")
    @classmethod
    def validate_load_override(cls, value: list[float] | None) -> list[float] | None:
        if value is None:
            return None
        if len(value) != 24:
            raise ValueError("load_override_kw must contain exactly 24 hourly values.")
        for idx, v in enumerate(value):
            if not math.isfinite(v) or v < 0.0 or v > 10000.0:
                raise ValueError(f"load_override_kw[{idx}] must be finite and between 0 and 10000 kW.")
        return value

    @model_validator(mode="after")
    def validate_soc_relationships(self) -> "SimulationRequest":
        if self.maximum_soc_percent <= self.minimum_soc_percent:
            raise ValueError("maximum_soc_percent must be strictly greater than minimum_soc_percent.")
        if self.minimum_soc_percent > self.initial_soc_percent:
            raise ValueError("minimum_soc_percent must be less than or equal to initial_soc_percent.")
        if self.initial_soc_percent > self.maximum_soc_percent:
            raise ValueError("initial_soc_percent must be less than or equal to maximum_soc_percent.")
        return self


class HourlyDispatchItem(BaseModel):
    """Single hourly dispatch interval."""

    hour: int
    solar_kw: float
    load_kw: float
    critical_load_kw: float
    noncritical_load_kw: float
    grid_import_kw: float
    battery_charge_kw: float
    battery_discharge_kw: float
    battery_energy_start_kwh: float
    battery_energy_end_kwh: float
    soc_start_percent: float
    soc_end_percent: float
    grid_export_kw: float
    curtailment_kw: float
    unserved_critical_kw: float
    unserved_noncritical_kw: float
    energy_balance_error_kw: float
    is_grid_outage: bool


class StrategyMetrics(BaseModel):
    """Aggregated metrics for one dispatch strategy."""

    total_solar_kwh: float
    total_load_kwh: float
    total_critical_load_kwh: float
    total_grid_import_kwh: float
    total_grid_export_kwh: float
    total_curtailment_kwh: float
    total_battery_charge_kwh: float
    total_battery_discharge_kwh: float
    final_soc_percent: float
    total_unserved_critical_kwh: float
    total_unserved_noncritical_kwh: float
    total_unserved_kwh: float
    critical_service_ratio_percent: float | None
    renewable_self_consumption_percent: float | None
    illustrative_grid_cost_inr: float
    max_energy_balance_error_kw: float


class StrategyResult(BaseModel):
    """Metrics and 24-hour dispatch trace for a strategy."""

    metrics: StrategyMetrics
    hourly: list[HourlyDispatchItem]


class StrategyValidation(BaseModel):
    """Independent constraint validation summary."""

    energy_balance_passed: bool
    max_energy_balance_error_kw: float
    soc_transition_passed: bool
    max_soc_transition_error_kwh: float
    soc_limits_passed: bool
    power_limits_passed: bool
    outage_imports_passed: bool
    unserved_bounds_passed: bool
    no_simultaneous_charge_discharge: bool
    tolerance: float
    all_passed: bool
    solver_status: int | None = None
    solver_message: str | None = None
    simultaneous_charge_discharge_hours: list[int] | None = None


class ValidationSummary(BaseModel):
    """Combined validation summary for baseline and optimized strategies."""

    baseline: StrategyValidation
    optimized: StrategyValidation
    all_passed: bool


class SimulationMetadata(BaseModel):
    """Simulation metadata."""

    time_step_hours: float
    hours: list[int]
    weather_profile: WeatherProfileId
    facility_type: FacilityTypeId
    data_label: Literal["synthetic_illustrative"]


class HourlyInputs(BaseModel):
    """Shared hourly inputs used by both strategies."""

    solar_generation_kw: list[float]
    load_kw: list[float]
    critical_load_kw: list[float]
    noncritical_load_kw: list[float]
    grid_tariff_inr_per_kwh: list[float]
    grid_available: list[bool]


class SimulationResponse(BaseModel):
    """Full simulation response."""

    status: Literal["success"]
    metadata: SimulationMetadata
    inputs: dict
    assumptions: dict
    hourly_inputs: HourlyInputs
    baseline: StrategyResult
    optimized: StrategyResult
    validation: ValidationSummary
    observations: list[str]
