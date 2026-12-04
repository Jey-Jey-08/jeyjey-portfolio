# Jey Jey — Portfolio ("Director's Cut")

React (Vite) frontend + Flask backend.

```
portfolio/
├── backend/
│   ├── app.py              Flask: content API, contact form, serves the built site
│   ├── requirements.txt
│   └── data/
│       ├── site.json       ← your name, tagline, about, process, contact links
│       └── projects.json   ← every project (featured = shows big on the homepage)
└── frontend/
    ├── public/media/       ← put your videos & images here
    └── src/                React code (pages, components, styles in index.css)
```

## Run it on your computer (Windows)

You need **Python** and **Node.js** installed. Open two terminals in the `portfolio` folder.

**Terminal 1 — backend**
```
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

**Terminal 2 — frontend**
```
cd frontend
npm install
npm run dev
```
Then open the link it prints (usually http://localhost:5173).

## Editing content (no code needed)

- **Text**: edit `backend/data/site.json` and `backend/data/projects.json`, then refresh.
- **Media**: drop files into `frontend/public/media/` using the paths in `projects.json`, e.g.
  - `media/showreel.mp4` (homepage background + "Play showreel")
  - `media/vaultleap/vaultleap-global.mp4`, `media/vaultleap/cover.jpg`
  - Anything missing shows a coloured placeholder, so nothing breaks.
- **Add a project**: copy a block in `projects.json`, change the `slug`, text and file paths.
  `"featured": true` = big on the homepage; `false` = in the Archive list.
- **Mark client vs spec**: `"kind": "Client"` or `"kind": "Spec"`.
- **Social links / CV**: fill the `url` fields in `site.json` (empty ones are hidden) and add `media/jey-jey-cv.pdf`.

Tip: keep web videos small. Export at 1080p, H.264 MP4, ideally under 15–20 MB each.

## Contact form email (optional)

Messages are always saved to `backend/data/messages.json`. To also get them by email,
create `backend/.env`:
```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=you@gmail.com
SMTP_PASS=your-gmail-app-password
CONTACT_TO=you@gmail.com
```
(For Gmail, create an "App password" in your Google account security settings.)

## Production build

```
cd frontend && npm run build
cd ../backend && python app.py
```
Flask now serves the whole site at http://localhost:5000.
For hosting, Render.com can run this as one Python web service
(build: `cd frontend && npm install && npm run build && cd ../backend && pip install -r requirements.txt`,
start: `cd backend && gunicorn app:app` — add `gunicorn` to requirements.txt).
