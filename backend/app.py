"""Jey Jey portfolio: Flask backend.

- GET  /api/site               site text (name, about, contact...)
- GET  /api/projects           all projects (?featured=1 for featured only)
- GET  /api/projects/<slug>    one project
- POST /api/contact            contact form -> saved to data/messages.json,
                               and emailed if SMTP settings are in .env
In production it also serves the built React site from ../frontend/dist.
"""
import json
import os
import re
import smtplib
from datetime import datetime, timezone
from email.message import EmailMessage
from pathlib import Path

from flask import Flask, abort, jsonify, request, send_from_directory

BASE = Path(__file__).resolve().parent
DATA = BASE / "data"
DIST = BASE.parent / "frontend" / "dist"

# Optional .env (KEY=VALUE lines) so you don't need extra packages.
env_file = BASE / ".env"
if env_file.exists():
    for line in env_file.read_text(encoding="utf-8").splitlines():
        if "=" in line and not line.strip().startswith("#"):
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())

app = Flask(__name__, static_folder=None)
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def load(name):
    with open(DATA / name, encoding="utf-8") as f:
        return json.load(f)


@app.get("/api/site")
def site():
    return jsonify(load("site.json"))


@app.get("/api/projects")
def projects():
    items = [p for p in load("projects.json") if not p.get("hidden")]
    if request.args.get("featured") == "1":
        items = [p for p in items if p.get("featured")]
    return jsonify(items)


@app.get("/api/projects/<slug>")
def project(slug):
    for p in load("projects.json"):
        if p["slug"] == slug:
            return jsonify(p)
    abort(404)


@app.post("/api/contact")
def contact():
    body = request.get_json(silent=True) or {}
    name = str(body.get("name", "")).strip()[:120]
    email = str(body.get("email", "")).strip()[:200]
    message = str(body.get("message", "")).strip()[:5000]
    if body.get("company"):  # hidden honeypot field: bots fill it, people don't
        return jsonify(ok=True)
    if not name or not EMAIL_RE.match(email) or len(message) < 5:
        return jsonify(ok=False, error="Please add your name, a valid email and a message."), 400

    entry = {"name": name, "email": email, "message": message,
             "at": datetime.now(timezone.utc).isoformat()}
    store = DATA / "messages.json"
    saved = json.loads(store.read_text(encoding="utf-8")) if store.exists() else []
    saved.append(entry)
    store.write_text(json.dumps(saved, indent=2), encoding="utf-8")

    send_email(entry)
    return jsonify(ok=True)


def send_email(entry):
    host, user, pw = os.getenv("SMTP_HOST"), os.getenv("SMTP_USER"), os.getenv("SMTP_PASS")
    if not (host and user and pw):
        return  # email not configured: message is still saved
    msg = EmailMessage()
    msg["Subject"] = f"Portfolio message from {entry['name']}"
    msg["From"] = user
    msg["To"] = os.getenv("CONTACT_TO", user)
    msg["Reply-To"] = entry["email"]
    msg.set_content(f"{entry['message']}\n\n- {entry['name']} <{entry['email']}>")
    try:
        with smtplib.SMTP_SSL(host, int(os.getenv("SMTP_PORT", "465"))) as s:
            s.login(user, pw)
            s.send_message(msg)
    except Exception as e:  # never break the form because email failed
        app.logger.warning("Email not sent: %s", e)


# ---- Serve the built React site (after `npm run build`) ----
@app.get("/", defaults={"path": ""})
@app.get("/<path:path>")
def frontend(path):
    if not DIST.exists():
        return "Run `npm run build` in /frontend, or use `npm run dev` while developing.", 200
    target = DIST / path
    if path and target.is_file():
        return send_from_directory(DIST, path)
    if "." in path.rsplit("/", 1)[-1]:
        abort(404)  # a missing file (e.g. a video not added yet), not a page
    return send_from_directory(DIST, "index.html")


if __name__ == "__main__":
    app.run(port=5000, debug=True)
