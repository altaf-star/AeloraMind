"""Self-contained emotion detection.

Uses a curated subset of NRC-style emotion words. We intentionally avoid the
`nrclex` package because its setup.py declares `collections` (a stdlib module)
as a pip dependency, which breaks installation on modern pip.

The lexicon is small but covers the most common emotional vocabulary in
journal entries and chat messages. For higher accuracy, swap this for a
fine-tuned classifier later — the public interface (`detect_emotion`) stays
the same.
"""
from __future__ import annotations

import re
from collections import Counter
from typing import Dict, List

from app.models.schemas import EmotionResult


_EMOTION_WORDS: Dict[str, List[str]] = {
    "joy": [
        "happy", "happier", "happiness", "joy", "joyful", "delighted", "delight",
        "glad", "gleeful", "cheerful", "smile", "smiling", "laugh", "laughing",
        "excited", "excitement", "thrilled", "ecstatic", "content", "pleased",
        "grateful", "thankful", "love", "loved", "loving", "wonderful", "amazing",
        "great", "fantastic", "blessed", "proud", "celebrate", "celebrating",
    ],
    "sadness": [
        "sad", "sadder", "sadness", "unhappy", "depressed", "depression", "blue",
        "down", "low", "miserable", "heartbroken", "grief", "grieving", "mourning",
        "lonely", "loneliness", "alone", "isolated", "empty", "hollow", "numb",
        "hopeless", "helpless", "worthless", "useless", "tired", "exhausted",
        "drained", "cry", "crying", "tears", "weep", "weeping", "lost", "miss",
        "missing", "regret", "regrets",
    ],
    "fear": [
        "afraid", "scared", "frightened", "terrified", "fearful", "anxious",
        "anxiety", "nervous", "worried", "worry", "worrying", "panic", "panicked",
        "panicking", "stressed", "stress", "overwhelmed", "overwhelming", "tense",
        "uneasy", "dread", "dreading", "shaken", "trembling", "insecure",
        "vulnerable", "threatened", "uncertain",
    ],
    "anger": [
        "angry", "anger", "mad", "furious", "rage", "raging", "irritated",
        "irritating", "annoyed", "annoying", "frustrated", "frustrating",
        "frustration", "pissed", "resentful", "bitter", "hate", "hating",
        "hatred", "disgusted", "outraged", "fuming", "livid", "betrayed",
        "unfair", "infuriating",
    ],
    "surprise": [
        "surprised", "surprise", "shocked", "shocking", "astonished",
        "astonishing", "amazed", "amazing", "stunned", "speechless",
        "unexpected", "wow", "unbelievable", "sudden", "abrupt",
    ],
    "trust": [
        "trust", "trusted", "trusting", "safe", "secure", "supported",
        "support", "supportive", "comforted", "comforting", "reliable",
        "honest", "faithful", "loyal", "believed", "believing",
    ],
    "anticipation": [
        "anticipate", "anticipating", "anticipation", "looking forward",
        "hopeful", "hope", "hoping", "expect", "expecting", "eager",
        "eagerness", "ready", "prepared", "planning", "tomorrow", "soon",
    ],
    "disgust": [
        "disgust", "disgusted", "disgusting", "gross", "revolting",
        "repulsed", "nauseated", "sickened", "appalled", "ashamed",
        "shame", "humiliated", "embarrassed",
    ],
}


def _word_pattern(word: str) -> re.Pattern[str]:
    # Multi-word phrases need to be matched literally; single words use \b boundaries.
    if " " in word:
        return re.compile(re.escape(word), re.IGNORECASE)
    return re.compile(rf"\b{re.escape(word)}\b", re.IGNORECASE)


_COMPILED: Dict[str, List[re.Pattern[str]]] = {
    label: [_word_pattern(w) for w in words] for label, words in _EMOTION_WORDS.items()
}


def detect_emotion(text: str) -> EmotionResult:
    if not text or not text.strip():
        return EmotionResult(label="neutral", score=0.0)

    counts: Counter = Counter()
    for label, patterns in _COMPILED.items():
        hits = sum(1 for p in patterns if p.search(text))
        if hits:
            counts[label] = hits

    if not counts:
        return EmotionResult(label="neutral", score=0.0)

    label, hits = counts.most_common(1)[0]
    total = sum(counts.values())
    score = hits / total
    return EmotionResult(label=label, score=round(score, 4))
