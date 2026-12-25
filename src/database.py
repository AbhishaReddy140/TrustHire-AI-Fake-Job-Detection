import sqlite3, json
from pathlib import Path
from datetime import datetime, timezone
DB = Path(__file__).resolve().parents[1] / "feedback.db"
def initialize_database():
    with sqlite3.connect(DB) as c:
        c.execute("CREATE TABLE IF NOT EXISTS feedback (id INTEGER PRIMARY KEY, created_at TEXT NOT NULL, verdict TEXT NOT NULL, warning_count INTEGER NOT NULL, probability REAL)")
        c.execute("CREATE TABLE IF NOT EXISTS analysis_history (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT NOT NULL, created_at TEXT NOT NULL, job_title TEXT, company TEXT, warning_count INTEGER NOT NULL, probability REAL, warning_signals TEXT)")
def save_feedback(verdict, warning_count, probability):
    with sqlite3.connect(DB) as c: c.execute("INSERT INTO feedback(created_at,verdict,warning_count,probability) VALUES(?,?,?,?)",(datetime.now(timezone.utc).isoformat(),verdict,warning_count,probability))
def save_analysis(username, job_title, company, signals, probability):
    with sqlite3.connect(DB) as c: c.execute("INSERT INTO analysis_history(username,created_at,job_title,company,warning_count,probability,warning_signals) VALUES(?,?,?,?,?,?,?)",(username,datetime.now(timezone.utc).isoformat(),job_title,company,len(signals),probability,json.dumps(signals)))
def get_user_history(username):
    with sqlite3.connect(DB) as c:
        c.row_factory=sqlite3.Row
        rows=c.execute("SELECT * FROM analysis_history WHERE username=? ORDER BY id DESC",(username,)).fetchall()
    return [dict(r) for r in rows]
initialize_database()
