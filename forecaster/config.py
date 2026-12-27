"""Environment-driven configuration for pluggable LLM providers."""

from __future__ import annotations

import os
from dataclasses import dataclass
from typing import Optional

SUPPORTED_PROVIDERS = ("none", "openai", "anthropic", "xai", "local")


@dataclass(frozen=True)
class LLMConfig:
    provider: str = "none"
    model: Optional[str] = None
    base_url: Optional[str] = None
    api_key: Optional[str] = None
    temperature: float = 0.2
    timeout_sec: int = 60
    prompt_version: str = "forecast_prompt_v1.0.0"

    @classmethod
    def from_env(cls) -> "LLMConfig":
        provider = os.environ.get("LLM_PROVIDER", "none").strip().lower()
        if provider not in SUPPORTED_PROVIDERS:
            raise ValueError(
                f"Unsupported LLM_PROVIDER={provider!r}. "
                f"Expected one of: {', '.join(SUPPORTED_PROVIDERS)}"
            )

        model = os.environ.get("LLM_MODEL") or _default_model(provider)
        base_url = os.environ.get("LLM_BASE_URL") or _default_base_url(provider)
        api_key = _resolve_api_key(provider)
        temperature = float(os.environ.get("LLM_TEMPERATURE", "0.2"))
        timeout_sec = int(os.environ.get("LLM_TIMEOUT_SEC", "60"))

        return cls(
            provider=provider,
            model=model,
            base_url=base_url,
            api_key=api_key,
            temperature=temperature,
            timeout_sec=timeout_sec,
        )

    def to_provider_meta(self) -> dict:
        return {
            "provider": self.provider,
            "model": self.model if self.provider != "none" else None,
            "prompt_version": self.prompt_version,
            "temperature": self.temperature,
        }


def _default_model(provider: str) -> Optional[str]:
    return {
        "none": None,
        "openai": "gpt-4.1-mini",
        "anthropic": "claude-sonnet-4-20250514",
        "xai": "grok-3-mini",
        "local": "llama3.1:8b",
    }.get(provider)


def _default_base_url(provider: str) -> Optional[str]:
    return {
        "none": None,
        "openai": "https://api.openai.com/v1/chat/completions",
        "anthropic": "https://api.anthropic.com/v1/messages",
        "xai": "https://api.x.ai/v1/chat/completions",
        "local": "http://127.0.0.1:11434/v1/chat/completions",
    }.get(provider)


def _resolve_api_key(provider: str) -> Optional[str]:
    if provider == "openai":
        return os.environ.get("OPENAI_API_KEY")
    if provider == "anthropic":
        return os.environ.get("ANTHROPIC_API_KEY")
    if provider == "xai":
        return os.environ.get("XAI_API_KEY")
    if provider == "local":
        return os.environ.get("LOCAL_LLM_API_KEY", "local")
    return None
