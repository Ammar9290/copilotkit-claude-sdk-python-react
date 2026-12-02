"""ADDED: the run loop around the State Streaming page's `stream_document_state`.

The page publishes `state_streaming_backend.py` (schema, partial-JSON parser,
`stream_document_state`) but not the Messages API call that feeds it, the
RUN_STARTED / RUN_FINISHED envelope, or the endpoint. This module supplies
those (NOT DOC CODE) so `/shared-state/streaming` and
`/generative-ui/state-rendering` can run the published loop as printed.

The model's prose is collected while the published loop consumes the stream
and sent as one text message after it, because `stream_document_state`
forwards only STATE_SNAPSHOT events.
"""

from __future__ import annotations

import os
import uuid
from collections.abc import AsyncIterator
from typing import Any

from ag_ui.core import (
    EventType,
    RunAgentInput,
    RunFinishedEvent,
    RunStartedEvent,
    TextMessageContentEvent,
    TextMessageEndEvent,
    TextMessageStartEvent,
)
from ag_ui.encoder import EventEncoder
from anthropic import AsyncAnthropic

from agents.chat_agents import DEFAULT_ANTHROPIC_MODEL
from agents.state_streaming_backend import (
    WRITE_DOCUMENT_TOOL_SCHEMA,
    AgentState,
    stream_document_state,
)

SYSTEM_PROMPT = (
    "You are a writing assistant. Whenever the user asks for any text "
    "(a poem, a story, an email, a document), call the write_document tool "
    "with the full text in `document`. After the tool call, reply with one "
    "short sentence saying what you wrote."
)


def _messages(input_data: RunAgentInput) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    for m in input_data.messages:
        role = getattr(m, "role", None)
        content = getattr(m, "content", None)
        if role in ("user", "assistant") and isinstance(content, str) and content:
            if out and out[-1]["role"] == role:
                out[-1]["content"] += "\n\n" + content
            else:
                out.append({"role": role, "content": content})
    return out


async def run_state_streaming_agent(input_data: RunAgentInput) -> AsyncIterator[str]:
    encoder = EventEncoder()
    yield encoder.encode(
        RunStartedEvent(
            type=EventType.RUN_STARTED,
            thread_id=input_data.thread_id,
            run_id=input_data.run_id,
        )
    )
    raw = input_data.state if isinstance(input_data.state, dict) else {}
    state = AgentState(document=str(raw.get("document") or ""))
    client = AsyncAnthropic()
    text_parts: list[str] = []

    async with client.messages.stream(
        model=os.getenv("ANTHROPIC_MODEL", DEFAULT_ANTHROPIC_MODEL),
        max_tokens=2048,
        system=SYSTEM_PROMPT,
        messages=_messages(input_data),
        tools=[WRITE_DOCUMENT_TOOL_SCHEMA],
    ) as stream:

        async def tee() -> AsyncIterator[Any]:
            async for event in stream:
                if (
                    event.type == "content_block_delta"
                    and event.delta.type == "text_delta"
                ):
                    text_parts.append(event.delta.text)
                yield event

        async for chunk in stream_document_state(tee(), state):
            yield chunk

    text = "".join(text_parts).strip() or "Done: the document is in shared state."
    msg_id = str(uuid.uuid4())
    yield encoder.encode(
        TextMessageStartEvent(type=EventType.TEXT_MESSAGE_START, message_id=msg_id, role="assistant")
    )
    yield encoder.encode(
        TextMessageContentEvent(type=EventType.TEXT_MESSAGE_CONTENT, message_id=msg_id, delta=text)
    )
    yield encoder.encode(TextMessageEndEvent(type=EventType.TEXT_MESSAGE_END, message_id=msg_id))
    yield encoder.encode(
        RunFinishedEvent(
            type=EventType.RUN_FINISHED,
            thread_id=input_data.thread_id,
            run_id=input_data.run_id,
        )
    )
