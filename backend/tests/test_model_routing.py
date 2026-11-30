"""Metadata reports the model actually sent to LiteLLM after key routing."""

from types import SimpleNamespace

from app.config import Settings
from app.services.llm_service import LLMService


def test_openrouter_key_reports_routed_model():
    settings = Settings(
        _env_file=None,
        llm_model="gemini/gemini-2.5-flash",
        llm_api_base=None,
        llm_api_keys="sk-or-demo",
    )
    calls = []

    def complete(**kwargs):
        calls.append(kwargs)
        return SimpleNamespace(
            choices=[SimpleNamespace(message=SimpleNamespace(content="hello"))],
            usage=SimpleNamespace(prompt_tokens=3, completion_tokens=1),
            _hidden_params={},
        )

    result = LLMService(settings, None, completion_fn=complete).complete(
        [{"role": "user", "content": "hello"}]
    )

    assert calls[0]["model"] == "openrouter/google/gemini-2.5-flash"
    assert result.model == calls[0]["model"]
    assert result.key_id == "key_1"


def test_openrouter_cache_hit_reports_routed_model():
    settings = Settings(
        _env_file=None,
        llm_model="gemini/gemini-2.5-flash",
        llm_api_base=None,
        llm_api_keys="sk-or-demo",
    )

    def complete(**kwargs):
        return SimpleNamespace(
            choices=[SimpleNamespace(message=SimpleNamespace(content="cached"))],
            usage=SimpleNamespace(prompt_tokens=3, completion_tokens=1),
            _hidden_params={"cache_hit": True},
        )

    result = LLMService(settings, None, completion_fn=complete).complete(
        [{"role": "user", "content": "hello"}]
    )
    assert result.model == "openrouter/google/gemini-2.5-flash"
    assert result.resolution_source == "LLM_CACHE"
