"""Lightweight intent classifier — keyword heuristics keep the service runnable
without downloading a transformer model. Replace with a fine-tuned classifier
in production if higher accuracy is needed.
"""
import re
from typing import Dict, List

INTENT_LEXICON: Dict[str, List[str]] = {
    "vent": [
        r"\bi (just )?need to (vent|talk|get this out)\b",
        r"\bi('m| am) (so )?(frustrated|angry|upset|annoyed)\b",
    ],
    "seeking_advice": [
        r"\bwhat (should|do) i do\b",
        r"\bany advice\b",
        r"\bhow (do|can) i\b",
    ],
    "gratitude": [
        r"\bthank you\b",
        r"\bthanks\b",
        r"\bappreciate (you|that)\b",
    ],
    "celebration": [
        r"\bi (got|finally)\b",
        r"\bgood news\b",
        r"\bi('m| am) (proud|happy|excited)\b",
    ],
    "crisis": [
        r"\bsuicide\b",
        r"\bkill myself\b",
        r"\bwant to die\b",
        r"\bend my life\b",
    ],
    "anxious": [
        r"\bi('m| am) (anxious|worried|panic|nervous)\b",
        r"\bcan('?t) sleep\b",
    ],
    "lonely": [
        r"\bi (feel|am) (alone|lonely|isolated)\b",
        r"\bno one (cares|listens)\b",
    ],
    "reflection": [
        r"\bi('ve| have) been thinking\b",
        r"\bi realize(d)?\b",
    ],
}

_COMPILED = {k: [re.compile(p, re.IGNORECASE) for p in v] for k, v in INTENT_LEXICON.items()}


def classify_intent(text: str) -> str:
    if not text:
        return "general"
    for intent, patterns in _COMPILED.items():
        if any(p.search(text) for p in patterns):
            return intent
    return "general"
