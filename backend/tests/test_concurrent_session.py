"""Two concurrent turns in one session must retain their full history."""

import time
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

from app.config import Settings
from app.database import Database
from app.schemas import ChatRequest
from app.services.chat_service import ChatService
from app.services.llm_service import LLMResult


def test_concurrent_turns_in_same_session_are_serialized():
    database = Database("sqlite:///:memory:")
    database.init()
    seen = []

    class SlowLLM:
        def complete(self, messages, _simulation):
            seen.append(messages)
            time.sleep(0.03)
            return LLMResult("ok", "test-model", 30, 2, 1, "key_1", 0, "LIVE_INFERENCE")

    service = ChatService(Settings(_env_file=None), database, SlowLLM())
    start = Barrier(3)

    def send(message):
        start.wait()
        return service.chat(ChatRequest(session_id="shared", message=message), None)

    with ThreadPoolExecutor(max_workers=2) as pool:
        one = pool.submit(send, "one")
        two = pool.submit(send, "two")
        start.wait()
        assert one.result().reply == "ok"
        assert two.result().reply == "ok"

    assert len(seen[0]) == 1
    assert [message["role"] for message in seen[1]] == ["user", "assistant", "user"]
    assert seen[1][1]["content"] == "ok"
    _, history = database.get_conversation("shared")
    assert len(history) == 4
    database.dispose()
