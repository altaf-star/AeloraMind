"""Entry point for the Aelora Mind AI microservice (FastAPI)."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import analyze, chat, journal, health


app = FastAPI(
    title="Aelora Mind AI Service",
    version="1.0.0",
    description=(
        "NLP microservice powering empathetic chat, sentiment/emotion analysis, "
        "crisis detection, and journal insights for Aelora Mind."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, tags=["health"])
app.include_router(analyze.router, tags=["analyze"])
app.include_router(chat.router, prefix="/chat", tags=["chat"])
app.include_router(journal.router, prefix="/journal", tags=["journal"])


@app.get("/")
def root():
    return {
        "name": "Aelora Mind AI",
        "version": "1.0.0",
        "llm_provider": settings.llm_provider,
    }
