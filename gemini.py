import os
from typing import Iterable, Optional

from google import genai

MODEL_NAME = "gemini-2.5-flash"
_CLIENT = None


def has_api_key() -> bool:
    return bool(os.environ.get("GEMINI_API_KEY", "").strip())


def _get_client():
    global _CLIENT
    if _CLIENT is None:
        if not has_api_key():
            raise RuntimeError("GEMINI_API_KEY is not set.")
        # Uses GEMINI_API_KEY from the environment.
        _CLIENT = genai.Client()
    return _CLIENT


def _prompt_from_messages(messages: Optional[Iterable[dict]]) -> str:
    if not messages:
        return ""
    parts = []
    for message in messages:
        if not isinstance(message, dict):
            continue
        role = str(message.get("role") or "user").strip()
        content = str(message.get("content") or "").strip()
        if not content:
            continue
        parts.append(f"{role}: {content}")
    return "\n".join(parts)


def _extract_text(response) -> str:
    text = getattr(response, "text", None)
    if text:
        return text
    candidates = getattr(response, "candidates", None) or []
    for cand in candidates:
        content = getattr(cand, "content", None)
        parts = getattr(content, "parts", None) if content else None
        if not parts:
            continue
        for part in parts:
            part_text = getattr(part, "text", None)
            if part_text:
                return part_text
    return ""


def generate_reply(*, messages: Optional[Iterable[dict]] = None, prompt: Optional[str] = None) -> str:
    if not prompt:
        prompt = _prompt_from_messages(messages)
    if not prompt:
        raise ValueError("Prompt is empty.")
    client = _get_client()
    response = client.models.generate_content(model=MODEL_NAME, contents=prompt)
    text = _extract_text(response)
    if not text:
        raise RuntimeError("Empty response from Gemini.")
    return text.strip()

