from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from app.services.ai_service import ask_ai

app = FastAPI(title="MedConnect API")


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=1000)  # reject empty or huge input


@app.get("/api/health")
def health():
    return {"status": "ok", "message": "MedConnect backend is running"}


@app.post("/api/chat")
def chat(request: ChatRequest):
    try:
        return {"reply": ask_ai(request.message)}
    except Exception as error:
        print("AI error:", error)  # shown only in your server window
        raise HTTPException(status_code=502, detail="AI service is unavailable")


# Serve the website too (only the frontend folder). Keep this at the bottom.
FRONTEND = Path(__file__).resolve().parents[2] / "frontend"
app.mount("/", StaticFiles(directory=FRONTEND, html=True), name="frontend")
