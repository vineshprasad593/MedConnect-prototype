MedConnect (Prototype)

A healthcare website prototype with an AI health assistant.

Live demo: https://medconnect-prototype.onrender.com (The first visit may take about a minute while the free server wakes up.)

Features
Pages: Home, Job Portal, Shop, Caretaker and AI Chatbot
AI answers to general health, diet, exercise and lifestyle questions (Google Gemini)
Instant warning for emergency keywords
Built-in backup answers if the AI is unavailable
API key kept on the server, never in the browser
Tech stack
Frontend: HTML, CSS, JavaScript, Tailwind CSS
Backend: Python, FastAPI, Uvicorn
AI: Google Gemini API
Hosting: Render
Project structure
frontend/                 website pages, styles and scripts
backend/
  app/main.py             API routes, also serves the website
  app/services/ai_service.py   connection to Gemini
  requirements.txt
Run locally (Windows, Command Prompt)
Clone this repository and open a terminal in the backend folder.
Create and activate a virtual environment, then install packages:
python -m venv venv
venv\Scripts\activate
python -m pip install -r requirements.txt
Create a file backend/.env (never commit it):
GEMINI_API_KEY=your_key
GEMINI_MODEL=gemini-3.5-flash-lite
Start the server and open http://127.0.0.1:8000
python -m uvicorn app.main:app --reload
API
Method	Path	Purpose
GET	/api/health	Check that the server is running
POST	/api/chat	Send {"message": "..."}, receive {"reply": "..."}
Current limitations
No chat memory or saved history
No database, login or user profiles
No rate limiting
Emergency detection is simple keyword matching and can miss or over-trigger
Voice button is visual only
Planned

Chat memory, PostgreSQL database, authentication, user profiles and personalised suggestions.

Disclaimer

This is a student prototype for general information only. It is not medical advice. In an emergency in India, call 108 or 112. Do not enter real personal health details.
