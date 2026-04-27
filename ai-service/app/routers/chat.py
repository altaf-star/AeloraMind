from fastapi import APIRouter

from app.models.schemas import ChatRequest, ChatResponse
from app.services.crisis_detector import detect_crisis
from app.services.emotion import detect_emotion
from app.services.intent import classify_intent
from app.services.llm import generate_reply, DISCLAIMER
from app.services.sentiment import analyze_sentiment

router = APIRouter()


@router.post("", response_model=ChatResponse)
def chat(payload: ChatRequest) -> ChatResponse:
    sentiment = analyze_sentiment(payload.message)
    emotion = detect_emotion(payload.message)
    intent = classify_intent(payload.message)
    crisis = detect_crisis(payload.message, sentiment)

    # Crisis intent overrides whatever the heuristic classifier picked.
    effective_intent = "crisis" if crisis.level in {"moderate", "high"} else intent

    reply, follow_up = generate_reply(
        message=payload.message,
        history=payload.history,
        intent=effective_intent,
        emotion=emotion.label,
        user_context=payload.user_context,
    )

    return ChatResponse(
        reply=reply,
        followUpQuestion=follow_up or None,
        emotion=emotion.label,
        crisis=crisis,
        disclaimer=DISCLAIMER,
    )
