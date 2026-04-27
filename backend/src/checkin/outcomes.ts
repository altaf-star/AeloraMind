/**
 * Outcomes — the "endings" of a check-in. Each one is a personalised
 * summary + suggestion. The selector picks the highest-fitting outcome
 * once thresholds are crossed (or once the question budget runs out).
 */
import type { Theme } from "./themes";

export interface Outcome {
  id: string;
  /**
   * The outcome fires when ALL pairs in this list are satisfied:
   * the user's score for `theme` is >= `min`. An empty array = always eligible
   * (used for the "fallback" outcome).
   */
  trigger: { theme: Theme; min: number }[];
  /** Higher priority outcomes are preferred when multiple are eligible. */
  priority: number;
  title: string;
  /** Aelora's voice — what she's noticing. Use `{topThemes}` placeholder for personalisation. */
  summary: string;
  /** 2–3 plain-language suggestions. */
  suggestions: string[];
  /** Optional CTA — deep-links into another screen. */
  cta?: { label: string; route: string };
}

/**
 * Outcomes are evaluated top-to-bottom; the FIRST eligible high-priority
 * outcome wins. Crisis is always priority 100 and is checked separately
 * (we short-circuit on `isCrisis` options too).
 */
export const OUTCOMES: Outcome[] = [
  // ─── Safety / crisis ─────────────────────────────────────────
  {
    id: "outcome_crisis",
    priority: 100,
    trigger: [{ theme: "active_si", min: 1 }],
    title: "Your safety matters more than this conversation.",
    summary:
      "I'm really glad you trusted me with that. What you're carrying sounds incredibly heavy, " +
      "and you don't have to face it alone. The next step I'd ask of you is to talk to a real person tonight — " +
      "a crisis line is one tap away.",
    suggestions: [
      "Tap a helpline below to call right now.",
      "Tell one trusted person — even with just 'I'm not okay'.",
      "Stay with us: open the breathing exercise while help is on the line.",
    ],
    cta: { label: "See helplines", route: "Crisis" },
  },
  {
    id: "outcome_passive_si",
    priority: 95,
    trigger: [{ theme: "passive_si", min: 2 }],
    title: "There's a heaviness here I want to take seriously.",
    summary:
      "When 'I don't want to be here' shows up — even quietly — it deserves real attention, " +
      "not a checklist. You're not broken for thinking it; brains in pain do that. But I'd " +
      "feel better if you talked to a real person tonight.",
    suggestions: [
      "Reach out to one person you trust, even with a single line.",
      "Save a helpline number to your phone now while you're thinking of it.",
      "Try a 90-second grounding exercise to take the edge off.",
    ],
    cta: { label: "Set a trusted contact", route: "TrustedContact" },
  },

  // ─── Anxiety / panic ─────────────────────────────────────────
  {
    id: "outcome_grounding",
    priority: 70,
    trigger: [{ theme: "anxiety", min: 4 }, { theme: "tension", min: 2 }],
    title: "Your nervous system is up — let's bring it down.",
    summary:
      "What I'm hearing is a lot of {topThemes}. The body and mind are spiralling " +
      "each other right now. You don't need to solve anything — just signal to your body that it's safe.",
    suggestions: [
      "Try 4-7-8 breathing: in for 4, hold 7, out for 8. Three rounds.",
      "5-4-3-2-1: name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste.",
      "Cold water on your wrists or face. Sounds silly, works fast.",
    ],
    cta: { label: "Open breathing exercise", route: "Breathing" },
  },
  {
    id: "outcome_anxiety_general",
    priority: 60,
    trigger: [{ theme: "anxiety", min: 3 }],
    title: "Anxiety is taking up more room than it deserves.",
    summary:
      "There's a lot of {topThemes} in what you've shared — that worry-engine is running hot. " +
      "Anxiety lies confidently. It tells you everything is urgent and everything is your fault. It isn't.",
    suggestions: [
      "Pick the loudest worry. Ask yourself: 'Is this in the next 24 hours, or is it future-me's problem?'",
      "If it's future, write it down and close the loop. The brain stops repeating things it knows are recorded.",
      "If it's now, try one round of slow breathing before deciding what's true.",
    ],
    cta: { label: "Start a journal entry", route: "JournalEditor" },
  },

  // ─── Sadness / depression ────────────────────────────────────
  {
    id: "outcome_behavioural_activation",
    priority: 65,
    trigger: [{ theme: "sadness", min: 4 }, { theme: "energy", min: 2 }],
    title: "When motivation is gone, action comes first.",
    summary:
      "You're describing real exhaustion — {topThemes}. In low moods, the brain says 'wait until you feel like it.' " +
      "Don't. Feeling follows action, not the other way around.",
    suggestions: [
      "Pick one tiny thing — drink water, open a window, change your shirt. Do it before deciding if it 'helps'.",
      "Set a 10-minute timer for one task you've been avoiding. Stop when it dings.",
      "Move your body for 90 seconds. Stretch, walk to the door, anything.",
    ],
    cta: { label: "Open self-help toolkit", route: "SelfHelp" },
  },
  {
    id: "outcome_sad_low",
    priority: 55,
    trigger: [{ theme: "sadness", min: 3 }],
    title: "It sounds like a heavy stretch.",
    summary:
      "I'm hearing {topThemes}. There's no version of this where the right move is to 'snap out of it'. " +
      "What you can do is shrink the next hour: smaller decisions, gentler self-talk, less doom.",
    suggestions: [
      "Lower the bar for today. 'Tolerable' is a win.",
      "Name the feeling out loud: 'I'm sad, and that makes sense given X.'",
      "If you can write one paragraph in the journal, do that — it externalises the loop.",
    ],
    cta: { label: "Open journal", route: "JournalEditor" },
  },

  // ─── Anger / burnout ─────────────────────────────────────────
  {
    id: "outcome_anger_inward",
    priority: 60,
    trigger: [{ theme: "anger", min: 3 }, { theme: "self_blame", min: 2 }],
    title: "The anger is pointing at you. That's worth pausing on.",
    summary:
      "Anger turned inward looks like {topThemes}. It's protection that got pointed the wrong way. " +
      "You wouldn't talk to anyone you love the way you're talking to yourself.",
    suggestions: [
      "Try the friend test: write the harshest thing you're saying to yourself, then write what you'd say to a friend who said it.",
      "Move the anger physically — punch a pillow, push a wall, walk fast for 5 minutes.",
      "Then ask: what was I really trying to protect by being this hard on myself?",
    ],
    cta: { label: "Try thought reframing", route: "SelfHelp" },
  },
  {
    id: "outcome_anger_outward",
    priority: 55,
    trigger: [{ theme: "anger", min: 4 }],
    title: "The anger is real — and it's information.",
    summary:
      "What you're feeling sounds like a clear signal that something matters or has been crossed " +
      "({topThemes}). The job isn't to suppress the anger — it's to figure out what it's defending.",
    suggestions: [
      "Discharge it: brisk walk, cold water, music loud, write it raw.",
      "Once the volume drops, ask: 'What does this anger want me to do or say?'",
      "If it's about a person — what's one sentence you'd want them to hear, eventually?",
    ],
  },

  // ─── Sleep ───────────────────────────────────────────────────
  {
    id: "outcome_sleep",
    priority: 60,
    trigger: [{ theme: "sleep", min: 3 }],
    title: "Sleep seems to be the underlying thread.",
    summary:
      "When sleep goes, everything stacks on top of it. {topThemes} all get worse on no rest. " +
      "Tonight's job isn't perfect sleep — it's giving your nervous system a real signal that you're done.",
    suggestions: [
      "Phone out of the bedroom, or at least face-down across the room.",
      "Try 4-7-8 breathing for four cycles before bed.",
      "If you're up at 3 AM and worry-looping: get up, drink water, write the worries down, and go back. Don't fight the bed.",
    ],
    cta: { label: "Open breathing exercise", route: "Breathing" },
  },

  // ─── Loneliness / isolation ──────────────────────────────────
  {
    id: "outcome_reach_out",
    priority: 65,
    trigger: [{ theme: "loneliness", min: 3 }, { theme: "isolation", min: 2 }],
    title: "Loneliness is a feeling, not a fact.",
    summary:
      "I'm hearing {topThemes}. The cruel trick of loneliness is it tells you nobody wants to hear from you, " +
      "and the way to test that is exactly what loneliness makes hardest.",
    suggestions: [
      "Pick one person. Send something low-stakes: a meme, a 'thinking of you', a single sentence.",
      "You don't have to explain. 'I'm not great this week' is a complete message.",
      "If nobody comes to mind, set a trusted contact in the app — having one queued for next time helps.",
    ],
    cta: { label: "Set trusted contact", route: "TrustedContact" },
  },
  {
    id: "outcome_loneliness_general",
    priority: 50,
    trigger: [{ theme: "loneliness", min: 3 }],
    title: "The reaching-out instinct is a strength.",
    summary:
      "{topThemes} is harder to carry alone, and the act of opening this app is already reaching out. " +
      "Connection doesn't have to be deep to count.",
    suggestions: [
      "Send one message you've been delaying. Don't redraft.",
      "Look at one face today — clerk, neighbour, video call. Eyes count.",
      "Save Aelora as a daily 5-minute habit, not a crisis tool.",
    ],
  },

  // ─── Coping habits ───────────────────────────────────────────
  {
    id: "outcome_doomscroll",
    priority: 50,
    trigger: [{ theme: "doomscroll", min: 3 }],
    title: "The phone is doing a job — let's see what.",
    summary:
      "{topThemes}. Scrolling isn't the problem; it's the feeling underneath that the scrolling is suppressing. " +
      "When you put the phone down, what shows up?",
    suggestions: [
      "Try a 30-minute window with the phone in another room. Notice what feeling fills the space.",
      "Replace, don't restrict: pre-pick one thing (a book, a walk, a friend, music) for that window.",
      "Lower the bar: 'less' is fine. 'Never again' is a setup.",
    ],
  },
  {
    id: "outcome_substance",
    priority: 60,
    trigger: [{ theme: "substance", min: 3 }],
    title: "The numbing is doing real work — and it has a cost.",
    summary:
      "{topThemes}. Substances are often a smart short-term solution to a real feeling. " +
      "The question isn't 'am I weak' — it's 'what is this protecting me from feeling?'",
    suggestions: [
      "Don't try to quit on willpower tonight. Just notice — what do you feel 30 min before reaching for it?",
      "Tell one person the real number / amount, out loud. Honest tracking changes behaviour more than any rule.",
      "If it's escalating, talk to a GP — there are non-judgemental options.",
    ],
  },
  {
    id: "outcome_overwork",
    priority: 55,
    trigger: [{ theme: "overwork", min: 3 }, { theme: "energy", min: 2 }],
    title: "You're running on fumes — and dressing it up as discipline.",
    summary:
      "{topThemes}. Overwork is socially rewarded so it gets to hide as a virtue. But your body is keeping the score, " +
      "and the bill comes due eventually.",
    suggestions: [
      "Schedule one real break tomorrow. Calendar it. Treat it like a meeting.",
      "Define 'enough' for the day — and stop when you hit it, even if there's more to do.",
      "Notice who you're trying to be 'enough' for. That's usually the deeper thread.",
    ],
  },

  // ─── Cognitive ───────────────────────────────────────────────
  {
    id: "outcome_self_compassion",
    priority: 55,
    trigger: [{ theme: "self_blame", min: 3 }, { theme: "shame", min: 2 }],
    title: "You're carrying yourself harder than anyone else would.",
    summary:
      "{topThemes}. You'd never let a friend talk to themselves the way you've been talking to you. " +
      "Self-compassion isn't weakness — it's accurate. You're a human, not a mistake.",
    suggestions: [
      "Try the friend test. Write the harshest thing in your head; then write what you'd say to a friend with that thought.",
      "Read it back. Slowly. As if to yourself, out loud.",
      "Notice if you laugh at it — that's the self-blame realising it doesn't have evidence.",
    ],
    cta: { label: "Open thought-reframe exercise", route: "SelfHelp" },
  },
  {
    id: "outcome_should_statements",
    priority: 50,
    trigger: [{ theme: "should_statements", min: 3 }],
    title: "There's a 'should' running your day. It's not the boss.",
    summary:
      "{topThemes}. Notice how often the word 'should' shows up — that's usually someone else's voice in your head, " +
      "or a version of you from years ago who never updated their rules.",
    suggestions: [
      "List the top 3 'shoulds' running today. Whose voice are they actually in?",
      "Replace one 'I should' with 'I'd like to' or 'It would help if'. Feel the shift.",
      "Pick one 'should' you're going to deliberately not do today. Note that the world doesn't end.",
    ],
  },

  // ─── Identity / purpose ──────────────────────────────────────
  {
    id: "outcome_identity",
    priority: 50,
    trigger: [{ theme: "identity", min: 3 }],
    title: "There's a 'who am I' question running underneath.",
    summary:
      "{topThemes}. That's not a small thing. Identity isn't a puzzle to solve in one night — it's something " +
      "you discover by paying attention to what you actually feel pulled toward.",
    suggestions: [
      "Write a paragraph in the journal: when do I feel most like myself?",
      "Notice envy this week — it usually points at a value you haven't claimed yet.",
      "If a part of who you are doesn't feel safe to name, find one place online or off where it is.",
    ],
    cta: { label: "Open journal", route: "JournalEditor" },
  },

  // ─── Grief ───────────────────────────────────────────────────
  {
    id: "outcome_grief_permission",
    priority: 60,
    trigger: [{ theme: "grief", min: 3 }],
    title: "Grief needs permission, not a timeline.",
    summary:
      "{topThemes}. The phrase 'shouldn't I be over this?' is grief talking back to a clock that doesn't apply. " +
      "Loss reorganises a person. There's no 'over' — there's gradually carrying it differently.",
    suggestions: [
      "Let yourself cry without explaining it.",
      "Write a letter you'll never send — to the person, the version of you, the future that didn't happen.",
      "If grief is closing other people out, tell one person: 'I'm not over it, and I don't need you to fix it.'",
    ],
    cta: { label: "Open journal", route: "JournalEditor" },
  },

  // ─── Family / relationships ──────────────────────────────────
  {
    id: "outcome_family_complex",
    priority: 45,
    trigger: [{ theme: "family", min: 3 }],
    title: "Family is rarely simple, and that's okay.",
    summary:
      "{topThemes}. You're allowed to love someone and still be hurt by them. You're allowed to need distance " +
      "from people who raised you. Both can be true.",
    suggestions: [
      "Write down what you'd want to be different — only for yourself, no edits.",
      "Name one boundary you'd set if there were no consequences. That tells you what's most needed.",
      "If old wounds are surfacing, this is the place a therapist genuinely earns their fee.",
    ],
  },
  {
    id: "outcome_repair_step",
    priority: 50,
    trigger: [{ theme: "guilt", min: 2 }],
    title: "There's something to repair — and that's a gift.",
    summary:
      "{topThemes}. Guilt that points to repair is different from shame that just punishes. The first " +
      "wants you to act. The second wants you to disappear. Listen to the first.",
    suggestions: [
      "Draft the message you'd send. Don't send it yet — just write it.",
      "Make it short, specific, and not over-apologising. People feel manipulated by big apologies.",
      "Send it when the calmest version of you is at the wheel.",
    ],
  },

  // ─── Resources / strengths ───────────────────────────────────
  {
    id: "outcome_basics",
    priority: 45,
    trigger: [{ theme: "energy", min: 3 }],
    title: "Sometimes mental health is just the body asking for basics.",
    summary:
      "{topThemes}. The boring stuff — water, food, light, motion — moves the needle more than people give it credit for, " +
      "especially when the brain is trying to convince you you're broken.",
    suggestions: [
      "Drink a real glass of water now.",
      "Open the curtains or step outside for 5 minutes.",
      "Eat something within an hour. Even toast counts.",
    ],
  },
  {
    id: "outcome_journal_prompt",
    priority: 35,
    trigger: [{ theme: "racing_mind", min: 3 }],
    title: "Your head is loud. Let's get some of it on paper.",
    summary:
      "{topThemes}. The brain stops looping when it knows things are recorded. " +
      "You don't need to journal beautifully — just dump the thoughts somewhere that isn't your head.",
    suggestions: [
      "Open a journal entry. Write for 5 minutes. Don't edit.",
      "Try this prompt: 'What I wish someone understood right now is…'",
      "Or: list every thought currently in your head. The act of listing them shrinks them.",
    ],
    cta: { label: "Start a journal entry", route: "JournalEditor" },
  },

  // ─── Steady / okay ───────────────────────────────────────────
  {
    id: "outcome_steady",
    priority: 30,
    trigger: [{ theme: "hope", min: 3 }],
    title: "You're more okay than you might give yourself credit for.",
    summary:
      "I'm hearing genuine steadiness in what you've shared. {topThemes}. That doesn't mean nothing is hard — " +
      "but you have access to your tools. That's a real thing, and worth bookmarking for harder days.",
    suggestions: [
      "Save this state. Write a short journal entry called 'when I'm okay'.",
      "Use the steady time to check on someone. Connection is reciprocal.",
      "Pick one small habit you can keep through the next harder stretch.",
    ],
    cta: { label: "Bookmark this in journal", route: "JournalEditor" },
  },

  // ─── Fallback (always eligible, lowest priority) ─────────────
  {
    id: "outcome_default",
    priority: 10,
    trigger: [],
    title: "Thanks for showing up tonight.",
    summary:
      "I noticed a mix of feelings — {topThemes}. Even just naming them is more than most people do. " +
      "There's no neat answer here, but there is one truth: showing up to your own inner life is the work. " +
      "You're doing it.",
    suggestions: [
      "Save tonight in the journal — a few sentences is enough.",
      "Pick one tiny thing you'll do before bed: water, walk, message, breath.",
      "Come back tomorrow. The cumulative effect of small check-ins beats any single big one.",
    ],
    cta: { label: "Open journal", route: "JournalEditor" },
  },
];

/**
 * Picks the best-matching outcome given the user's current state.
 * Returns the highest-priority outcome whose trigger is satisfied.
 */
export function pickOutcome(
  state: Record<string, number>,
  preferredOutcomeIds: string[] = [],
): Outcome {
  const preferred = preferredOutcomeIds
    .map((id) => OUTCOMES.find((o) => o.id === id))
    .filter((o): o is Outcome => !!o)
    .filter((o) => isEligible(o, state))
    .sort((a, b) => b.priority - a.priority)[0];
  if (preferred) return preferred;

  const eligible = OUTCOMES.filter((o) => isEligible(o, state)).sort(
    (a, b) => b.priority - a.priority,
  );
  return eligible[0] ?? OUTCOMES[OUTCOMES.length - 1];
}

function isEligible(o: Outcome, state: Record<string, number>): boolean {
  if (o.trigger.length === 0) return true;
  return o.trigger.every((t) => (state[t.theme] ?? 0) >= t.min);
}
