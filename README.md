# BriefReady

BriefReady turns client project requests into reviewable briefs without presenting guesses as requirements. It preserves the original request, verifies source quotes, separates explicit deliverables from proposals, and surfaces clarifying questions and scope notes.

## Run locally

Requirements: Node.js 22 and npm 10.9.9 (or compatible). Create a private environment file with a Gemini API key, then run:

```sh
npm ci
npm run dev
```

Set `GEMINI_API_KEY` in the server environment. Optionally set `GEMINI_MODEL`; it defaults to `gemini-3.5-flash-lite`. Never put these values in the frontend, a committed file, or a screenshot. The development server serves the app and API from one origin at port 3000. `GET /health` is the readiness endpoint.

## API

`POST /api/v1/generate` accepts `{ "request_text": "..." }` and returns a structured project brief. Requests must contain between 20 and 12,000 characters. Confirmed requirements and explicit deliverables are checked against exact source text; the server returns a generic provider error rather than leaking secrets or provider details. Generation is rate-limited.

## Production

The app is built with `npm run build` and served by the Node process on `PORT` (3000 by default). In managed hosting, add `GEMINI_API_KEY` as a protected production secret. The container health path is `/health`; no database, user account, or stored client request is needed.

The original Python FastAPI/Gemini integration remains available for local use: install `requirements.txt` in a Python virtual environment and run `uvicorn app.main:app --reload` from the repository root. Its `GEMINI_MODEL` default matches the Node service. The managed web runtime serves the same API contract from its Node server, so the production site does not depend on a separately hosted Python process.
