"""Application settings and model constants for ResiliGrid."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime configuration loaded from environment variables."""

    app_name: str = "ResiliGrid API"
    app_version: str = "1.0.0"
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


settings = Settings()

# Simulation & numerical constants
N_HOURS = 24
DT_HOURS = 1.0
NUMERICAL_TOLERANCE = 1e-6

# Illustrative optimizer penalty/degradation weights (INR/kWh)
DEFAULT_DEGRADATION_COST_INR_PER_KWH = 0.15
DEFAULT_VOLL_NONCRITICAL_INR_PER_KWH = 100.0
DEFAULT_VOLL_CRITICAL_INR_PER_KWH = 1000.0
DEFAULT_EXPORT_TARIFF_INR_PER_KWH = 0.0
