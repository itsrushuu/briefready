import logging
import os

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.ai_service import generate_brief
from app.schemas import BriefResponse, GenerateBriefRequest

load_dotenv()
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("briefready")

app = FastAPI(
    title="BriefReady API",
    description="Turns vague client project requests into structured, evidence-based project briefs.",
    version="1.0.0",
)

origins_raw = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
allowed_origins = [origin.strip() for origin in origins_raw.split(",") if origin.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


@app.get("/", tags=["System"])
def home():
    return {"name": "BriefReady API", "status": "running", "docs": "/docs"}


@app.get("/health", tags=["System"])
def health():
    return {"status": "healthy"}


@app.post("/api/v1/generate", response_model=BriefResponse, tags=["Brief generation"])
def create_brief(payload: GenerateBriefRequest):
    try:
        return generate_brief(payload.request_text)
    except RuntimeError as exc:
        message = str(exc)
        status_code = 503 if "GEMINI_API_KEY" in message else 502
        raise HTTPException(status_code=status_code, detail=message) from exc
    except Exception as exc:  # Keep provider internals out of the public response.
        logger.exception("Brief generation failed")
        raise HTTPException(
            status_code=502,
            detail="Brief generation failed. Check the API key, model availability, network connection, and server logs.",
        ) from exc
