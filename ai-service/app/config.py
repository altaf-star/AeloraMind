from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Environment-driven configuration for the AI service."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    host: str = Field(default="0.0.0.0", alias="HOST")
    port: int = Field(default=8000, alias="PORT")
    log_level: str = Field(default="INFO", alias="LOG_LEVEL")

    llm_provider: str = Field(default="stub", alias="LLM_PROVIDER")
    llm_model: str = Field(default="claude-haiku-4-5-20251001", alias="LLM_MODEL")
    openai_api_key: str | None = Field(default=None, alias="OPENAI_API_KEY")
    anthropic_api_key: str | None = Field(default=None, alias="ANTHROPIC_API_KEY")

    crisis_threshold_high: float = Field(default=0.85, alias="CRISIS_THRESHOLD_HIGH")
    crisis_threshold_moderate: float = Field(default=0.55, alias="CRISIS_THRESHOLD_MODERATE")


settings = Settings()
