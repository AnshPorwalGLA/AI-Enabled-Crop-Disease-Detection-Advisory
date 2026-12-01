import sqlite3
from datetime import datetime, timezone
from .config import DB_PATH

def connect():
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    return con

def init_db():
    with connect() as con:
        con.execute('''CREATE TABLE IF NOT EXISTS scans (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            created_at TEXT NOT NULL,
            filename TEXT NOT NULL,
            crop TEXT NOT NULL,
            disease TEXT NOT NULL,
            confidence REAL NOT NULL,
            mode TEXT NOT NULL
        )''')
        con.commit()

def add_scan(filename, crop, disease, confidence, mode):
    with connect() as con:
        cur = con.execute(
            "INSERT INTO scans(created_at,filename,crop,disease,confidence,mode) VALUES(?,?,?,?,?,?)",
            (datetime.now(timezone.utc).isoformat(), filename, crop, disease, confidence, mode)
        )
        con.commit()
        return cur.lastrowid

def get_scans(limit=30):
    with connect() as con:
        rows = con.execute("SELECT * FROM scans ORDER BY id DESC LIMIT ?", (limit,)).fetchall()
        return [dict(row) for row in rows]
