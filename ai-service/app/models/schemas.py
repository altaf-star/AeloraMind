from typing import List, Literal, Optional
from pydantic import BaseModel, Field


CrisisLevel = Literal["none", "low", "moderate", "high"]
SentimentLabel = Literal["positive", "neutral", "negative"]


class SentimentResult(BaseModel):
    label: SentimentLabel
    score: float = Field(..., description="Compound polarity in [-1, 1]")


class EmotionResult(BaseModel):
    label: str
    score: float


class CrisisResult(BaseModel):
    level: CrisisLevel = "none"
    matched: List[str] = Field(default_factory=list)
    confidence: float = 0.0


class AnalyzeRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=8000)


class AnalyzeResponse(BaseModel):
    sentiment: SentimentResult
    emotion: EmotionResult
    intent: str
    crisis: CrisisResult


class ChatTurn(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    history: List[ChatTurn] = Field(default_factory=list)
    user_context: Optional[str] = None


class ChatResponse(BaseModel):
    reply: str
    follow_up_question: Optional[str] = Field(default=None, alias="followUpQuestion")
    emotion: str
    crisis: CrisisResult
    disclaimer: str

    model_config = {"populate_by_name": True}


class JournalRequest(BaseModel):
    content: str = Field(..., min_length=1, max_length=20_000)


class JournalResponse(BaseModel):
    emotion: str
    insights: List[str]
    themes: List[str]
