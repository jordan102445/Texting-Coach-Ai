import ollama


SYSTEM_RULES = """You are a Texting Coach assistant.
Rules:
- Keep it natural, short, and human (1ƒ?"2 sentences each).
- No manipulation, guilt, pressure, insults, or creepy lines.
- Respect consent and boundaries.
- Do not invent facts not in the chat.
Output exactly 4 options with these labels (each on its own line):
Best:
Alt:
Bold:
Safe:
"""


def generate_reply(context: str, role: str, tone: str, goal: str) -> str:
    prompt = f"""{SYSTEM_RULES}

User role: {role}
Tone: {tone}
Goal: {goal}

Conversation (most recent at the end):
{context}

What should the user send next?
"""
    resp = ollama.chat(
        model="llama3.1",
        messages=[{"role": "user", "content": prompt}],
    )
    return resp["message"]["content"]
