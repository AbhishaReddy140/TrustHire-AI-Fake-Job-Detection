from datetime import datetime, timezone
from pathlib import Path
import hashlib, hmac, os, sqlite3
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from src.rules import detect_signals
from src.predict import predict_risk
from src.database import save_feedback, save_analysis, get_user_history

ROOT = Path(__file__).resolve().parent
AUTH_DB = ROOT / "users.db"
app = FastAPI(title="AI Fake Job & Internship Detection API", version="1.0.0", description="Prototype screening API. A risk score is not proof of fraud.")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

def init_auth_db():
    with sqlite3.connect(AUTH_DB) as c:
        c.execute("CREATE TABLE IF NOT EXISTS users (username TEXT PRIMARY KEY, salt BLOB NOT NULL, password_hash BLOB NOT NULL, created_at TEXT NOT NULL)")
init_auth_db()
def hash_password(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 310000)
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
@app.get("/")
def health(): return {"status":"ok", "message":"AI Fake Job & Internship Detection API is running"}
@app.post("/auth/register")
def register(data: Credentials):
    username=data.username.strip()
    if not username: raise HTTPException(400, "Username is required")
    salt=os.urandom(16); digest=hash_password(data.password,salt)
    try:
        with sqlite3.connect(AUTH_DB) as c: c.execute("INSERT INTO users VALUES (?, ?, ?, ?)",(username,salt,digest,datetime.now(timezone.utc).isoformat()))
    except sqlite3.IntegrityError: raise HTTPException(409,"Username already exists")
    return {"success":True,"username":username}
@app.post("/auth/login")
def login(data: Credentials):
    with sqlite3.connect(AUTH_DB) as c: row=c.execute("SELECT salt,password_hash FROM users WHERE username=?",(data.username.strip(),)).fetchone()
    if not row or not hmac.compare_digest(hash_password(data.password,row[0]),row[1]): raise HTTPException(401,"Invalid username or password")
    return {"success":True,"username":data.username.strip()}
@app.post("/predict")
def predict(data: JobRequest):
    text=" ".join([data.title,data.company,data.description,data.email,data.url])
    signals=detect_signals(data.description,data.email,data.url)
    result=predict_risk(text)
    probability=result["probability"] if result else None
    save_analysis(data.username,data.title,data.company,signals,probability)
    return {"title":data.title,"company":data.company,"probability":probability,"model_available":result is not None,"warning_count":len(signals),"signals":signals,"advice":["Check the vacancy on the employer's official careers website.","Verify recruiter contact details independently.","Never pay an upfront recruitment or processing fee.","Never share OTPs, bank passwords, card PINs or CVVs."],"disclaimer":"Prototype screening only. The experimental model is not validated; a score or warning is not proof of fraud."}
@app.get("/history/{username}")
def history(username: str): return {"items":get_user_history(username)}
@app.post("/feedback")
def feedback(data: FeedbackRequest):
    save_feedback(data.verdict,data.warning_count,data.probability)
    return {"success":True,"message":"Feedback saved locally"}
