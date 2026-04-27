"""Journal-entry analysis: emotion, recurring themes, CBT-style insights."""
from __future__ import annotations

import re
from collections import Counter
from typing import List

from app.services.emotion import detect_emotion
from app.services.sentiment import analyze_sentiment


# Catch common cognitive distortions that CBT practitioners flag.
_DISTORTION_PATTERNS = {
    "all_or_nothing": [
        r"\b(always|never|every (time|day)|nothing ever|no one ever)\b",
    ],
    "catastrophizing": [
        r"\b(worst|disaster|ruin(ed)?|the end of|terrible|awful)\b",
    ],
    "self_blame": [
        r"\b(it'?s all my fault|i('?m| am) (such )?(a )?(failure|loser|worthless))\b",
    ],
    "mind_reading": [
        r"\b(they (must|probably) (think|hate|judge))\b",
    ],
    "should_statements": [
        r"\bi should( have)?\b",
        r"\bi must\b",
    ],
}

_DISTORTION_LABELS = {
    "all_or_nothing": "All-or-nothing thinking",
    "catastrophizing": "Catastrophizing",
    "self_blame": "Self-blame",
    "mind_reading": "Mind-reading",
    "should_statements": "'Should' statements",
}

_THEME_KEYWORDS = {
    "work": ["work", "job", "career", "boss", "deadline", "office", "exam", "study", "school", "college"],
    "relationships": ["partner", "boyfriend", "girlfriend", "spouse", "friend", "family", "mom", "dad", "parent"],
    "health": ["sleep", "tired", "sick", "pain", "headache", "body", "exercise"],
    "self_worth": ["worth", "enough", "fail", "failure", "stupid", "useless"],
    "future": ["future", "tomorrow", "next year", "what if", "uncertain"],
    "loss": ["lost", "miss", "grief", "gone", "died", "passed away"],
}


def _find_distortions(text: str) -> List[str]:
    found: List[str] = []
    for key, patterns in _DISTORTION_PATTERNS.items():
        if any(re.search(p, text, flags=re.IGNORECASE) for p in patterns):
            found.append(_DISTORTION_LABELS[key])
    return found


def _find_themes(text: str) -> List[str]:
    counter: Counter = Counter()
    lower = text.lower()
    for theme, words in _THEME_KEYWORDS.items():
        for w in words:
            if re.search(rf"\b{re.escape(w)}\b", lower):
                counter[theme] += 1
    return [t for t, _ in counter.most_common(3)]


def _build_insights(text: str, distortions: List[str], sentiment_label: str) -> List[str]:
    insights: List[str] = []

    if distortions:
        insights.append(
            "Some of your phrasing has the shape of "
            f"{', '.join(distortions[:2])}. Noticing these patterns is the first CBT step."
        )

    if sentiment_label == "negative":
        insights.append(
            "The overall tone leans heavy. A grounding exercise (5-4-3-2-1 senses) "
            "might help create a little space between you and the feeling."
        )
    elif sentiment_label == "positive":
        insights.append("There's real warmth in this entry — worth bookmarking for harder days.")

    word_count = len(text.split())
    if word_count > 250:
        insights.append("You wrote a lot today — that takes effort, and it shows you're processing.")

    if not insights:
        insights.append("Thanks for showing up to write today. Consistency matters more than length.")

    return insights


def analyze_journal(text: str) -> dict:
    sentiment = analyze_sentiment(text)
    emotion = detect_emotion(text)
    distortions = _find_distortions(text)
    themes = _find_themes(text)
    insights = _build_insights(text, distortions, sentiment.label)

    return {
        "emotion": emotion.label,
        "insights": insights,
        "themes": themes,
    }
