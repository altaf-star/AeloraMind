from fastapi import APIRouter

from app.models.schemas import AnalyzeRequest, AnalyzeResponse
from app.services.crisis_detector import detect_crisis
from app.services.emotion import detect_emotion
from app.services.intent import classify_intent
from app.services.sentiment import analyze_sentiment

router = APIRouter()


@router.post("/analyze", response_model=AnalyzeResponse)
def analyze(payload: AnalyzeRequest) -> AnalyzeResponse:
    sentiment = analyze_sentiment(payload.text)
    emotion = detect_emotion(payload.text)
    intent = classify_intent(payload.text)
    crisis = detect_crisis(payload.text, sentiment)
    return AnalyzeResponse(
        sentiment=sentiment,
        emotion=emotion,
        intent=intent,
        crisis=crisis,
    )
