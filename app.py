import base64
import hashlib
import hmac
import io
import json
import os
import re
import secrets
import smtplib
import sqlite3
import struct
import threading
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
import zipfile
from email.message import EmailMessage
from functools import wraps
from xml.sax.saxutils import escape

import pymysql
from flask import Flask, jsonify, request, send_file, session

try:
    import psycopg
    from psycopg.rows import dict_row
except ImportError:
    psycopg = None
    dict_row = None

try:
    import psycopg2
    from psycopg2.extras import RealDictCursor
except ImportError:
    psycopg2 = None
    RealDictCursor = None
from reportlab.graphics import renderSVG
from reportlab.graphics.barcode import qr
from reportlab.graphics.shapes import Drawing
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import HRFlowable, Paragraph, SimpleDocTemplate
from werkzeug.exceptions import HTTPException
from werkzeug.security import check_password_hash, generate_password_hash

from analyzer import analyze, find_skills

BASE_DIR = os.path.dirname(os.path.abspath(__file__))


def _load_env_file():
    """Load key=value pairs from .env if present without overriding existing env vars."""
    env_path = os.path.join(BASE_DIR, ".env")
    if not os.path.isfile(env_path):
        return
    with open(env_path, encoding="utf-8") as fh:
        for raw in fh:
            line = raw.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if key:
                os.environ.setdefault(key, val)


_load_env_file()

app = Flask(__name__, static_folder="static", static_url_path="")
app.secret_key = os.getenv("SECRET_KEY", "change-me-in-production")
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"

SQLITE_PATH = os.getenv("SQLITE_PATH", os.path.join(BASE_DIR, "resume_ai.db"))
_db_lock = threading.Lock()
_db_backend = None
_mysql_notice = None

MYSQL_TABLES = (
    """
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      auth_provider VARCHAR(32) NOT NULL DEFAULT 'local',
      totp_secret VARCHAR(64) NULL,
      totp_enabled TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS resumes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      title VARCHAR(120) NOT NULL,
      data LONGTEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS analyses (
      id INT AUTO_INCREMENT PRIMARY KEY,
      resume_id INT NOT NULL,
      job_title VARCHAR(120),
      score INT, coverage INT, similarity INT,
      matched LONGTEXT, missing LONGTEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS password_resets (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      token_hash VARCHAR(64) NOT NULL UNIQUE,
      expires_at BIGINT NOT NULL,
      used_at BIGINT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS resume_shares (
      id INT AUTO_INCREMENT PRIMARY KEY,
      resume_id INT NOT NULL UNIQUE,
      share_token VARCHAR(64) NOT NULL UNIQUE,
      is_public TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
    )
    """,
)

SQLITE_TABLES = (
    """
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      auth_provider TEXT NOT NULL DEFAULT 'local',
      totp_secret TEXT,
      totp_enabled INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS resumes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      data TEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS analyses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      resume_id INTEGER NOT NULL,
      job_title TEXT,
      score INTEGER, coverage INTEGER, similarity INTEGER,
      matched TEXT, missing TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS password_resets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at INTEGER NOT NULL,
      used_at INTEGER,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS resume_shares (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      resume_id INTEGER NOT NULL UNIQUE,
      share_token TEXT NOT NULL UNIQUE,
      is_public INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
    )
    """,
)


POSTGRES_TABLES = (
    """
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      auth_provider VARCHAR(32) NOT NULL DEFAULT 'local',
      totp_secret VARCHAR(64),
      totp_enabled INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS resumes (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title VARCHAR(120) NOT NULL,
      data TEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS analyses (
      id SERIAL PRIMARY KEY,
      resume_id INTEGER NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
      job_title VARCHAR(120),
      score INTEGER, coverage INTEGER, similarity INTEGER,
      matched TEXT, missing TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS password_resets (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash VARCHAR(64) NOT NULL UNIQUE,
      expires_at BIGINT NOT NULL,
      used_at BIGINT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS resume_shares (
      id SERIAL PRIMARY KEY,
      resume_id INTEGER NOT NULL UNIQUE REFERENCES resumes(id) ON DELETE CASCADE,
      share_token VARCHAR(64) NOT NULL UNIQUE,
      is_public INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """,
)


def _pg_dsn():
    url = os.getenv("DATABASE_URL", "").strip()
    if url:
        if url.startswith("postgres://"):
            url = "postgresql://" + url[len("postgres://"):]
        if "sslmode=" not in url and "localhost" not in url and "127.0.0.1" not in url:
            sep = "&" if "?" in url else "?"
            url = f"{url}{sep}sslmode=require"
        return url
    host = os.getenv("DB_HOST", "localhost")
    port = os.getenv("DB_PORT", "5432")
    user = os.getenv("DB_USER", "postgres")
    password = os.getenv("DB_PASSWORD", "")
    dbname = os.getenv("DB_NAME", "neondb")
    default_ssl = "prefer" if host in ("localhost", "127.0.0.1") else "require"
    sslmode = os.getenv("DB_SSLMODE", default_ssl)
    return f"postgresql://{user}:{password}@{host}:{port}/{dbname}?sslmode={sslmode}"


def _pg_connect():
    dsn = _pg_dsn()
    if psycopg is not None:
        return psycopg.connect(dsn, row_factory=dict_row, connect_timeout=10)
    if psycopg2 is not None:
        return psycopg2.connect(dsn, cursor_factory=RealDictCursor, connect_timeout=10)
    raise RuntimeError("PostgreSQL requires 'psycopg[binary]' or 'psycopg2-binary'. Run: pip install -r requirements.txt")


def _mysql_connect(database=None):
    kwargs = dict(
        host=os.getenv("DB_HOST", "localhost"),
        port=int(os.getenv("DB_PORT", "3306")),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", ""),
        cursorclass=pymysql.cursors.DictCursor,
        autocommit=True,
        connect_timeout=5,
    )
    if database:
        kwargs["database"] = database
    return pymysql.connect(**kwargs)


def _sqlite_connect():
    con = sqlite3.connect(SQLITE_PATH, timeout=15)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA foreign_keys = ON")
    return con


def _migrate_user_columns(con, backend):
    alters = (
        ("auth_provider", "VARCHAR(32) NOT NULL DEFAULT 'local'", "TEXT NOT NULL DEFAULT 'local'"),
        ("totp_secret", "VARCHAR(64) NULL", "TEXT"),
        ("totp_enabled", "TINYINT(1) NOT NULL DEFAULT 0", "INTEGER NOT NULL DEFAULT 0"),
    )
    for col, sql_type, sqlite_type in alters:
        try:
            if backend == "sqlite":
                con.execute(f"ALTER TABLE users ADD COLUMN {col} {sqlite_type}")
            elif backend == "postgres":
                pg_type = "INTEGER NOT NULL DEFAULT 0" if col == "totp_enabled" else ("VARCHAR(64)" if col == "totp_secret" else sql_type)
                with con.cursor() as cur:
                    cur.execute(f"ALTER TABLE users ADD COLUMN IF NOT EXISTS {col} {pg_type}")
            else:
                with con.cursor() as cur:
                    cur.execute(f"ALTER TABLE users ADD COLUMN {col} {sql_type}")
        except Exception:
            if backend == "postgres":
                con.rollback()


def _seed_default_user():
    demo_email = os.getenv("DEMO_USER_EMAIL", "demo@resumeforge.app").strip().lower()
    demo_pw = os.getenv("DEMO_USER_PASSWORD", "Demo@1234")
    if not demo_email or not demo_pw:
        return
    if not q("SELECT id FROM users WHERE email=%s", (demo_email,), one=True):
        q(
            "INSERT INTO users(name,email,password_hash,auth_provider) VALUES(%s,%s,%s,%s)",
            ("Demo User", demo_email, generate_password_hash(demo_pw), "local"),
        )


def init_db():
    """Initialize PostgreSQL (NeonDB/DATABASE_URL), MySQL, or local SQLite fallback."""
    global _db_backend, _mysql_notice
    mode = os.getenv("DB_BACKEND", "auto").strip().lower()
    db_url = os.getenv("DATABASE_URL", "").strip()
    use_postgres = mode in ("postgres", "postgresql") or (
        mode == "auto" and db_url.startswith(("postgres://", "postgresql://"))
    )

    if use_postgres:
        con = _pg_connect()
        try:
            with con.cursor() as cur:
                for ddl in POSTGRES_TABLES:
                    cur.execute(ddl)
            con.commit()
            _migrate_user_columns(con, "postgres")
            con.commit()
        finally:
            con.close()
        _db_backend = "postgres"
        _mysql_notice = None
        _seed_default_user()
        return _db_backend

    db_name = os.getenv("DB_NAME", "resume_ai")
    if not re.fullmatch(r"[A-Za-z0-9_$]+", db_name):
        raise ValueError("Invalid DB_NAME; use only letters, numbers, underscores, and $.")

    if mode in ("auto", "mysql"):
        try:
            try:
                con = _mysql_connect(database=db_name)
                try:
                    with con.cursor() as cur:
                        for ddl in MYSQL_TABLES:
                            cur.execute(ddl)
                    _migrate_user_columns(con, "mysql")
                finally:
                    con.close()
            except pymysql.err.OperationalError as op_err:
                if op_err.args and op_err.args[0] != 1049:
                    raise
                con = _mysql_connect()
                try:
                    with con.cursor() as cur:
                        cur.execute(f"CREATE DATABASE IF NOT EXISTS `{db_name}` CHARACTER SET utf8mb4")
                        cur.execute(f"USE `{db_name}`")
                        for ddl in MYSQL_TABLES:
                            cur.execute(ddl)
                    _migrate_user_columns(con, "mysql")
                finally:
                    con.close()
            _db_backend = "mysql"
            _mysql_notice = None
            _seed_default_user()
            return _db_backend
        except Exception as exc:
            _mysql_notice = f"{type(exc).__name__}: {exc}"
            if mode == "mysql":
                raise
            print(f"[DB] MySQL unavailable ({_mysql_notice}); falling back to SQLite at {SQLITE_PATH}")

    con = _sqlite_connect()
    try:
        for ddl in SQLITE_TABLES:
            con.execute(ddl)
        _migrate_user_columns(con, "sqlite")
        con.commit()
    finally:
        con.close()
    _db_backend = "sqlite"
    _seed_default_user()
    return _db_backend


def _ensure_db():
    if _db_backend is None:
        with _db_lock:
            if _db_backend is None:
                init_db()


def q(sql, args=(), one=False):
    _ensure_db()
    if _db_backend == "postgres":
        sql_clean = sql.lstrip()
        upper = sql_clean.upper()
        con = _pg_connect()
        try:
            with con.cursor() as cur:
                if upper.startswith("SELECT"):
                    cur.execute(sql_clean, args)
                    if one:
                        row = cur.fetchone()
                        return dict(row) if row is not None else None
                    return [dict(r) for r in cur.fetchall()]
                if upper.startswith("INSERT") and "RETURNING" not in upper:
                    cur.execute(f"{sql_clean} RETURNING id", args)
                    row = cur.fetchone()
                    con.commit()
                    return row["id"]
                cur.execute(sql_clean, args)
                con.commit()
                return cur.rowcount
        finally:
            con.close()

    if _db_backend == "sqlite":
        sqlite_sql = sql.replace("%s", "?")
        con = _sqlite_connect()
        try:
            cur = con.execute(sqlite_sql, args)
            if sqlite_sql.lstrip().upper().startswith("SELECT"):
                return dict(row) if one and (row := cur.fetchone()) is not None else (None if one else [dict(r) for r in cur.fetchall()])
            con.commit()
            return cur.lastrowid
        finally:
            con.close()

    con = _mysql_connect(database=os.getenv("DB_NAME", "resume_ai"))
    try:
        with con.cursor() as cur:
            cur.execute(sql, args)
            if sql.lstrip().upper().startswith("SELECT"):
                return cur.fetchone() if one else cur.fetchall()
            return cur.lastrowid
    finally:
        con.close()


def login_required(f):
    @wraps(f)
    def w(*a, **k):
        if "uid" not in session:
            return jsonify(error="Please log in."), 401
        return f(*a, **k)

    return w


def _safe_json_dict(raw):
    if isinstance(raw, dict):
        return raw
    try:
        parsed = json.loads(raw or "{}")
        return parsed if isinstance(parsed, dict) else {}
    except (TypeError, ValueError):
        return {}


def _resume_payload(j):
    if not isinstance(j, dict):
        return None, None, "Invalid request payload."
    title = str(j.get("title") or "Untitled resume").strip()[:120] or "Untitled resume"
    data = j.get("data", {})
    if data is None:
        data = {}
    if not isinstance(data, dict):
        return None, None, "Resume data must be a JSON object."
    return title, data, None


def own_resume(rid):
    r = q("SELECT * FROM resumes WHERE id=%s AND user_id=%s", (rid, session["uid"]), one=True)
    if r:
        r["data"] = _safe_json_dict(r.get("data"))
    return r


@app.route("/")
def index():
    return app.send_static_file("index.html")


@app.get("/api/health")
def health():
    _ensure_db()
    return jsonify(status="ok", database=_db_backend, mysql_fallback=_mysql_notice is not None)


def _generate_totp_secret():
    return base64.b32encode(secrets.token_bytes(20)).decode("ascii").rstrip("=")


def _totp_at(secret, counter):
    pad = "=" * ((8 - len(secret) % 8) % 8)
    key = base64.b32decode(secret.upper() + pad, casefold=True)
    msg = struct.pack(">Q", counter)
    digest = hmac.new(key, msg, hashlib.sha1).digest()
    offset = digest[-1] & 0x0F
    code_int = struct.unpack(">I", digest[offset : offset + 4])[0] & 0x7FFFFFFF
    return f"{code_int % 1_000_000:06d}"


def _verify_totp(secret, code):
    if not secret:
        return False
    cleaned = re.sub(r"\s+", "", str(code or ""))
    if not re.fullmatch(r"\d{6}", cleaned):
        return False
    now_step = int(time.time()) // 30
    return any(hmac.compare_digest(_totp_at(secret, now_step + drift), cleaned) for drift in (-1, 0, 1))


def _totp_qr_svg(email, secret):
    label = urllib.parse.quote(f"ResumeForge:{email}")
    issuer = urllib.parse.quote("ResumeForge")
    uri = f"otpauth://totp/{label}?secret={secret}&issuer={issuer}&digits=6&period=30"
    d = Drawing(160, 160)
    d.add(qr.QrCodeWidget(uri))
    svg_raw = renderSVG.drawToString(d)
    if isinstance(svg_raw, bytes):
        svg_raw = svg_raw.decode("utf-8", errors="ignore")
    return uri, svg_raw


@app.post("/api/register")
def register():
    j = request.get_json(silent=True) or {}
    name = str(j.get("name", "")).strip()[:100]
    email = str(j.get("email", "")).strip().lower()[:150]
    pw = str(j.get("password", ""))
    if not name or "@" not in email or "." not in email.split("@", 1)[-1] or len(pw) < 6:
        return jsonify(error="Enter a name, a valid email and a password of 6+ characters."), 400
    if q("SELECT id FROM users WHERE email=%s", (email,), one=True):
        return jsonify(error="This email is already registered."), 409
    session.pop("pending_2fa_uid", None)
    session["uid"] = q(
        "INSERT INTO users(name,email,password_hash,auth_provider) VALUES(%s,%s,%s,%s)",
        (name, email, generate_password_hash(pw), "local"),
    )
    return jsonify(name=name, email=email, totp_enabled=False)


@app.post("/api/login")
def login():
    j = request.get_json(silent=True) or {}
    email = str(j.get("email") or "").strip().lower()
    pw = str(j.get("password") or "")
    if "@" not in email or not pw:
        return jsonify(error="Enter both your email and password."), 400
    u = q("SELECT * FROM users WHERE email=%s", (email,), one=True)
    if not u or not check_password_hash(u["password_hash"], pw):
        return jsonify(error="Email or password is incorrect."), 401
    if u.get("totp_enabled") and u.get("totp_secret"):
        session.pop("uid", None)
        session["pending_2fa_uid"] = u["id"]
        return jsonify(
            ok=True,
            requires_2fa=True,
            email=u["email"],
            message="Password verified. Enter the 6-digit code from Google Authenticator.",
        )
    session.pop("pending_2fa_uid", None)
    session["uid"] = u["id"]
    return jsonify(name=u["name"], email=u["email"], totp_enabled=False)


@app.post("/api/login/2fa")
def login_2fa():
    uid = session.get("pending_2fa_uid")
    if not uid:
        return jsonify(error="Your sign-in session expired. Please sign in again."), 401
    j = request.get_json(silent=True) or {}
    code = str(j.get("code") or "").strip()
    u = q("SELECT * FROM users WHERE id=%s", (uid,), one=True)
    if not u or not u.get("totp_enabled") or not _verify_totp(u.get("totp_secret"), code):
        return jsonify(error="Invalid 6-digit Google Authenticator code."), 401
    session.pop("pending_2fa_uid", None)
    session["uid"] = u["id"]
    return jsonify(name=u["name"], email=u["email"], totp_enabled=True)


@app.post("/api/google-login")
def google_login():
    j = request.get_json(silent=True) or {}
    email = str(j.get("email") or "").strip().lower()[:150]
    pw = str(j.get("password") or "")
    name_in = str(j.get("name") or "").strip()[:100]
    if "@" not in email or "." not in email.split("@", 1)[-1] or len(pw) < 6:
        return jsonify(error="Enter a valid Google email address and a password of 6+ characters."), 400
    u = q("SELECT * FROM users WHERE email=%s", (email,), one=True)
    if u:
        if not check_password_hash(u["password_hash"], pw):
            return jsonify(error="Incorrect password for this Google account. Use Forgot password? to reset it."), 401
    else:
        derived_name = name_in or email.split("@", 1)[0].replace(".", " ").replace("_", " ").title()[:100] or "Google User"
        uid = q(
            "INSERT INTO users(name,email,password_hash,auth_provider) VALUES(%s,%s,%s,%s)",
            (derived_name, email, generate_password_hash(pw), "google"),
        )
        u = q("SELECT * FROM users WHERE id=%s", (uid,), one=True)
    if u.get("totp_enabled") and u.get("totp_secret"):
        session.pop("uid", None)
        session["pending_2fa_uid"] = u["id"]
        return jsonify(
            ok=True,
            requires_2fa=True,
            email=u["email"],
            message="Google credentials verified. Enter your 6-digit Google Authenticator code.",
        )
    session.pop("pending_2fa_uid", None)
    session["uid"] = u["id"]
    return jsonify(name=u["name"], email=u["email"], totp_enabled=False)


@app.post("/api/logout")
def logout():
    session.clear()
    return jsonify(ok=True)


@app.get("/api/me")
@login_required
def me():
    u = q("SELECT name, email, totp_enabled FROM users WHERE id=%s", (session["uid"],), one=True)
    if not u:
        session.clear()
        return jsonify(error="Please log in."), 401
    return jsonify(name=u["name"], email=u["email"], totp_enabled=bool(u.get("totp_enabled")))


@app.get("/api/2fa/status")
@login_required
def twofa_status():
    u = q("SELECT email, totp_enabled FROM users WHERE id=%s", (session["uid"],), one=True)
    if not u:
        return jsonify(error="User not found."), 404
    return jsonify(enabled=bool(u.get("totp_enabled")), email=u["email"])


@app.post("/api/2fa/setup")
@login_required
def twofa_setup():
    u = q("SELECT email FROM users WHERE id=%s", (session["uid"],), one=True)
    if not u:
        return jsonify(error="User not found."), 404
    secret = _generate_totp_secret()
    session["pending_totp_secret"] = secret
    uri, svg = _totp_qr_svg(u["email"], secret)
    return jsonify(secret=secret, otpauth_uri=uri, qr_svg=svg)


@app.post("/api/2fa/enable")
@login_required
def twofa_enable():
    secret = session.get("pending_totp_secret")
    if not secret:
        return jsonify(error="Start Authenticator setup first."), 400
    j = request.get_json(silent=True) or {}
    code = str(j.get("code") or "").strip()
    if not _verify_totp(secret, code):
        return jsonify(error="The 6-digit code did not match. Please check Google Authenticator and try again."), 400
    q("UPDATE users SET totp_secret=%s, totp_enabled=1 WHERE id=%s", (secret, session["uid"]))
    session.pop("pending_totp_secret", None)
    return jsonify(ok=True, enabled=True, message="Google Authenticator 2FA is now enabled on your account.")


@app.post("/api/2fa/disable")
@login_required
def twofa_disable():
    j = request.get_json(silent=True) or {}
    pw = str(j.get("password") or "")
    code = str(j.get("code") or "").strip()
    u = q("SELECT password_hash, totp_secret FROM users WHERE id=%s", (session["uid"],), one=True)
    if not u:
        return jsonify(error="User not found."), 404
    if not ((pw and check_password_hash(u["password_hash"], pw)) or _verify_totp(u.get("totp_secret"), code)):
        return jsonify(error="Enter your current password or a valid 6-digit Authenticator code to disable 2FA."), 401
    q("UPDATE users SET totp_secret=NULL, totp_enabled=0 WHERE id=%s", (session["uid"],))
    return jsonify(ok=True, enabled=False, message="Google Authenticator 2FA has been disabled.")


RESET_TOKEN_TTL_SECONDS = 15 * 60


def _hash_reset_token(token):
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def _valid_reset_record(token):
    if not token:
        return None
    row = q("SELECT * FROM password_resets WHERE token_hash=%s", (_hash_reset_token(token),), one=True)
    if not row:
        return None
    if row.get("used_at") is not None or int(row["expires_at"]) < int(time.time()):
        return None
    return row


def _send_reset_email(recipient, reset_url):
    resend_key = os.getenv("RESEND_API_KEY", "").strip()
    if resend_key:
        try:
            payload = json.dumps(
                {
                    "from": os.getenv("RESEND_FROM", "ResumeForge <onboarding@resend.dev>").strip(),
                    "to": [recipient],
                    "subject": "ResumeForge Password Reset",
                    "text": f"Reset your ResumeForge password using the link below (valid for 15 minutes):\n\n{reset_url}\n",
                }
            ).encode("utf-8")
            req = urllib.request.Request(
                "https://api.resend.com/emails",
                data=payload,
                headers={"Authorization": f"Bearer {resend_key}", "Content-Type": "application/json"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=10) as resp:
                if 200 <= resp.status < 300:
                    return "email", None
        except Exception as exc:
            print(f"[ResumeForge][Resend Error] {exc}", flush=True)

    smtp_host = os.getenv("SMTP_HOST", "").strip()
    if smtp_host:
        try:
            smtp_port = int(os.getenv("SMTP_PORT", "587"))
            smtp_user = os.getenv("SMTP_USER", "").strip()
            smtp_pass = os.getenv("SMTP_PASS", "").strip()
            smtp_from = os.getenv("SMTP_FROM", smtp_user or "noreply@resumeforge.local").strip()
            msg = EmailMessage()
            msg["Subject"] = "ResumeForge Password Reset"
            msg["From"] = smtp_from
            msg["To"] = recipient
            msg.set_content(
                f"Reset your ResumeForge password using the link below (valid for 15 minutes):\n\n{reset_url}\n"
            )
            with smtplib.SMTP(smtp_host, smtp_port, timeout=10) as server:
                server.starttls()
                if smtp_user:
                    server.login(smtp_user, smtp_pass)
                server.send_message(msg)
            return "email", None
        except Exception as exc:
            print(f"[ResumeForge][SMTP Error] {exc}", flush=True)

    print(f"[ResumeForge][Password Reset] To: {recipient} | Link (valid 15m): {reset_url}", flush=True)
    return "preview", None


@app.post("/api/forgot-password")
def forgot_password():
    j = request.get_json(silent=True) or {}
    email = str(j.get("email") or "").strip().lower()[:150]
    if "@" not in email or "." not in email.split("@", 1)[-1]:
        return jsonify(error="Enter a valid email address."), 400
    u = q("SELECT id, email FROM users WHERE email=%s", (email,), one=True)
    if not u:
        return jsonify(error="No registered account was found with this email address. Please sign up first."), 404
    now = int(time.time())
    q("UPDATE password_resets SET used_at=%s WHERE user_id=%s AND used_at IS NULL", (now, u["id"]))
    token = secrets.token_urlsafe(32)
    q(
        "INSERT INTO password_resets(user_id, token_hash, expires_at) VALUES(%s,%s,%s)",
        (u["id"], _hash_reset_token(token), now + RESET_TOKEN_TTL_SECONDS),
    )
    reset_url = f"{request.host_url.rstrip('/')}/?reset_token={token}"
    delivery, _ = _send_reset_email(u["email"], reset_url)
    if delivery == "email":
        return jsonify(
            ok=True,
            delivery="email",
            message=f"A password reset link has been sent to {u['email']}. Please check your inbox (valid for 15 minutes).",
        )
    return jsonify(
        ok=True,
        delivery="preview",
        reset_url=reset_url,
        message=f"Reset link generated for {u['email']} (valid 15 minutes). Click below to reset your password:",
    )


@app.get("/api/reset-password/validate")
def validate_reset_token():
    token = str(request.args.get("token") or "").strip()
    if not _valid_reset_record(token):
        return jsonify(valid=False, error="This password reset link is invalid or has expired."), 400
    return jsonify(valid=True)


@app.post("/api/reset-password")
def reset_password():
    j = request.get_json(silent=True) or {}
    token = str(j.get("token") or "").strip()
    pw = str(j.get("password") or "")
    if len(pw) < 6:
        return jsonify(error="Password must be at least 6 characters."), 400
    row = _valid_reset_record(token)
    if not row:
        return jsonify(error="This password reset link is invalid or has expired."), 400
    now = int(time.time())
    q("UPDATE users SET password_hash=%s WHERE id=%s", (generate_password_hash(pw), row["user_id"]))
    q("UPDATE password_resets SET used_at=%s WHERE user_id=%s AND used_at IS NULL", (now, row["user_id"]))
    return jsonify(ok=True, message="Your password has been updated. You can now log in.")


@app.get("/api/resumes")
@login_required
def list_resumes():
    rows = q(
        """
        SELECT r.id, r.title, r.data, r.updated_at, s.share_token, s.is_public
        FROM resumes r
        LEFT JOIN resume_shares s ON s.resume_id = r.id
        WHERE r.user_id=%s
        ORDER BY r.updated_at DESC
        """,
        (session["uid"],),
    )
    out = []
    for r in rows:
        data = _safe_json_dict(r.get("data"))
        style = data.get("_style") if isinstance(data.get("_style"), dict) else {}
        out.append(
            {
                "id": r["id"],
                "title": r["title"],
                "updated_at": str(r["updated_at"]),
                "template": style.get("template") or "wps-executive",
                "accent_color": style.get("accent_color") or "#0f3d42",
                "name": data.get("name") or "",
                "is_public": bool(r.get("is_public")),
                "share_token": r.get("share_token") or None,
            }
        )
    return jsonify(out)


@app.post("/api/resumes")
@login_required
def create_resume():
    j = request.get_json(silent=True) or {}
    title, data, err = _resume_payload(j)
    if err:
        return jsonify(error=err), 400
    rid = q(
        "INSERT INTO resumes(user_id,title,data) VALUES(%s,%s,%s)",
        (session["uid"], title, json.dumps(data)),
    )
    return jsonify(id=rid)


@app.get("/api/resumes/<int:rid>")
@login_required
def get_resume(rid):
    r = own_resume(rid)
    if not r:
        return jsonify(error="Not found."), 404
    return jsonify(id=r["id"], title=r["title"], data=r["data"])


@app.put("/api/resumes/<int:rid>")
@login_required
def update_resume(rid):
    if not own_resume(rid):
        return jsonify(error="Not found."), 404
    j = request.get_json(silent=True) or {}
    title, data, err = _resume_payload(j)
    if err:
        return jsonify(error=err), 400
    q(
        "UPDATE resumes SET title=%s,data=%s,updated_at=CURRENT_TIMESTAMP WHERE id=%s",
        (title, json.dumps(data), rid),
    )
    return jsonify(ok=True)


@app.delete("/api/resumes/<int:rid>")
@login_required
def delete_resume(rid):
    if not own_resume(rid):
        return jsonify(error="Not found."), 404
    q("DELETE FROM resumes WHERE id=%s", (rid,))
    return jsonify(ok=True)


@app.post("/api/resumes/<int:rid>/duplicate")
@login_required
def duplicate_resume(rid):
    r = own_resume(rid)
    if not r:
        return jsonify(error="Not found."), 404
    new_title = f"{r['title'][:112]} (Copy)"
    new_id = q(
        "INSERT INTO resumes(user_id,title,data) VALUES(%s,%s,%s)",
        (session["uid"], new_title, json.dumps(r["data"])),
    )
    return jsonify(id=new_id, title=new_title)


@app.get("/api/resumes/<int:rid>/share")
@login_required
def get_share(rid):
    if not own_resume(rid):
        return jsonify(error="Not found."), 404
    row = q("SELECT share_token, is_public FROM resume_shares WHERE resume_id=%s", (rid,), one=True)
    if not row:
        return jsonify(is_public=False, share_token=None, share_url=None)
    token = row["share_token"]
    return jsonify(
        is_public=bool(row["is_public"]),
        share_token=token,
        share_url=f"{request.host_url.rstrip('/')}/?share={token}",
    )


@app.post("/api/resumes/<int:rid>/share")
@login_required
def update_share(rid):
    if not own_resume(rid):
        return jsonify(error="Not found."), 404
    j = request.get_json(silent=True) or {}
    is_public = 1 if j.get("is_public") else 0
    row = q("SELECT share_token FROM resume_shares WHERE resume_id=%s", (rid,), one=True)
    if row:
        token = row["share_token"]
        q("UPDATE resume_shares SET is_public=%s WHERE resume_id=%s", (is_public, rid))
    else:
        token = secrets.token_urlsafe(16)
        q(
            "INSERT INTO resume_shares(resume_id, share_token, is_public) VALUES(%s,%s,%s)",
            (rid, token, is_public),
        )
    return jsonify(
        is_public=bool(is_public),
        share_token=token,
        share_url=f"{request.host_url.rstrip('/')}/?share={token}",
    )


@app.get("/api/public/resumes/<token>")
def get_public_resume(token):
    row = q(
        """
        SELECT r.title, r.data, r.updated_at, s.is_public
        FROM resume_shares s
        JOIN resumes r ON r.id = s.resume_id
        WHERE s.share_token=%s
        """,
        (token,),
        one=True,
    )
    if not row or not row.get("is_public"):
        return jsonify(error="This shared resume is private or does not exist."), 404
    return jsonify(
        title=row["title"],
        data=_safe_json_dict(row.get("data")),
        updated_at=str(row["updated_at"]),
    )


@app.post("/api/analyze")
def analyze_guest_or_standalone():
    j = request.get_json(silent=True) or {}
    jd = str(j.get("job_description") or "").strip()
    if len(jd) < 20:
        return jsonify(error="Paste the job description first (at least 20 characters)."), 400
    payload_data = j.get("data")
    if not isinstance(payload_data, dict):
        return jsonify(error="Resume or CV data is required."), 400
    return jsonify(analyze(payload_data, jd))


def _extract_uploaded_text(file_storage):
    filename = (file_storage.filename or "").lower()
    raw = file_storage.read(5 * 1024 * 1024 + 1)
    if len(raw) > 5 * 1024 * 1024:
        raise ValueError("File is too large (max 5 MB).")
    if filename.endswith((".txt", ".md")):
        return raw.decode("utf-8", errors="ignore")
    if filename.endswith(".docx"):
        try:
            with zipfile.ZipFile(io.BytesIO(raw)) as zf:
                xml_bytes = zf.read("word/document.xml")
            root = ET.fromstring(xml_bytes)
            return " ".join(t.text for t in root.iter() if t.tag.endswith("}t") and t.text)
        except Exception as exc:
            raise ValueError("Could not read DOCX file.") from exc
    if filename.endswith(".pdf"):
        try:
            from pypdf import PdfReader
        except ImportError as exc:
            raise ValueError("PDF parsing library (pypdf) is not installed.") from exc
        try:
            reader = PdfReader(io.BytesIO(raw))
            return "\n".join((page.extract_text() or "") for page in reader.pages)
        except Exception as exc:
            raise ValueError("Could not read PDF file.") from exc
    raise ValueError("Unsupported file type. Upload a .pdf, .docx, .txt, or .md file.")


@app.post("/api/analyze-file")
def analyze_uploaded_file():
    jd = str(request.form.get("job_description") or "").strip()
    if len(jd) < 20:
        return jsonify(error="Paste the job description first (at least 20 characters)."), 400
    f = request.files.get("file")
    if not f or not f.filename:
        return jsonify(error="Choose a resume or CV file to upload."), 400
    try:
        text = _extract_uploaded_text(f).strip()
    except ValueError as exc:
        return jsonify(error=str(exc)), 400
    if len(text) < 15:
        return jsonify(error="Could not extract enough text from this file. Try a text-based PDF, DOCX, or TXT."), 400
    res = analyze({"objective": text, "experience": text, "skills": text}, jd)
    res["filename"] = f.filename
    return jsonify(res)


@app.post("/api/toco/check-file")
def toco_check_uploaded_file():
    f = request.files.get("file")
    if not f or not f.filename:
        return jsonify(error="Please choose a resume or CV file (.pdf, .docx, .txt, .md)."), 400
    try:
        text = _extract_uploaded_text(f).strip()
    except ValueError as exc:
        return jsonify(error=str(exc)), 400
    if len(text) < 20:
        return jsonify(error="This file appears empty or image-only (scanned PDF). Please upload a text-based PDF, DOCX, or TXT file."), 400

    low = text.lower()
    words = len(text.split())
    errors = []
    strengths = []
    suggestions = []

    has_email = bool(re.search(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", text))
    has_phone = bool(re.search(r"(?:\+?\d[\d\s\-()]{7,}\d)", text))
    if not has_email:
        errors.append("No email address was detected—recruiters need a clear email at the top.")
    else:
        strengths.append("Contact email is clearly present.")
    if not has_phone:
        errors.append("No phone number was detected—consider adding a reachable phone number.")

    if not re.search(r"\b(education|university|college|b\.?s\.?|b\.?tech|m\.?s\.?|ph\.?d|degree)\b", low):
        errors.append("Missing an Education section or degree details.")
    else:
        strengths.append("Education details are included.")

    if not re.search(r"\b(experience|employment|work history|intern|projects?)\b", low):
        errors.append("No Experience or Projects section detected—add projects or roles to show hands-on impact.")
    else:
        strengths.append("Includes practical Experience or Projects.")

    if not re.search(r"\d", text):
        errors.append("No measurable metrics (%, numbers, users, timelines) found—try adding 2–3 quantified results.")
    else:
        strengths.append("Good use of numbers/metrics to quantify results.")

    if words < 90:
        errors.append(f"Very short content ({words} words)—expanding bullet points with impact will strengthen it.")
    elif words > 1100:
        suggestions.append(f"Quite detailed ({words} words)—for a standard resume, consider trimming older items to keep it crisp.")
    else:
        strengths.append(f"Clean, readable length (~{words} words).")

    if re.search(r"references available upon request|objective:\s*to obtain a challenging", low):
        suggestions.append("Gently remove outdated filler like 'References available upon request' or generic objective phrasing.")

    skills = sorted(find_skills(text))
    if len(skills) < 4:
        suggestions.append("Add a clear Skills section with 6–10 role-specific technical or core skills for ATS matching.")
    else:
        strengths.append(f"Detected {len(skills)} recognized skills ({', '.join(skills[:6])}{'…' if len(skills) > 6 else ''}).")

    return jsonify(
        ok=True,
        filename=f.filename,
        word_count=words,
        skills=skills,
        errors=errors,
        strengths=strengths,
        suggestions=suggestions,
        text_excerpt=text[:1500],
    )


@app.post("/api/resumes/<int:rid>/analyze")
@login_required
def run_analysis(rid):
    r = own_resume(rid)
    if not r:
        return jsonify(error="Not found."), 404
    j = request.get_json(silent=True) or {}
    jd = str(j.get("job_description") or "").strip()
    if len(jd) < 20:
        return jsonify(error="Paste the job description first."), 400
    payload_data = j.get("data")
    resume_data = payload_data if isinstance(payload_data, dict) else r["data"]
    res = analyze(resume_data, jd)
    q(
        "INSERT INTO analyses(resume_id,job_title,score,coverage,similarity,matched,missing) VALUES(%s,%s,%s,%s,%s,%s,%s)",
        (
            rid,
            str(j.get("job_title") or "")[:120],
            res["score"],
            res["coverage"],
            res["similarity"],
            json.dumps(res["matched"]),
            json.dumps(res["missing"]),
        ),
    )
    return jsonify(res)


@app.get("/api/resumes/<int:rid>/history")
@login_required
def history(rid):
    if not own_resume(rid):
        return jsonify(error="Not found."), 404
    rows = q(
        "SELECT job_title,score,coverage,similarity,created_at FROM analyses WHERE resume_id=%s ORDER BY id DESC LIMIT 10",
        (rid,),
    )
    for r in rows:
        r["created_at"] = str(r["created_at"])
    return jsonify(rows)


@app.get("/api/resumes/<int:rid>/pdf")
@login_required
def pdf(rid):
    r = own_resume(rid)
    if not r:
        return jsonify(error="Not found."), 404
    d, ss = r["data"], getSampleStyleSheet()
    style_cfg = d.get("_style") if isinstance(d.get("_style"), dict) else {}
    raw_color = str(style_cfg.get("accent_color") or "#0f3d42")
    if not re.fullmatch(r"#[0-9a-fA-F]{6}", raw_color):
        raw_color = "#0f3d42"
    ink = colors.HexColor(raw_color)
    font_choice = str(style_cfg.get("font") or "sans").lower()
    font_name = "Times-Roman" if font_choice == "serif" else "Helvetica"
    font_bold = "Times-Bold" if font_choice == "serif" else "Helvetica-Bold"
    page_sz = letter if str(style_cfg.get("page_size") or "A4").lower() == "letter" else A4
    h1 = ParagraphStyle("h1", parent=ss["Title"], alignment=0, fontName=font_bold, fontSize=22, textColor=ink, spaceAfter=2)
    h2 = ParagraphStyle("h2", parent=ss["Heading3"], fontName=font_bold, textColor=ink, spaceBefore=10, spaceAfter=2)
    body = ParagraphStyle("b", parent=ss["BodyText"], fontName=font_name, fontSize=10, leading=14)
    story = [Paragraph(escape(str(d.get("name") or "Your Name")), h1)]
    contact = " | ".join(escape(str(d[k])) for k in ("email", "phone", "location", "links") if d.get(k))
    if contact:
        story.append(Paragraph(contact, body))
    story.append(HRFlowable(width="100%", color=ink, spaceBefore=4))
    sections = [
        ("Objective", "objective"),
        ("Education", "education"),
        ("Skills", "skills"),
        ("Projects", "projects"),
        ("Experience", "experience"),
        ("Certifications", "certifications"),
    ]
    for title, key in sections:
        txt = str(d.get(key) or "").strip()
        if not txt:
            continue
        story.append(Paragraph(title, h2))
        if key in ("objective", "skills"):
            story.append(Paragraph(escape(txt).replace("\n", "<br/>"), body))
        else:
            for line in txt.splitlines():
                if line.strip():
                    story.append(Paragraph("&bull; " + escape(line.strip()), body))
    buf = io.BytesIO()
    SimpleDocTemplate(
        buf,
        pagesize=page_sz,
        leftMargin=18 * mm,
        rightMargin=18 * mm,
        topMargin=16 * mm,
        bottomMargin=16 * mm,
    ).build(story)
    buf.seek(0)
    safe_name = re.sub(r"[^A-Za-z0-9._-]+", "_", (r["title"] or "resume").strip()).strip("_") or "resume"
    return send_file(
        buf,
        mimetype="application/pdf",
        as_attachment=True,
        download_name=f"{safe_name}.pdf",
    )


@app.errorhandler(HTTPException)
def handle_http_error(err):
    if request.path.startswith("/api/"):
        return jsonify(error=err.description or "Request failed."), err.code
    return err


@app.errorhandler(Exception)
def handle_unexpected_error(err):
    app.logger.exception("Unhandled error on %s", request.path)
    if request.path.startswith("/api/"):
        return jsonify(error="Internal server error."), 500
    raise err


if __name__ == "__main__":
    backend = init_db()
    host = os.getenv("HOST", "127.0.0.1")
    port = int(os.getenv("PORT", "5000"))
    debug = os.getenv("FLASK_DEBUG", "1") == "1"
    print(f"[ResumeForge] Database backend: {backend} | Listening on http://{host}:{port}")
    app.run(host=host, port=port, debug=debug)
