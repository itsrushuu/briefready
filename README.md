# BriefReady Backend (FastAPI + Gemini)

A standalone backend for the Team Nexus BriefReady hackathon project. It accepts a client's raw project request and returns a structured brief containing:

- Original request
- Confirmed requirements with exact source quotes
- Unclear wording and clarification needs
- Missing project decisions
- Deliverables, explicitly distinguishing requested items from proposals
- Questions to ask the client
- Scope caution notes

## Requirements

- Python 3.10+
- Google AI Studio Gemini API key
- Internet connection for Gemini requests

## Windows quick start

1. Extract this ZIP.
2. Open PowerShell in the extracted `briefready-backend` folder.
3. Create and activate a virtual environment:

   ```powershell
   py -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```

   If PowerShell blocks activation, run this for the current terminal only, then activate again:

   ```powershell
   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
   .\.venv\Scripts\Activate.ps1
   ```

4. Install dependencies:

   ```powershell
   python -m pip install --upgrade pip
   pip install -r requirements.txt
   ```

5. Copy `.env.example` to `.env`, then add your key from https://aistudio.google.com/apikey:

   ```env
   GEMINI_API_KEY=your_real_key_here
   GEMINI_MODEL=gemini-2.5-flash
   CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
   ```

   Keep `.env` private. Never commit it to GitHub or share screenshots containing the key.

6. Start the server:

   ```powershell
   uvicorn app.main:app --reload
   ```

7. Open http://127.0.0.1:8000/docs and try `POST /api/v1/generate`.

You can also double-click `run_windows.bat`; it creates a virtual environment, installs dependencies, creates `.env` from the example if missing, and starts the API after you add the key.

## API contract

### `GET /health`

```json
{"status":"healthy"}
```

### `POST /api/v1/generate`

Request:

```json
{
  "request_text": "I need an e-commerce website for my clothing brand. Customers should browse products and order online. I want payment integration and an admin panel."
}
```

Response shape:

```json
{
  "project_title": "Clothing Brand E-commerce Website",
  "project_summary": "An e-commerce website for a clothing brand with product browsing and online ordering.",
  "original_request": "...exact original text...",
  "confirmed_requirements": [
    {"requirement": "Customers can browse products", "source_quote": "browse products"}
  ],
  "unclear_items": [
    {"phrase": "payment integration", "why_unclear": "No payment provider or payment methods are specified.", "clarification_needed": "Which payment methods and gateway should be supported?"}
  ],
  "missing_decisions": [
    {"decision": "Shipping and delivery approach", "why_it_matters": "It affects checkout, operations, and integrations.", "suggested_options": ["Flat-rate shipping", "Courier integration", "Store pickup"]}
  ],
  "deliverables": [
    {"item": "Product browsing experience", "classification": "explicit", "basis": "The client asked customers to browse products."},
    {"item": "Order confirmation email", "classification": "proposed", "basis": "Suggested enhancement; not explicitly requested."}
  ],
  "client_questions": [
    {"question": "Which payment gateway should customers use?", "related_gap": "Payment integration", "priority": "high"}
  ],
  "caution_notes": []
}
```

The example is illustrative; Gemini generates the actual content. The backend validates the response against Pydantic models and checks that each confirmed requirement's source quote appears in the original request.

## Frontend integration

Default Vite origins are allowed. If your frontend runs on another origin, add it to `CORS_ORIGINS` in `.env` and restart the server.

Example JavaScript:

```js
const response = await fetch("http://127.0.0.1:8000/api/v1/generate", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ request_text: clientRequest })
});

const brief = await response.json();
if (!response.ok) throw new Error(brief.detail || "Brief generation failed");
```

## Project structure

```text
briefready-backend/
├── app/
│   ├── __init__.py
│   ├── ai_service.py
│   ├── main.py
│   └── schemas.py
├── tests/
├── .env.example
├── .gitignore
├── requirements.txt
├── run_windows.bat
└── README.md
```

## Important notes

- No database is required for this MVP; generated results are returned directly to the frontend.
- API keys are read from environment variables and are not included in the ZIP.
- The Gemini model name can be changed with `GEMINI_MODEL` if your AI Studio account does not have access to the default model.
- This is a local-testable integration package. Deploying the API requires hosting the backend separately and setting the same environment variables there.
