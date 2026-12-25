
from datetime import datetime, timezone
from pathlib import Path
from collections import Counter
import hashlib
import hmac
import json
import os
import sqlite3
import urllib.request
import urllib.error

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from src.rules import detect_signals
from src.predict import predict_risk
from src.database import (
    DB,
    save_feedback,
    save_analysis,
    get_user_history
)

ROOT = Path(__file__).resolve().parent
AUTH_DB = ROOT / "users.db"

app = FastAPI(
    title="TrustHire AI Career Safety API",
    version="2.0.0",
    description="Job screening, analytics and AI career safety assistant."
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# ---------------- AUTHENTICATION ----------------

def init_auth_db():
    with sqlite3.connect(AUTH_DB) as c:
        c.execute("""
            CREATE TABLE IF NOT EXISTS users (
                username TEXT PRIMARY KEY,
                salt BLOB NOT NULL,
                password_hash BLOB NOT NULL,
                created_at TEXT NOT NULL
            )
        """)


init_auth_db()


def hash_password(password, salt):
    return hashlib.pbkdf2_hmac(
        "sha256",
        password.encode(),
        salt,
        310000
    )


class Credentials(BaseModel):
    username: str = Field(min_length=3, max_length=40)
    password: str = Field(min_length=8, max_length=128)


class JobRequest(BaseModel):
    title: str = ""
    company: str = ""
    email: str = ""
    url: str = ""
    description: str = Field(min_length=30, max_length=20000)
    username: str = "guest"


class FeedbackRequest(BaseModel):
    username: str = "guest"
    verdict: str = Field(min_length=1, max_length=40)
    warning_count: int = Field(ge=0)
    probability: float | None = None


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)


# ---------------- HEALTH CHECK ----------------

@app.get("/")
def health():
    return {
        "status": "ok",
        "message": "TrustHire API is running"
    }


# ---------------- REGISTER ----------------

@app.post("/auth/register")
def register(data: Credentials):
    username = data.username.strip()

    if not username:
        raise HTTPException(400, "Username is required")

    salt = os.urandom(16)
    digest = hash_password(data.password, salt)

    try:
        with sqlite3.connect(AUTH_DB) as c:
            c.execute(
                "INSERT INTO users VALUES (?, ?, ?, ?)",
                (
                    username,
                    salt,
                    digest,
                    datetime.now(timezone.utc).isoformat()
                )
            )
    except sqlite3.IntegrityError:
        raise HTTPException(409, "Username already exists")

    return {
        "success": True,
        "username": username
    }


# ---------------- LOGIN ----------------

@app.post("/auth/login")
def login(data: Credentials):
    with sqlite3.connect(AUTH_DB) as c:
        row = c.execute(
            "SELECT salt, password_hash FROM users WHERE username=?",
            (data.username.strip(),)
        ).fetchone()

    if not row or not hmac.compare_digest(
        hash_password(data.password, row[0]),
        row[1]
    ):
        raise HTTPException(401, "Invalid username or password")

    return {
        "success": True,
        "username": data.username.strip()
    }


# ---------------- JOB PREDICTION ----------------

@app.post("/predict")
def predict(data: JobRequest):
    text = " ".join([
        data.title,
        data.company,
        data.description,
        data.email,
        data.url
    ])

    signals = detect_signals(
        data.description,
        data.email,
        data.url
    )

    result = predict_risk(text)
    probability = result["probability"] if result else None

    save_analysis(
        data.username,
        data.title,
        data.company,
        signals,
        probability
    )

    return {
        "title": data.title,
        "company": data.company,
        "probability": probability,
        "model_available": result is not None,
        "warning_count": len(signals),
        "signals": signals,
        "advice": [
            "Check the vacancy on the employer's official careers website.",
            "Verify recruiter contact details independently.",
            "Never pay an upfront recruitment or processing fee.",
            "Never share OTPs, bank passwords, card PINs or CVVs."
        ],
        "disclaimer": (
            "Prototype screening only. The experimental model "
            "is not validated; a score or warning is not proof of fraud."
        )
    }


# ---------------- ANALYSIS HISTORY ----------------

@app.get("/history/{username}")
def history(username: str):
    return {
        "items": get_user_history(username)
    }


# ---------------- DASHBOARD ANALYTICS ----------------

@app.get("/analytics/{username}")
def analytics(username: str):
    records = get_user_history(username)

    total = len(records)
    with_warnings = sum(
        1 for item in records
        if item.get("warning_count", 0) > 0
    )

    without_warnings = total - with_warnings

    lower_score = 0
    medium_score = 0
    higher_score = 0

    monthly_counts = Counter()
    signal_counts = Counter()

    for item in records:
        probability = item.get("probability")

        if probability is not None:
            if probability < 0.34:
                lower_score += 1
            elif probability < 0.67:
                medium_score += 1
            else:
                higher_score += 1

        created_at = item.get("created_at", "")

        try:
            month = datetime.fromisoformat(
                created_at.replace("Z", "+00:00")
            ).strftime("%b %Y")
            monthly_counts[month] += 1
        except (ValueError, TypeError):
            pass

        raw_signals = item.get("warning_signals", "[]")

        try:
            signals = (
                json.loads(raw_signals)
                if isinstance(raw_signals, str)
                else raw_signals
            )

            for signal in signals or []:
                if isinstance(signal, dict):
                    name = signal.get("name", "Other warning")
                else:
                    name = str(signal)

                signal_counts[name] += 1

        except (ValueError, TypeError):
            pass

    monthly = [
        {"month": month, "checks": count}
        for month, count in sorted(monthly_counts.items())
    ]

    top_signals = [
        {"name": name, "count": count}
        for name, count in signal_counts.most_common(5)
    ]

    return {
        "total_checks": total,
        "with_warnings": with_warnings,
        "without_warnings": without_warnings,
        "score_distribution": [
            {"name": "Lower score", "count": lower_score},
            {"name": "Medium score", "count": medium_score},
            {"name": "Higher score", "count": higher_score}
        ],
        "monthly": monthly,
        "top_signals": top_signals
    }


# ---------------- AI CAREER SAFETY CHATBOT ----------------

@app.post("/chat")
def chat(data: ChatRequest):
    prompt = data.message.strip()

    if not prompt:
        raise HTTPException(400, "Please enter a message.")

    payload = {
        "model": "qwen2.5:3b",
        "stream": False,
        "messages": [
            {
                "role": "system",
                "content": (
                    "You are TrustHire Career Safety Assistant. "
                    "Help users understand job scams, fake internships, "
                    "recruitment warning signs, safe applications, "
                    "resume privacy and recruiter verification. "
                    "Use simple, clear language. "
                    "Never claim you have verified a live vacancy or "
                    "a company unless reliable evidence is provided. "
                    "Never ask users for passwords, OTPs, bank details "
                    "or other confidential information. "
                    "Explain that warning signs are not proof of fraud. "
                    "Give practical safety advice."
                )
            },
            {
                "role": "user",
                "content": prompt
            }
        ]
    }

    request = urllib.request.Request(
        "http://127.0.0.1:11434/api/chat",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST"
    )

    try:
        with urllib.request.urlopen(request, timeout=90) as response:
            result = json.loads(response.read().decode("utf-8"))

        return {
            "reply": result["message"]["content"],
            "model": "qwen2.5:3b"
        }

    except urllib.error.URLError:
        raise HTTPException(
            503,
            "Ollama is not running. Start Ollama and try again."
        )

    except (KeyError, ValueError, TimeoutError):
        raise HTTPException(
            502,
            "The AI assistant could not generate a response. Please try again."
        )


# ---------------- FEEDBACK ----------------

@app.post("/feedback")
def feedback(data: FeedbackRequest):
    save_feedback(
        data.verdict,
        data.warning_count,
        data.probability
    )

    return {
        "success": True,
        "message": "Feedback saved locally"
    }
