"""VADER-based sentiment analyzer (lightweight, no model download)."""
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

from app.models.schemas import SentimentResult

_analyzer = SentimentIntensityAnalyzer()


def analyze_sentiment(text: str) -> SentimentResult:
    scores = _analyzer.polarity_scores(text)
    compound = scores["compound"]
    if compound >= 0.2:
        label = "positive"
    elif compound <= -0.2:
        label = "negative"
    else:
        label = "neutral"
    return SentimentResult(label=label, score=round(compound, 4))
