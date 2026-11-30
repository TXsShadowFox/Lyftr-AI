"""Clock questions receive a fresh source of truth without changing other prompts."""

from datetime import datetime, timezone

import pytest
from pydantic import ValidationError

from app.schemas import ChatRequest
from app.services.chat_service import _build_llm_messages, _clock_context


def test_clock_context_includes_utc_and_client_offset():
    instant = datetime(2026, 11, 30, 14, 15, 42, tzinfo=timezone.utc)
    context = _clock_context("and time", 330, instant)
    assert context is not None
    assert "Monday, November 30, 2026, 14:15 UTC" in context
    assert "Monday, November 30, 2026, 19:45 (UTC+05:30)" in context
    messages = _build_llm_messages("Be concise.", [], "and time", context)
    assert messages[0] == {"role": "system", "content": context}
    assert messages[1] == {"role": "system", "content": "Be concise."}
    assert messages[-1] == {"role": "user", "content": "and time"}


def test_clock_context_changes_each_minute_to_avoid_stale_cache():
    first = datetime(2026, 11, 30, 14, 15, tzinfo=timezone.utc)
    later = datetime(2026, 11, 30, 14, 16, tzinfo=timezone.utc)
    assert _clock_context("today?", 0, first) != _clock_context("today?", 0, later)
    assert _clock_context("What is the capital of France?", 0, first) is None


def test_offset_is_validated():
    assert ChatRequest(session_id="s", message="today", client_utc_offset_minutes=330).client_utc_offset_minutes == 330
    with pytest.raises(ValidationError):
        ChatRequest(session_id="s", message="today", client_utc_offset_minutes=2000)
