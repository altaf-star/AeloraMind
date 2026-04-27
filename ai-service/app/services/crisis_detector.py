"""Crisis detection: combines a curated keyword lexicon with a sentiment-weighted
confidence score to produce a leveled assessment.

Levels:
    none      — no signal
    low       — sentiment is very negative but no explicit phrases
    moderate  — explicit but ambiguous phrases (e.g. "hopeless")
    high      — explicit suicidal / self-harm ideation
"""
import re
from typing import List, Tuple

from app.config import settings
from app.models.schemas import CrisisResult, SentimentResult


# Tiered lexicon — phrases in HIGH_RISK trump everything else.
HIGH_RISK = [
    "suicide", "kill myself", "kill me", "end my life", "ending my life",
    "want to die", "wanna die", "don't want to live", "dont want to live",
    "no reason to live", "take my own life", "end it all",
    "overdose", "cut myself", "cutting myself", "hang myself",
]

MODERATE_RISK = [
    "hopeless", "worthless", "self harm", "self-harm", "hurt myself",
    "give up on life", "can't go on", "cant go on", "i'm done", "im done",
    "nothing matters anymore", "everyone would be better off without me",
    "tired of living",
]

LOW_RISK = [
    "i'm tired", "im tired", "exhausted", "burned out", "burnt out",
    "lonely", "empty", "numb", "trapped",
]


def _build_pattern(phrases: List[str]) -> re.Pattern:
    escaped = [re.escape(p) for p in phrases]
    return re.compile("|".join(escaped), re.IGNORECASE)


_HIGH_PAT = _build_pattern(HIGH_RISK)
_MOD_PAT = _build_pattern(MODERATE_RISK)
_LOW_PAT = _build_pattern(LOW_RISK)


def _all_matches(pat: re.Pattern, text: str) -> List[str]:
    return [m.group(0).lower() for m in pat.finditer(text)]


def detect_crisis(text: str, sentiment: SentimentResult) -> CrisisResult:
    if not text or not text.strip():
        return CrisisResult(level="none", matched=[], confidence=0.0)

    high = _all_matches(_HIGH_PAT, text)
    moderate = _all_matches(_MOD_PAT, text)
    low = _all_matches(_LOW_PAT, text)

    matched = list(dict.fromkeys(high + moderate + low))

    level, confidence = _score(high, moderate, low, sentiment)
    return CrisisResult(level=level, matched=matched, confidence=round(confidence, 4))


def _score(
    high: List[str],
    moderate: List[str],
    low: List[str],
    sentiment: SentimentResult,
) -> Tuple[str, float]:
    # Sentiment-derived confidence boost: very negative sentiment lifts the score.
    sent_weight = max(0.0, -sentiment.score)  # 0..1

    if high:
        return "high", min(1.0, 0.9 + 0.05 * len(high) + 0.05 * sent_weight)

    if moderate:
        score = 0.55 + 0.1 * len(moderate) + 0.2 * sent_weight
        if score >= settings.crisis_threshold_high:
            return "high", min(score, 1.0)
        return "moderate", min(score, 1.0)

    if low or sent_weight > 0.6:
        score = 0.35 + 0.05 * len(low) + 0.3 * sent_weight
        if score >= settings.crisis_threshold_moderate:
            return "moderate", min(score, 1.0)
        return "low", min(score, 1.0)

    return "none", 0.0
