from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.responses import HTMLResponse, FileResponse, StreamingResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from starlette.middleware.gzip import GZipMiddleware
from pydantic import BaseModel, field_validator
import ollama

app = FastAPI()
app.add_middleware(GZipMiddleware, minimum_size=500)
app.mount("/static", StaticFiles(directory="static"), name="static")

MAX_CONTEXT_CHARS = 4800


class Req(BaseModel):
    context: str
    role: str
    tone: str
    goal: str
    tone_custom: Optional[str] = None
    length: Optional[str] = None
    emoji: bool = False
    persona: Optional[str] = None
    name: Optional[str] = None
    safe_mode: bool = False
    action: Optional[str] = None  # rephrase | shorten | expand | regenerate
    tone_bias: Optional[float] = None  # -2 to 2
    no_markdown: bool = False
    work_safe: bool = False
    kids_safe: bool = False
    tone_bias: Optional[float] = None  # -2 to 2
    no_markdown: bool = False

    @field_validator("context")
    @classmethod
    def validate_context(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Context is required.")
        if len(v) > MAX_CONTEXT_CHARS:
            raise ValueError(f"Context too long (max {MAX_CONTEXT_CHARS} characters).")
        return v

    @field_validator("tone")
    @classmethod
    def validate_tone(cls, v: str) -> str:
        if not v:
            raise ValueError("Tone is required.")
        return v


class ReportReq(BaseModel):
    text: str
    reason: Optional[str] = None


@app.middleware("http")
async def add_security_headers(request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
    response.headers["Content-Security-Policy"] = (
        "default-src 'self'; "
        "script-src 'self'; "
        "script-src-attr 'unsafe-inline'; "
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
        "font-src 'self' https://fonts.gstatic.com; "
        "img-src 'self' data:; "
        "connect-src 'self'; "
        "worker-src 'self'"
    )
    return response

SYSTEM = """You are a Texting Coach assistant.
Rules:
- Keep it natural, short, respectful (1–2 sentences each).
- No manipulation, pressure, insults, or creepy lines.
Output exactly 4 options with labels:
Best:
Alt:
Bold:
Safe:
"""

@app.get("/", response_class=HTMLResponse)
def home():
    # serve your index.html from disk
    with open("index.html", "r", encoding="utf-8") as f:
        return f.read()

@app.get("/index.html", include_in_schema=False)
def home_alias():
    # allow direct fetch of index.html (used by service worker precache)
    return FileResponse("index.html", media_type="text/html")

@app.get("/manifest.webmanifest", include_in_schema=False)
def manifest():
    # serve PWA manifest with correct content type
    return FileResponse("manifest.webmanifest", media_type="application/manifest+json")

@app.get("/offline.html", include_in_schema=False)
def offline_page():
    return FileResponse("offline.html", media_type="text/html")

@app.get("/sw.js", include_in_schema=False)
def service_worker():
    # service worker must be served from the root scope
    return FileResponse("sw.js", media_type="application/javascript")

@app.get("/favicon.ico", include_in_schema=False)
def favicon():
    # serve a small icon for browser tab/install prompts
    return FileResponse("favicon.ico", media_type="image/x-icon")

@app.get("/health", include_in_schema=False)
def health():
    # lightweight availability check
    try:
        models = ollama.list()
        available = any((m.get("name") or "").startswith("llama3.1") for m in models.get("models", []))
        return {"status": "ok", "model": "llama3.1", "available": available}
    except Exception:
        return {"status": "degraded", "model": "llama3.1", "available": False}

@app.post("/report", include_in_schema=False)
def report_issue(body: ReportReq):
    # In lieu of storage, log reports to console for now.
    print("User report:", {"reason": body.reason, "text": body.text[:500]})
    return {"status": "received"}

@app.post("/reply")
def reply(req: Req):
    tone_value = req.tone_custom.strip() if req.tone == "custom" and req.tone_custom else req.tone
    length_note = f"Length: {req.length}" if req.length else "Length: default"
    emoji_note = "Emojis: yes" if req.emoji else "Emojis: no"
    persona = f"Persona: {req.persona}" if req.persona else "Persona: neutral helpful texter"
    user_name = f"User name: {req.name}" if req.name else "User name: not provided"
    safety = "Safety: normal"
    if req.safe_mode:
        safety = "Safety: strict, avoid risky/creepy/flirty content."
    if req.work_safe:
        safety = "Safety: work-safe, professional, no flirting or slang."
    if req.kids_safe:
        safety = "Safety: kids-safe, friendly, no mature content, no romance."
    tone_bias = f"Tone bias: {req.tone_bias}" if req.tone_bias is not None else "Tone bias: neutral"
    formatting = "Formatting: plain text, no markdown or bold labels." if req.no_markdown else "Formatting: markdown allowed."

    action_note = ""
    if req.action == "rephrase":
        action_note = "Transform: rephrase to keep intent but make it smoother."
    elif req.action == "shorten":
        action_note = "Transform: shorten while keeping tone."
    elif req.action == "expand":
        action_note = "Transform: expand slightly with one more detail."
    elif req.action == "regenerate":
        action_note = "Transform: regenerate new variants, keep tone."
    elif req.action and req.action.startswith("refine:"):
        label = req.action.split(":", 1)[1].strip()
        action_note = f"Transform: make it {label} while keeping meaning."

    prompt = f"""{SYSTEM}

{persona}
{user_name}
{safety}
{tone_bias}
{formatting}
Role: {req.role}
Tone: {tone_value}
{length_note}
{emoji_note}
{action_note}
Goal: {req.goal}

Conversation:
{req.context}
"""
    def stream_chat():
        try:
            for chunk in ollama.chat(
                model="llama3.1",
                messages=[{"role": "user", "content": prompt}],
                stream=True,
            ):
                content = chunk["message"]["content"]
                if content:
                    yield content
        except Exception:
            # Offline mock mode
            yield (
                "Best: Sounds good! Want to share one highlight from your day?\n"
                "Alt: Nice! How did it go for you?\n"
                "Bold: Love that—what made it feel best?\n"
                "Safe: Glad to hear that. Anything else happen?"
            )

    return StreamingResponse(stream_chat(), media_type="text/plain")

