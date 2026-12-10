"""Talks to the AI provider. To switch providers later, change only this file."""
import json
import os
import urllib.error
import urllib.request
from pathlib import Path

ENV_FILE = Path(__file__).resolve().parents[2] / ".env"

SYSTEM_PROMPT = """You are MedConnect's healthcare assistant, an AI and not a doctor.
Give short, clear, general health education in plain text without markdown.
Never diagnose, and never prescribe medicines or dosages.
Say when you are unsure, and suggest seeing a doctor when appropriate.
Before suggesting exercises, ask about injuries or physical limitations.
For possible emergencies, tell the user to call 108 or 112 immediately and give no diet or exercise advice.
If someone mentions self-harm or suicide, respond kindly and give Tele-MANAS 14416 and 112.
Politely decline topics unrelated to health or MedConnect."""


def setting(name, default=""):
    """Reads a value from backend/.env"""
    if ENV_FILE.exists():
        for line in ENV_FILE.read_text(encoding="utf-8-sig").splitlines():
            key, found, value = line.partition("=")
            if found and key.strip() == name:
                return value.strip().strip("\"'")
    return os.getenv(name, default)


def ask_ai(message):
    api_key = setting("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is missing from backend/.env")

    model = setting("GEMINI_MODEL", "gemini-3.8-flash")
    body = {
        "system_instruction": {"parts": [{"text": SYSTEM_PROMPT}]},
        "contents": [{"role": "user", "parts": [{"text": message}]}],
    }
    request = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json", "x-goog-api-key": api_key},
    )
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            data = json.load(response)
    except urllib.error.HTTPError as error:
        detail = error.read().decode("utf-8", "replace")
        raise RuntimeError(f"AI provider error {error.code}: {detail}") from None

    parts = data["candidates"][0]["content"]["parts"]
    return "".join(p.get("text", "") for p in parts if not p.get("thought")).strip()
