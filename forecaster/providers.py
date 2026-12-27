"""Pluggable LLM provider adapters using Python stdlib only."""

from __future__ import annotations

import json
import urllib.error
import urllib.request
from abc import ABC, abstractmethod
from typing import Any, Dict

from .config import LLMConfig


class ProviderError(RuntimeError):
    """Raised when an LLM provider request fails or returns non-JSON."""


class BaseLLMProvider(ABC):
    def __init__(self, config: LLMConfig):
        self.config = config

    @abstractmethod
    def generate_json(
        self, system_prompt: str, user_payload: Dict[str, Any], json_schema: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Return a parsed JSON object adhering to json_schema."""


class NoneProvider(BaseLLMProvider):
    """No-op sentinel provider when LLM_PROVIDER=none."""

    def generate_json(
        self, system_prompt: str, user_payload: Dict[str, Any], json_schema: Dict[str, Any]
    ) -> Dict[str, Any]:
        raise ProviderError("NoneProvider cannot be invoked for live LLM generation; use deterministic fallback.")


class OpenAICompatibleProvider(BaseLLMProvider):
    """Adapter for OpenAI, xAI, and Ollama/vLLM OpenAI-compatible endpoints."""

    def generate_json(
        self, system_prompt: str, user_payload: Dict[str, Any], json_schema: Dict[str, Any]
    ) -> Dict[str, Any]:
        if not self.config.base_url:
            raise ProviderError(f"Missing base_url for provider={self.config.provider}")
        if self.config.provider in ("openai", "xai") and not self.config.api_key:
            raise ProviderError(f"Missing API key environment variable for provider={self.config.provider}")

        body: Dict[str, Any] = {
            "model": self.config.model,
            "temperature": self.config.temperature,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": json.dumps(user_payload, ensure_ascii=False)},
            ],
        }
        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.config.api_key or ''}",
        }
        data = _post_json(self.config.base_url, body, headers, self.config.timeout_sec)
        try:
            content = data["choices"][0]["message"]["content"]
        except (KeyError, IndexError, TypeError) as exc:
            raise ProviderError(f"Unexpected response structure from {self.config.provider}: {exc}") from exc
        return _extract_json(content)


class AnthropicProvider(BaseLLMProvider):
    """Adapter for Anthropic Messages API."""

    def generate_json(
        self, system_prompt: str, user_payload: Dict[str, Any], json_schema: Dict[str, Any]
    ) -> Dict[str, Any]:
        if not self.config.api_key:
            raise ProviderError("Missing ANTHROPIC_API_KEY environment variable.")
        body = {
            "model": self.config.model,
            "max_tokens": 4096,
            "temperature": self.config.temperature,
            "system": system_prompt + "\nReturn ONLY valid JSON matching the requested schema.",
            "messages": [
                {"role": "user", "content": json.dumps(user_payload, ensure_ascii=False)},
            ],
        }
        headers = {
            "Content-Type": "application/json",
            "x-api-key": self.config.api_key,
            "anthropic-version": "2023-06-01",
        }
        data = _post_json(self.config.base_url or "https://api.anthropic.com/v1/messages", body, headers, self.config.timeout_sec)
        try:
            blocks = data["content"]
            text = "".join(b.get("text", "") for b in blocks if b.get("type") == "text")
        except (KeyError, TypeError) as exc:
            raise ProviderError(f"Unexpected response structure from anthropic: {exc}") from exc
        return _extract_json(text)


def build_provider(config: LLMConfig) -> BaseLLMProvider:
    if config.provider == "none":
        return NoneProvider(config)
    if config.provider in ("openai", "xai", "local"):
        return OpenAICompatibleProvider(config)
    if config.provider == "anthropic":
        return AnthropicProvider(config)
    raise ProviderError(f"Unknown provider: {config.provider}")


def _post_json(url: str, payload: Dict[str, Any], headers: Dict[str, str], timeout: int) -> Dict[str, Any]:
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers=headers,
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8")
            return json.loads(raw)
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="replace")[:500]
        raise ProviderError(f"HTTP {exc.code} from {url}: {err_body}") from exc
    except Exception as exc:
        raise ProviderError(f"Request failed for {url}: {exc}") from exc


def _extract_json(text: str) -> Dict[str, Any]:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        lines = cleaned.splitlines()
        if lines and lines[0].startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].strip() == "```":
            lines = lines[:-1]
        cleaned = "\n".join(lines).strip()
    try:
        parsed = json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise ProviderError(f"Provider did not return valid JSON: {exc}") from exc
    if not isinstance(parsed, dict):
        raise ProviderError("Provider JSON root must be an object.")
    return parsed
