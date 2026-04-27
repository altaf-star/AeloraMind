from fastapi import APIRouter

from app.models.schemas import JournalRequest, JournalResponse
from app.services.insights import analyze_journal

router = APIRouter()


@router.post("/insights", response_model=JournalResponse)
def journal_insights(payload: JournalRequest) -> JournalResponse:
    result = analyze_journal(payload.content)
    return JournalResponse(**result)
