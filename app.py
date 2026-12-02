import io
import json
import os
import re
import sqlite3
import threading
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
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import HRFlowable, Paragraph, SimpleDocTemplate
from werkzeug.exceptions import HTTPException
from werkzeug.security import check_password_hash, generate_password_hash

from analyzer import analyze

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
)

SQLITE_TABLES = (
    """
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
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
)


POSTGRES_TABLES = (
    """
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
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
        finally:
            con.close()
        _db_backend = "postgres"
        _mysql_notice = None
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
                finally:
                    con.close()
            _db_backend = "mysql"
            _mysql_notice = None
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
        con.commit()
    finally:
        con.close()
    _db_backend = "sqlite"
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
    session["uid"] = q(
        "INSERT INTO users(name,email,password_hash) VALUES(%s,%s,%s)",
        (name, email, generate_password_hash(pw)),
    )
    return jsonify(name=name)


@app.post("/api/login")
def login():
    j = request.get_json(silent=True) or {}
    email = str(j.get("email") or "").strip().lower()
    pw = str(j.get("password") or "")
    u = q("SELECT * FROM users WHERE email=%s", (email,), one=True)
    if not u or not check_password_hash(u["password_hash"], pw):
        return jsonify(error="Email or password is incorrect."), 401
    session["uid"] = u["id"]
    return jsonify(name=u["name"])


@app.post("/api/logout")
def logout():
    session.clear()
    return jsonify(ok=True)


@app.get("/api/me")
@login_required
def me():
    u = q("SELECT name FROM users WHERE id=%s", (session["uid"],), one=True)
    if not u:
        session.clear()
        return jsonify(error="Please log in."), 401
    return jsonify(name=u["name"])


@app.get("/api/resumes")
@login_required
def list_resumes():
    rows = q("SELECT id,title,updated_at FROM resumes WHERE user_id=%s ORDER BY updated_at DESC", (session["uid"],))
    for r in rows:
        r["updated_at"] = str(r["updated_at"])
    return jsonify(rows)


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
    ink = colors.HexColor("#0f3d42")
    h1 = ParagraphStyle("h1", parent=ss["Title"], alignment=0, fontSize=22, textColor=ink, spaceAfter=2)
    h2 = ParagraphStyle("h2", parent=ss["Heading3"], textColor=ink, spaceBefore=10, spaceAfter=2)
    body = ParagraphStyle("b", parent=ss["BodyText"], fontSize=10, leading=14)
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
        pagesize=A4,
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
