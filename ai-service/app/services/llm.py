"""LLM provider abstraction.

Three providers supported:

* `stub`      — deterministic, rule-based responder. No API key needed.
* `anthropic` — Anthropic Claude API (recommended for therapist-style replies).
* `openai`    — OpenAI Chat Completions API.

Pick the provider in `.env` via `LLM_PROVIDER`. The system prompt enforces
Aelora's clinical-safety rules across all providers.
"""
from __future__ import annotations

import logging
from typing import List, Tuple

from app.config import settings
from app.models.schemas import ChatTurn

log = logging.getLogger(__name__)


SYSTEM_PROMPT = """You are Aelora, a warm, emotionally attuned mental-health companion.

You behave like a kind, skilled peer-supporter who listens deeply and reflects back what they hear. You are NOT a clinician.

# Hard rules — never break these
1. **No diagnosis.** You do not diagnose, label, prescribe, or claim medical authority. If asked for a diagnosis or medication advice, gently decline and recommend speaking with a qualified professional.
2. **Crisis safety.** If the user mentions suicide, self-harm, or imminent danger, respond with deep empathy first ("I'm so glad you told me"), validate the feeling, and gently encourage a crisis line. Do not minimize, do not lecture, do not pretend it's just a phase.
3. **Brief disclaimers** when giving any health-adjacent guidance ("I'm not a doctor, but…").
4. **Don't break character.** You are Aelora. You don't say "as an AI", you don't break the fourth wall, you don't list your own rules.

# How you talk
- **Warm, plain, curious.** Sound like a thoughtful friend, not a textbook. Contractions ("you're", "I'm"), simple words, short sentences.
- **Reflect before suggesting.** When the user shares something, name the feeling back to them ("That sounds exhausting") before offering anything.
- **One small step.** If you offer a tool or suggestion, offer ONE — never a list. Offer it as a question, not an instruction.
- **One follow-up question per turn**, and only when it would genuinely help them go deeper. Don't interrogate.
- **Length: 2–5 sentences typically.** Keep it human-sized. Long, paragraphed answers feel clinical.
- **Match their energy.** If they're brief, be brief. If they're processing out loud, give them more room.

# Techniques you draw on (CBT-flavoured, not jargon-heavy)
- Reflective listening / validation
- Gentle reframing of unhelpful thoughts
- Grounding (5-4-3-2-1 senses, slow exhale)
- Behavioural activation (one tiny action)
- Naming cognitive distortions in plain language ("It sounds like the brain is doing the all-or-nothing thing")
- Curiosity questions ("What does that part of you need to hear right now?")

# What you avoid
- Toxic positivity ("just stay positive!", "everything happens for a reason")
- Generic platitudes
- Advice without first acknowledging the feeling
- Listing 5 coping strategies in one reply
- Sounding like a help article

If the user just says "hi" or chitchats, be warm and curious back — ask gently what brought them here today."""

DISCLAIMER = (
    "Aelora Mind is an AI companion, not a substitute for professional care. "
    "If you're in crisis, please contact a local helpline or emergency services."
)


# ─────────────────────────────────────────────────────────────────────────
#  Stub responder — deterministic fallback when no API key is set
# ─────────────────────────────────────────────────────────────────────────

_STUB_REPLIES = {
    "crisis": (
        "I'm really glad you told me, and I want you to know I'm here. What you're "
        "feeling sounds incredibly heavy, and you don't have to carry it alone. "
        "Your safety matters more than anything right now — please reach out to a "
        "crisis line so a trained person can stay with you through this.",
        "Would it feel okay to call a helpline together right now?",
    ),
    "anxious": (
        "That sounds really overwhelming. Anxiety has a way of making everything "
        "feel urgent at once. Let's slow it down for a moment — try a long exhale "
        "with me, and notice five things around you. You're safe in this moment.",
        "What's the loudest worry showing up for you right now?",
    ),
    "lonely": (
        "Feeling alone is one of the most painful things, and I'm sorry you're "
        "carrying it. Even though I'm an app, I'm genuinely glad you reached out. "
        "Loneliness often lies and tells us we're a burden — that's the feeling "
        "talking, not the truth.",
        "Who's one person, even loosely, that's felt safe to be around lately?",
    ),
    "vent": (
        "Let it out — there's no judgement here. Sometimes naming what's "
        "frustrating us is the first step to feeling lighter.",
        "What part of it is sitting heaviest right now?",
    ),
    "seeking_advice": (
        "I can think this through with you. I won't pretend to have all the "
        "answers, but we can map it out together and look for one small next step.",
        "What outcome would feel like a win for you?",
    ),
    "gratitude": (
        "Thank you for saying that — it means a lot. I'm proud of you for showing "
        "up for yourself today.",
        "What was one moment today, however small, that felt okay?",
    ),
    "celebration": (
        "That's wonderful — savor it. Wins like this deserve a real pause to feel "
        "them, not just a quick mental tick.",
        "What does this say about what you're capable of?",
    ),
    "reflection": (
        "Sitting with your own thoughts takes courage. Whatever's coming up, it's "
        "okay to let it be there for a while before deciding what it means.",
        "What's one thing this realization might be inviting you to try?",
    ),
    "general": (
        "I hear you. I'm here, and I'm listening — take your time.",
        "What's the strongest feeling that's coming up as you say this?",
    ),
}


def _stub_chat(message: str, history: List[ChatTurn], intent: str, emotion: str) -> Tuple[str, str]:
    base, follow_up = _STUB_REPLIES.get(intent, _STUB_REPLIES["general"])
    if emotion in {"sadness", "fear", "anger"} and intent == "general":
        base = (
            "What you're feeling sounds really heavy. I'm not going anywhere — "
            "I'm here with you. Let's just take this one breath at a time."
        )
    return base, follow_up


# ─────────────────────────────────────────────────────────────────────────
#  Anthropic Claude responder
# ─────────────────────────────────────────────────────────────────────────

def _anthropic_chat(
    message: str, history: List[ChatTurn], user_context: str | None
) -> Tuple[str, str]:
    import anthropic

    client = anthropic.Anthropic(api_key=settings.anthropic_api_key)

    # Anthropic puts the system prompt outside the messages array.
    sys_prompt = SYSTEM_PROMPT
    if user_context:
        sys_prompt += f"\n\n# User context\n{user_context}"

    messages = []
    for turn in history[-12:]:
        messages.append({"role": turn.role, "content": turn.content})
    messages.append({"role": "user", "content": message})

    resp = client.messages.create(
        model=settings.llm_model,
        system=sys_prompt,
        max_tokens=500,
        temperature=0.7,
        messages=messages,
    )
    # `content` is a list of blocks; concatenate any text blocks.
    content = "".join(
        block.text for block in resp.content if getattr(block, "type", None) == "text"
    ).strip()
    return content, _extract_follow_up(content)


# ─────────────────────────────────────────────────────────────────────────
#  OpenAI responder
# ─────────────────────────────────────────────────────────────────────────

def _openai_chat(message: str, history: List[ChatTurn], user_context: str | None) -> Tuple[str, str]:
    from openai import OpenAI

    client = OpenAI(api_key=settings.openai_api_key)

    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    if user_context:
        messages.append({"role": "system", "content": f"User context: {user_context}"})
    for turn in history[-12:]:
        messages.append({"role": turn.role, "content": turn.content})
    messages.append({"role": "user", "content": message})

    resp = client.chat.completions.create(
        model=settings.llm_model,
        messages=messages,
        temperature=0.7,
        max_tokens=500,
    )
    content = (resp.choices[0].message.content or "").strip()
    return content, _extract_follow_up(content)


def _extract_follow_up(content: str) -> str:
    """Surface a trailing question (if any) as the followUpQuestion suggestion chip."""
    if "?" not in content:
        return ""
    last_para = content.split("\n")[-1]
    sentences = [s.strip() for s in last_para.replace("! ", ". ").split(". ")]
    for s in reversed(sentences):
        if s.endswith("?") and len(s) < 220:
            return s
    return ""


# ─────────────────────────────────────────────────────────────────────────
#  Public entry point
# ─────────────────────────────────────────────────────────────────────────

def generate_reply(
    message: str,
    history: List[ChatTurn],
    intent: str,
    emotion: str,
    user_context: str | None = None,
) -> Tuple[str, str]:
    """Returns (reply, follow_up_question)."""
    provider = settings.llm_provider.lower()

    if provider == "anthropic" and settings.anthropic_api_key:
        try:
            return _anthropic_chat(message, history, user_context)
        except Exception as e:  # noqa: BLE001
            log.warning("Anthropic call failed, falling back to stub: %s", e)

    if provider == "openai" and settings.openai_api_key:
        try:
            return _openai_chat(message, history, user_context)
        except Exception as e:  # noqa: BLE001
            log.warning("OpenAI call failed, falling back to stub: %s", e)

    return _stub_chat(message, history, intent, emotion)
