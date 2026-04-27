/**
 * Question bank for the guided check-in.
 *
 * Each question is a small, self-contained unit:
 *   - `id` — stable identifier (used to remember what's been asked)
 *   - `prompt` — what Aelora says
 *   - `stage` — opener / explore / deepen / resolution (stage-aware selection)
 *   - `tags` — themes this question is *about* (selector preference)
 *   - `requires` — if non-empty, only show when ANY listed theme has score ≥ 2
 *   - `blocks` — never show if ANY listed theme has score ≥ 4 (avoid pestering)
 *   - `options` — what the user can pick. Each option:
 *       - `label` — short, voicy phrasing
 *       - `effects` — partial map of theme → delta (positive or negative)
 *       - `isCrisis` — short-circuits to crisis outcome
 *       - `outcomeHint` — optional id of an outcome this answer biases towards
 */
import type { Theme } from "./themes";

export type Stage = "opener" | "explore" | "deepen" | "resolution";

export interface Option {
  label: string;
  effects?: Partial<Record<Theme, number>>;
  isCrisis?: boolean;
  outcomeHint?: string;
}

export interface Question {
  id: string;
  prompt: string;
  stage: Stage;
  tags: Theme[];
  requires?: Theme[];
  blocks?: Theme[];
  options: Option[];
}

export const QUESTIONS: Question[] = [
  // ────────────────────────────────────────────────────────────────────────
  //  OPENERS
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "open_1",
    prompt: "Hey. How's the inside of your head feeling right now?",
    stage: "opener",
    tags: ["anxiety", "sadness", "anger", "numbness", "hope"],
    options: [
      { label: "Like a thunderstorm 🌩️", effects: { anxiety: 2, racing_mind: 1 } },
      { label: "Heavy and grey 🌧️", effects: { sadness: 2, energy: 1 } },
      { label: "Numb / empty 🌫️", effects: { numbness: 2, sadness: 1 } },
      { label: "Loud and frustrated 🔥", effects: { anger: 2, irritability: 1 } },
      { label: "Anxious but functional 🌀", effects: { anxiety: 2 } },
      { label: "Mostly okay, just checking in 🙂", effects: { hope: 1 } },
      { label: "I don't want to be here anymore", isCrisis: true, effects: { passive_si: 4 } },
    ],
  },
  {
    id: "open_2",
    prompt: "If today had a colour, what would it be?",
    stage: "opener",
    tags: ["sadness", "anger", "anxiety", "hope"],
    options: [
      { label: "Black 🖤", effects: { sadness: 2, numbness: 1 } },
      { label: "Grey 🩶", effects: { sadness: 1, energy: 1 } },
      { label: "Red 🔴", effects: { anger: 2 } },
      { label: "Yellow ⚠️", effects: { anxiety: 2 } },
      { label: "Blue 🔵", effects: { sadness: 1 } },
      { label: "Green 🟢", effects: { hope: 1 } },
      { label: "Honestly… colourless", effects: { numbness: 2 } },
    ],
  },
  {
    id: "open_3",
    prompt: "What brought you here tonight?",
    stage: "opener",
    tags: ["anxiety", "sadness", "loneliness", "purpose"],
    options: [
      { label: "I needed somewhere to put this 💭", effects: { sadness: 1, racing_mind: 1 } },
      { label: "I can't sleep 😴", effects: { sleep: 2, anxiety: 1, racing_mind: 1 } },
      { label: "Something specific is eating me 🐛", effects: { anxiety: 1 } },
      { label: "I just feel… off 🌫️", effects: { numbness: 1, sadness: 1 } },
      { label: "Curious about the app 👀", effects: { hope: 1 } },
      { label: "I feel really alone 🪨", effects: { loneliness: 2, isolation: 1 } },
    ],
  },
  {
    id: "open_4",
    prompt: "On a 1–5 scale, how heavy does today feel?",
    stage: "opener",
    tags: ["sadness", "energy", "anxiety"],
    options: [
      { label: "1 — featherlight", effects: { hope: 1 } },
      { label: "2 — okay", effects: { hope: 1 } },
      { label: "3 — meh", effects: { energy: 1 } },
      { label: "4 — heavy", effects: { sadness: 2, energy: 1 } },
      { label: "5 — crushing", effects: { sadness: 3, energy: 2 } },
    ],
  },
  {
    id: "open_5",
    prompt: "What's the strongest feeling showing up right now?",
    stage: "opener",
    tags: ["anxiety", "sadness", "anger", "shame", "loneliness"],
    options: [
      { label: "Worry / dread 😰", effects: { anxiety: 2, fear: 1 } },
      { label: "Sadness 😢", effects: { sadness: 2 } },
      { label: "Anger 😤", effects: { anger: 2 } },
      { label: "Shame 😞", effects: { shame: 2, self_blame: 1 } },
      { label: "Loneliness 🪨", effects: { loneliness: 2 } },
      { label: "Numb — nothing 🌫️", effects: { numbness: 2 } },
      { label: "Restless / can't sit still 🌀", effects: { anxiety: 1, tension: 1 } },
      { label: "Honestly, fine 🙂", effects: { hope: 1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  ANXIETY cluster
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "anx_1",
    prompt: "When the worry hits, what does it sound like in your head?",
    stage: "explore",
    tags: ["anxiety", "racing_mind", "catastrophizing"],
    requires: ["anxiety"],
    options: [
      { label: '"Something terrible is about to happen"', effects: { anxiety: 1, catastrophizing: 2, fear: 1 } },
      { label: '"I\'m going to mess this up"', effects: { anxiety: 1, self_blame: 2 } },
      { label: '"What if they\'re mad at me?"', effects: { anxiety: 1, mind_reading: 2 } },
      { label: '"I can\'t handle this"', effects: { anxiety: 2, agency: -1 } },
      { label: "Not words — just static / pressure", effects: { anxiety: 2, tension: 1 } },
      { label: "A loop I can't switch off", effects: { racing_mind: 2, anxiety: 1 } },
    ],
  },
  {
    id: "anx_2",
    prompt: "Where do you feel the anxiety in your body?",
    stage: "deepen",
    tags: ["anxiety", "tension"],
    requires: ["anxiety"],
    options: [
      { label: "Tight chest 🫁", effects: { tension: 2 } },
      { label: "Knotted stomach 🌀", effects: { tension: 2 } },
      { label: "Buzzing in my limbs ⚡", effects: { tension: 2, energy: -1 } },
      { label: "Tight jaw / shoulders 💢", effects: { tension: 2 } },
      { label: "Headache 🤕", effects: { tension: 2 } },
      { label: "I can't really feel my body", effects: { numbness: 2 } },
    ],
  },
  {
    id: "anx_3",
    prompt: "Is there a specific situation looming, or is it more diffuse?",
    stage: "deepen",
    tags: ["anxiety", "work_school"],
    requires: ["anxiety"],
    options: [
      { label: "Specific — I have a deadline 📅", effects: { work_school: 2 } },
      { label: "Specific — a conversation I'm dreading 💬", effects: { romantic: 1, family: 1 } },
      { label: "Specific — health-related 🩺", effects: { anxiety: 1 } },
      { label: "Specific — money 💸", effects: { money: 2 } },
      { label: "Diffuse — just everything feels too much", effects: { anxiety: 2, racing_mind: 1 } },
    ],
  },
  {
    id: "anx_4",
    prompt: "When did the anxiety start ramping up?",
    stage: "deepen",
    tags: ["anxiety"],
    requires: ["anxiety"],
    options: [
      { label: "This morning", effects: { anxiety: 1 } },
      { label: "A few days ago", effects: { anxiety: 1 } },
      { label: "Weeks now", effects: { anxiety: 2 } },
      { label: "Honestly, this is just… how I am", effects: { anxiety: 2, agency: -1 } },
    ],
  },
  {
    id: "anx_5",
    prompt: "How often is the worry showing up today?",
    stage: "deepen",
    tags: ["anxiety", "racing_mind"],
    requires: ["anxiety"],
    options: [
      { label: "Once or twice", effects: { anxiety: 1 } },
      { label: "Several times an hour", effects: { anxiety: 2 } },
      { label: "It's basically background noise all day", effects: { racing_mind: 3, anxiety: 1 } },
    ],
  },
  {
    id: "anx_6",
    prompt: "Can you breathe out longer than you breathe in right now?",
    stage: "resolution",
    tags: ["anxiety", "tension"],
    requires: ["anxiety", "tension"],
    options: [
      { label: "I'll try — talk me through it", effects: { agency: 2, hope: 1 }, outcomeHint: "outcome_grounding" },
      { label: "Not now, but I'll save the idea", effects: { agency: 1 } },
      { label: "My breath feels stuck", effects: { tension: 1, anxiety: 1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  SADNESS / DEPRESSION cluster
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "sad_1",
    prompt: "How would you describe the sadness — what shape is it?",
    stage: "explore",
    tags: ["sadness", "numbness"],
    requires: ["sadness"],
    options: [
      { label: "A weight on my chest 🪨", effects: { sadness: 1, tension: 1 } },
      { label: "A fog I can't see through 🌫️", effects: { sadness: 1, focus: 1 } },
      { label: "Tears just under the surface 💧", effects: { sadness: 2 } },
      { label: "Nothing — just empty", effects: { numbness: 2 } },
      { label: "A scream I can't let out", effects: { sadness: 1, anger: 1 } },
    ],
  },
  {
    id: "sad_2",
    prompt: "Has anything still felt good in the last week?",
    stage: "deepen",
    tags: ["sadness", "numbness", "hope"],
    requires: ["sadness"],
    options: [
      { label: "Yes, a few small things 🌱", effects: { hope: 2 } },
      { label: "One moment, briefly", effects: { hope: 1 } },
      { label: "Honestly — no. Everything is muted", effects: { numbness: 3, sadness: 1 } },
      { label: "Not really, but I had a good cry", effects: { sadness: 1, hope: 1 } },
    ],
  },
  {
    id: "sad_3",
    prompt: "How are you talking to yourself in your head?",
    stage: "deepen",
    tags: ["sadness", "self_blame", "shame"],
    requires: ["sadness"],
    options: [
      { label: '"I\'m a failure"', effects: { self_blame: 2, shame: 1 } },
      { label: '"Nobody really wants me around"', effects: { loneliness: 2, mind_reading: 1 } },
      { label: '"I should be over this by now"', effects: { should_statements: 2, shame: 1 } },
      { label: '"What\'s wrong with me?"', effects: { self_blame: 2 } },
      { label: "Honestly, gentle. I'm trying", effects: { hope: 1, agency: 2 } },
    ],
  },
  {
    id: "sad_4",
    prompt: "How long has the heaviness been hanging around?",
    stage: "deepen",
    tags: ["sadness"],
    requires: ["sadness"],
    options: [
      { label: "A few hours / today only", effects: { sadness: 1 } },
      { label: "About a week", effects: { sadness: 2 } },
      { label: "A few weeks", effects: { sadness: 2, energy: 1 } },
      { label: "Months", effects: { sadness: 3, energy: 2 } },
      { label: "I genuinely can't remember not feeling this way", effects: { sadness: 3, hope: -1, passive_si: 1 } },
    ],
  },
  {
    id: "sad_5",
    prompt: "What's been hardest to do that used to be easy?",
    stage: "deepen",
    tags: ["sadness", "energy", "purpose"],
    requires: ["sadness"],
    options: [
      { label: "Getting out of bed 🛌", effects: { energy: 2, sadness: 1 } },
      { label: "Eating 🍽️", effects: { appetite: 2 } },
      { label: "Replying to people 💬", effects: { isolation: 2, loneliness: 1 } },
      { label: "Showering / basic care 🚿", effects: { energy: 2, self_blame: 1 } },
      { label: "Caring about anything at all", effects: { numbness: 2, purpose: 2 } },
    ],
  },
  {
    id: "sad_6",
    prompt: "When sadness has shown up before, what's helped — even a little?",
    stage: "resolution",
    tags: ["sadness", "agency", "support"],
    requires: ["sadness"],
    options: [
      { label: "Talking to someone", effects: { support: 2, hope: 1 }, outcomeHint: "outcome_reach_out" },
      { label: "Moving my body", effects: { agency: 2, hope: 1 }, outcomeHint: "outcome_behavioural_activation" },
      { label: "Writing it down", effects: { agency: 1 }, outcomeHint: "outcome_journal_prompt" },
      { label: "Crying it out", effects: { hope: 1 } },
      { label: "Sleeping it off", effects: { sleep: 1 } },
      { label: "Honestly, nothing has", effects: { hope: -1, agency: -1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  ANGER / IRRITABILITY cluster
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "ang_1",
    prompt: "Where's the anger pointing — outward or inward?",
    stage: "explore",
    tags: ["anger", "self_blame", "shame"],
    requires: ["anger"],
    options: [
      { label: "Outward — at one specific person 👉", effects: { anger: 2 } },
      { label: "Outward — at a situation 🌪️", effects: { anger: 1, agency: -1 } },
      { label: "Inward — at myself 💢", effects: { anger: 1, self_blame: 2, shame: 1 } },
      { label: "Both — and it's exhausting", effects: { anger: 2, energy: 2 } },
    ],
  },
  {
    id: "ang_2",
    prompt: "What's the anger trying to protect?",
    stage: "deepen",
    tags: ["anger", "shame"],
    requires: ["anger"],
    options: [
      { label: "A boundary that got crossed", effects: { anger: 1, agency: 1 } },
      { label: "A part of me that feels unseen", effects: { loneliness: 1, shame: 1 } },
      { label: "Something I really care about", effects: { purpose: 1 } },
      { label: "I don't know — it just feels reactive", effects: { anger: 1 } },
    ],
  },
  {
    id: "ang_3",
    prompt: "How are you carrying the anger physically right now?",
    stage: "deepen",
    tags: ["anger", "tension"],
    requires: ["anger"],
    options: [
      { label: "Clenched jaw / fists", effects: { tension: 2 } },
      { label: "Tight chest, shallow breathing", effects: { tension: 2, anxiety: 1 } },
      { label: "Buzzing — want to move / hit something", effects: { tension: 2, energy: 1 } },
      { label: "Stomach knots", effects: { tension: 2 } },
      { label: "Cold and shut down", effects: { numbness: 2 } },
    ],
  },
  {
    id: "ang_4",
    prompt: "Has the irritability been short-fuse lately?",
    stage: "deepen",
    tags: ["anger", "irritability"],
    requires: ["anger"],
    options: [
      { label: "Yes — snapping at people I love", effects: { irritability: 2, family: 1, romantic: 1 } },
      { label: "Yes — but I'm bottling it", effects: { irritability: 2, tension: 2 } },
      { label: "Some — manageable", effects: { irritability: 1 } },
      { label: "Not really, just this one thing", effects: { anger: 1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  SLEEP cluster
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "slp_1",
    prompt: "What's sleep been like this week?",
    stage: "explore",
    tags: ["sleep", "energy"],
    options: [
      { label: "Solid 7+ hours", effects: { sleep: -1, hope: 1 } },
      { label: "I fall asleep but wake up tired", effects: { sleep: 1, energy: 2 } },
      { label: "Trouble falling asleep", effects: { sleep: 2, racing_mind: 1 } },
      { label: "I keep waking up at 3 AM", effects: { sleep: 2, anxiety: 1 } },
      { label: "I'm sleeping way too much", effects: { sleep: 2, sadness: 1 } },
      { label: "I haven't really slept in days", effects: { sleep: 3, anxiety: 2, energy: 2 } },
    ],
  },
  {
    id: "slp_2",
    prompt: "When you lie down, what does your mind do?",
    stage: "deepen",
    tags: ["sleep", "racing_mind", "anxiety"],
    requires: ["sleep"],
    options: [
      { label: "Replays the day", effects: { racing_mind: 2 } },
      { label: "Lists everything I forgot", effects: { racing_mind: 2, anxiety: 1 } },
      { label: "Worries about tomorrow", effects: { anxiety: 2, racing_mind: 1 } },
      { label: "Spirals into worst-case scenarios", effects: { catastrophizing: 2, anxiety: 1 } },
      { label: "Nothing — but my body won't relax", effects: { tension: 2 } },
      { label: "I scroll until I crash 📱", effects: { doomscroll: 2 } },
    ],
  },
  {
    id: "slp_3",
    prompt: "What's your wind-down ritual usually like?",
    stage: "deepen",
    tags: ["sleep", "doomscroll"],
    requires: ["sleep"],
    options: [
      { label: "Honestly? Phone in bed until I pass out", effects: { doomscroll: 2, sleep: 1 } },
      { label: "I try to read but get distracted", effects: { focus: 1 } },
      { label: "I have a real wind-down — just not working", effects: { agency: 1 } },
      { label: "There isn't one — I crash when I crash", effects: { sleep: 2 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  WORK / SCHOOL cluster
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "work_1",
    prompt: "What's work / school feeling like lately?",
    stage: "explore",
    tags: ["work_school", "overwork"],
    options: [
      { label: "Drowning in deadlines 🌊", effects: { work_school: 2, anxiety: 1, overwork: 1 } },
      { label: "Bored / disengaged 😶", effects: { work_school: 1, purpose: 1, numbness: 1 } },
      { label: "Conflict with someone there", effects: { work_school: 2, anger: 1 } },
      { label: "Fine, but I have impostor feelings", effects: { work_school: 1, self_blame: 2, mind_reading: 1 } },
      { label: "Burned out — running on fumes", effects: { work_school: 2, energy: 3, overwork: 2 } },
      { label: "Not the issue right now", effects: {} },
    ],
  },
  {
    id: "work_2",
    prompt: "Are you taking actual breaks during the day?",
    stage: "deepen",
    tags: ["overwork", "work_school"],
    requires: ["work_school"],
    options: [
      { label: "Real breaks, real lunch", effects: { agency: 1 } },
      { label: "I eat at my desk most days", effects: { overwork: 2 } },
      { label: "Breaks = scrolling at my desk", effects: { doomscroll: 2 } },
      { label: "What breaks", effects: { overwork: 3, energy: 1 } },
    ],
  },
  {
    id: "work_3",
    prompt: "When you finish for the day, can you actually stop?",
    stage: "deepen",
    tags: ["overwork", "work_school"],
    requires: ["work_school"],
    options: [
      { label: "Yes — clean break", effects: { agency: 2 } },
      { label: "I check messages 'just in case'", effects: { overwork: 2, anxiety: 1 } },
      { label: "I'm thinking about it even when I'm not doing it", effects: { overwork: 2, racing_mind: 1 } },
      { label: "There is no 'finished' anymore", effects: { overwork: 3, energy: 2 } },
    ],
  },
  {
    id: "work_4",
    prompt: "What would 'enough' look like for you at work / school?",
    stage: "resolution",
    tags: ["overwork", "agency", "should_statements"],
    requires: ["overwork"],
    options: [
      { label: "Honestly — I don't know", effects: { purpose: 1 } },
      { label: "Not what I'm doing now", effects: { agency: 1 } },
      { label: "It moves every time I get close", effects: { should_statements: 2 } },
      { label: "Whatever my boss / teacher says", effects: { people_pleasing: 2, agency: -1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  RELATIONSHIPS — romantic
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "rom_1",
    prompt: "How are things with your partner / dating life?",
    stage: "explore",
    tags: ["romantic", "loneliness"],
    options: [
      { label: "Good — they're a steady spot 🌳", effects: { support: 2, hope: 1 } },
      { label: "Tense — we're not really talking", effects: { romantic: 2, loneliness: 1 } },
      { label: "I feel unseen by them", effects: { romantic: 2, loneliness: 2 } },
      { label: "I'm thinking about leaving", effects: { romantic: 3 } },
      { label: "Single and aching about it", effects: { loneliness: 3 } },
      { label: "Single and at peace with it", effects: { agency: 1, hope: 1 } },
      { label: "Not relevant", effects: {} },
    ],
  },
  {
    id: "rom_2",
    prompt: "When you bring up how you feel with them, what tends to happen?",
    stage: "deepen",
    tags: ["romantic", "people_pleasing"],
    requires: ["romantic"],
    options: [
      { label: "They listen — even if we don't agree", effects: { support: 2 } },
      { label: "It turns into an argument", effects: { romantic: 2, anger: 1 } },
      { label: "They go quiet / shut down", effects: { romantic: 2, loneliness: 1 } },
      { label: "I don't bring it up anymore", effects: { romantic: 2, people_pleasing: 2 } },
    ],
  },
  {
    id: "rom_3",
    prompt: "Do you feel like the same version of yourself around them?",
    stage: "deepen",
    tags: ["romantic", "identity", "people_pleasing"],
    requires: ["romantic"],
    options: [
      { label: "Yes, mostly", effects: { hope: 1 } },
      { label: "I edit myself a lot", effects: { people_pleasing: 2, identity: 1 } },
      { label: "I've become smaller around them", effects: { people_pleasing: 2, identity: 2, shame: 1 } },
      { label: "I genuinely don't know who I am right now", effects: { identity: 3 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  RELATIONSHIPS — family
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "fam_1",
    prompt: "How does it feel being around your family right now?",
    stage: "explore",
    tags: ["family", "loneliness"],
    options: [
      { label: "Warm — they're a refuge 🏠", effects: { support: 2, hope: 1 } },
      { label: "Complicated — I love them and they hurt me", effects: { family: 2 } },
      { label: "Tense — walking on eggshells 🥚", effects: { family: 2, tension: 1 } },
      { label: "I feel invisible / not understood", effects: { family: 2, loneliness: 2 } },
      { label: "Mostly avoiding them", effects: { family: 1, avoidance: 2 } },
      { label: "Estranged / no contact", effects: { family: 2, grief: 2 } },
      { label: "Not the issue", effects: {} },
    ],
  },
  {
    id: "fam_2",
    prompt: "Is there a specific dynamic that's loud right now?",
    stage: "deepen",
    tags: ["family"],
    requires: ["family"],
    options: [
      { label: "A parent is pressuring me", effects: { family: 2, should_statements: 1 } },
      { label: "A sibling thing", effects: { family: 1 } },
      { label: "I'm the family caretaker", effects: { family: 2, overwork: 1, people_pleasing: 1 } },
      { label: "Someone is unwell / I'm worried for them", effects: { family: 2, anxiety: 1 } },
      { label: "Old wounds resurfacing", effects: { family: 2, grief: 1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  FRIENDS / LONELINESS
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "lon_1",
    prompt: "When was the last time you felt genuinely seen by someone?",
    stage: "explore",
    tags: ["loneliness", "support"],
    options: [
      { label: "Today / yesterday", effects: { support: 2, hope: 1 } },
      { label: "This past week", effects: { support: 1 } },
      { label: "I can't remember 🪨", effects: { loneliness: 3 } },
      { label: "There's no one I really feel that with", effects: { loneliness: 3, isolation: 2 } },
    ],
  },
  {
    id: "lon_2",
    prompt: "What's friendship looking like these days?",
    stage: "explore",
    tags: ["friends", "loneliness", "isolation"],
    options: [
      { label: "I have my people 💛", effects: { support: 2 } },
      { label: "We're all just busy adults now", effects: { friends: 1, loneliness: 1 } },
      { label: "I've drifted from most of them", effects: { friends: 2, isolation: 2 } },
      { label: "I've cancelled the last few plans", effects: { avoidance: 2, isolation: 2 } },
      { label: "I keep forcing myself to socialise and it drains me", effects: { people_pleasing: 2, energy: 1 } },
    ],
  },
  {
    id: "lon_3",
    prompt: "What stops you from reaching out, even when you want to?",
    stage: "deepen",
    tags: ["loneliness", "isolation", "shame"],
    requires: ["loneliness"],
    options: [
      { label: '"I don\'t want to be a burden"', effects: { loneliness: 1, mind_reading: 1, shame: 1 } },
      { label: "I don't want to explain it all", effects: { loneliness: 1, energy: 1 } },
      { label: "I don't think they'd actually care", effects: { loneliness: 2, mind_reading: 2 } },
      { label: "I genuinely don't know who to text", effects: { loneliness: 2, isolation: 2 } },
      { label: "Nothing — I just haven't yet", effects: { agency: 1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  IDENTITY / PURPOSE
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "id_1",
    prompt: "Does the life you're living feel like *yours* right now?",
    stage: "explore",
    tags: ["identity", "purpose"],
    options: [
      { label: "Mostly yes", effects: { hope: 2 } },
      { label: "Pieces of it — but not the whole picture", effects: { identity: 1, purpose: 1 } },
      { label: "I'm living someone else's expectations", effects: { identity: 2, people_pleasing: 2, should_statements: 1 } },
      { label: "I don't know what 'mine' would even look like", effects: { identity: 3, purpose: 2 } },
    ],
  },
  {
    id: "id_2",
    prompt: "Is there a part of who you are you feel like you can't be honest about?",
    stage: "deepen",
    tags: ["identity", "shame"],
    requires: ["identity"],
    options: [
      { label: "Yes — and it's heavy", effects: { identity: 2, shame: 2, isolation: 1 } },
      { label: "Sort of — with certain people", effects: { identity: 1, people_pleasing: 1 } },
      { label: "No — but I'm still figuring out who I am", effects: { identity: 1 } },
      { label: "No, I'm pretty whole", effects: { hope: 2, agency: 1 } },
    ],
  },
  {
    id: "purp_1",
    prompt: "What's missing that, if it were there, would make a real difference?",
    stage: "deepen",
    tags: ["purpose", "loneliness", "energy"],
    requires: ["purpose", "numbness"],
    options: [
      { label: "Connection / a person who gets me", effects: { loneliness: 2 } },
      { label: "A sense of progress on something I care about", effects: { purpose: 2 } },
      { label: "Energy to even try", effects: { energy: 2 } },
      { label: "Hope that anything will change", effects: { hope: -2 } },
      { label: "Honestly, I don't know", effects: { purpose: 1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  BODY / BODY IMAGE
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "body_1",
    prompt: "How's your relationship with your body lately?",
    stage: "explore",
    tags: ["body_image", "shame"],
    options: [
      { label: "Pretty steady", effects: { hope: 1 } },
      { label: "Critical — I avoid mirrors", effects: { body_image: 2, shame: 1, avoidance: 1 } },
      { label: "Disconnected from it", effects: { numbness: 2, body_image: 1 } },
      { label: "Anxious about something physical", effects: { anxiety: 2 } },
      { label: "I'm doing things I know aren't kind to it", effects: { body_image: 2, self_blame: 1 } },
      { label: "Not the issue", effects: {} },
    ],
  },
  {
    id: "body_2",
    prompt: "When did you last feel at home in your body?",
    stage: "deepen",
    tags: ["body_image"],
    requires: ["body_image"],
    options: [
      { label: "Recently — small moments", effects: { hope: 1 } },
      { label: "Not for a long time 🪨", effects: { body_image: 2, sadness: 1 } },
      { label: "I'm not sure I ever have", effects: { body_image: 3, identity: 1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  COPING HABITS
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "cope_1",
    prompt: "When this feeling gets loud, what do you usually reach for?",
    stage: "explore",
    tags: ["doomscroll", "substance", "avoidance", "isolation"],
    options: [
      { label: "Phone — endless scrolling 📱", effects: { doomscroll: 2, avoidance: 1 } },
      { label: "Food — eating past full", effects: { appetite: 2 } },
      { label: "Skipping meals", effects: { appetite: 2 } },
      { label: "Alcohol / weed / something to numb", effects: { substance: 2, numbness: 1 } },
      { label: "Working harder", effects: { overwork: 2, avoidance: 1 } },
      { label: "Sleep — checking out", effects: { avoidance: 2 } },
      { label: "Picking fights", effects: { anger: 1, irritability: 1 } },
      { label: "Honestly nothing — I just sit with it", effects: { agency: 2, hope: 1 } },
    ],
  },
  {
    id: "cope_2",
    prompt: "Does the coping actually help, or does it just delay?",
    stage: "deepen",
    tags: ["avoidance", "doomscroll", "substance"],
    requires: ["avoidance", "doomscroll", "substance"],
    options: [
      { label: "It helps in the moment, hurts later", effects: { shame: 1, avoidance: 1 } },
      { label: "It doesn't even help in the moment anymore", effects: { hope: -1, agency: -1 } },
      { label: "It's becoming a problem", effects: { substance: 2, shame: 1 } },
      { label: "It's a tool — I use it on purpose", effects: { agency: 2 } },
    ],
  },
  {
    id: "cope_3",
    prompt: "How much of today have you spent on a screen?",
    stage: "deepen",
    tags: ["doomscroll", "avoidance"],
    requires: ["doomscroll"],
    options: [
      { label: "Less than 2 hours", effects: { agency: 1 } },
      { label: "2–5 hours", effects: { doomscroll: 1 } },
      { label: "Most of the day", effects: { doomscroll: 2, avoidance: 1 } },
      { label: "I genuinely don't remember not scrolling", effects: { doomscroll: 3, avoidance: 2 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  COGNITIVE PATTERNS
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "cog_1",
    prompt: "Read these and tell me which sounds the most like your inner voice today.",
    stage: "explore",
    tags: ["catastrophizing", "all_or_nothing", "self_blame", "mind_reading", "should_statements"],
    options: [
      { label: '"This is going to be a disaster"', effects: { catastrophizing: 2, anxiety: 1 } },
      { label: '"I always mess this up / I never get it right"', effects: { all_or_nothing: 2, self_blame: 1 } },
      { label: '"It\'s all my fault"', effects: { self_blame: 2, shame: 1 } },
      { label: '"They probably think I\'m…"', effects: { mind_reading: 2 } },
      { label: '"I should be over this / I should be doing more"', effects: { should_statements: 2, shame: 1 } },
      { label: "None — my inner voice is mostly steady today", effects: { hope: 2, agency: 1 } },
    ],
  },
  {
    id: "cog_2",
    prompt: "If a friend told you that exact thought about themselves, what would you say back?",
    stage: "deepen",
    tags: ["self_blame", "shame", "agency"],
    requires: ["self_blame", "shame", "should_statements"],
    options: [
      { label: '"That\'s not true, you\'re being too hard on yourself"', effects: { agency: 2, hope: 1 }, outcomeHint: "outcome_self_compassion" },
      { label: "I'd want them to feel better — but I can't apply it to myself", effects: { self_blame: 1, shame: 1 } },
      { label: "I'd agree with them, honestly", effects: { self_blame: 2 } },
      { label: "Not sure", effects: {} },
    ],
  },
  {
    id: "cog_3",
    prompt: "Is there a 'should' running your day?",
    stage: "deepen",
    tags: ["should_statements", "shame"],
    requires: ["should_statements"],
    options: [
      { label: '"I should be further along"', effects: { should_statements: 2, sadness: 1 } },
      { label: '"I should be over X by now"', effects: { should_statements: 2, grief: 1 } },
      { label: '"I shouldn\'t feel this way"', effects: { should_statements: 2, shame: 1 } },
      { label: '"I should be helping more"', effects: { should_statements: 1, people_pleasing: 1 } },
      { label: "More than one of those", effects: { should_statements: 3 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  GRIEF / LOSS
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "grf_1",
    prompt: "Is there a loss sitting in the background of all this?",
    stage: "explore",
    tags: ["grief", "sadness"],
    options: [
      { label: "Yes — someone I lost", effects: { grief: 3, sadness: 1 } },
      { label: "Yes — but it's a relationship that ended", effects: { grief: 2, romantic: 1 } },
      { label: "Yes — a version of myself / life I had", effects: { grief: 2, identity: 1 } },
      { label: "Yes — something else (job, health, place)", effects: { grief: 2 } },
      { label: "No, not really", effects: {} },
    ],
  },
  {
    id: "grf_2",
    prompt: "How long have you been carrying this loss?",
    stage: "deepen",
    tags: ["grief"],
    requires: ["grief"],
    options: [
      { label: "Recent — weeks", effects: { grief: 1 } },
      { label: "Months", effects: { grief: 2 } },
      { label: "More than a year", effects: { grief: 2, should_statements: 1 } },
      { label: "Years — I'm not sure I've actually grieved it", effects: { grief: 3, avoidance: 2 } },
    ],
  },
  {
    id: "grf_3",
    prompt: "Are you giving yourself permission to grieve?",
    stage: "resolution",
    tags: ["grief", "should_statements"],
    requires: ["grief"],
    options: [
      { label: "Yes — slowly", effects: { agency: 2, hope: 1 } },
      { label: "Sort of — but I'm rushing it", effects: { should_statements: 2 } },
      { label: "No — I'm staying busy so I don't feel it", effects: { avoidance: 2, grief: 1 }, outcomeHint: "outcome_grief_permission" },
      { label: "I think I'm afraid of how big it is", effects: { fear: 2, avoidance: 1 }, outcomeHint: "outcome_grief_permission" },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  MONEY
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "mny_1",
    prompt: "Is money a quiet stressor right now?",
    stage: "explore",
    tags: ["money", "anxiety"],
    options: [
      { label: "Yes — it's loud", effects: { money: 3, anxiety: 1 } },
      { label: "Yes — chronic, low-level", effects: { money: 2, anxiety: 1 } },
      { label: "It's tight but not panic-mode", effects: { money: 1 } },
      { label: "No, not the issue", effects: {} },
    ],
  },
  {
    id: "mny_2",
    prompt: "How are you sleeping with the money stress?",
    stage: "deepen",
    tags: ["money", "sleep"],
    requires: ["money"],
    options: [
      { label: "It's why I'm awake at night", effects: { sleep: 2, racing_mind: 2 } },
      { label: "I avoid thinking about it 'til I have to", effects: { avoidance: 2 } },
      { label: "It's taken a permanent seat in my head", effects: { racing_mind: 2 } },
      { label: "Honestly, I'm coping", effects: { agency: 2 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  STRENGTHS / RESOURCES (used to surface positive outcomes)
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "str_1",
    prompt: "Even today — is there one tiny thing you did right?",
    stage: "resolution",
    tags: ["hope", "agency"],
    options: [
      { label: "I got out of bed", effects: { agency: 2 } },
      { label: "I ate something", effects: { agency: 1 } },
      { label: "I reached out — even a little", effects: { support: 2, agency: 2 } },
      { label: "I'm here, talking to you", effects: { agency: 2, hope: 1 } },
      { label: "Honestly, no", effects: { hope: -1 } },
    ],
  },
  {
    id: "str_2",
    prompt: "Who in your life would actually want to know you're not okay?",
    stage: "resolution",
    tags: ["support", "loneliness"],
    options: [
      { label: "I can think of one or two", effects: { support: 2 } },
      { label: "Maybe one — but I don't want to bother them", effects: { support: 1, mind_reading: 1 } },
      { label: "I genuinely can't think of anyone", effects: { loneliness: 3, isolation: 2 } },
      { label: "A professional — therapist / GP", effects: { support: 2, agency: 2 } },
    ],
  },
  {
    id: "str_3",
    prompt: "What's something — anything — you've gotten through before that felt this heavy?",
    stage: "resolution",
    tags: ["hope", "agency"],
    options: [
      { label: "A breakup", effects: { agency: 1, hope: 1 } },
      { label: "A loss", effects: { agency: 1, hope: 1, grief: 1 } },
      { label: "A really dark depression", effects: { agency: 2, hope: 2 } },
      { label: "A burnout", effects: { agency: 1, hope: 1 } },
      { label: "Honestly, I'm not sure I have", effects: { hope: -1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  SAFETY check-in (always considered when sadness/numbness/grief loud)
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "saf_1",
    prompt: "I want to ask you something gently. Have you had any thoughts about not being here?",
    stage: "deepen",
    tags: ["passive_si", "active_si"],
    requires: ["sadness", "numbness", "grief", "loneliness"],
    options: [
      { label: "No, nothing like that", effects: { hope: 1 } },
      { label: "Sometimes — like 'what's the point' — but not seriously", effects: { passive_si: 2 } },
      { label: "Yes — I've thought about disappearing / not waking up", effects: { passive_si: 3 } },
      { label: "Yes — and I've thought about how", isCrisis: true, effects: { active_si: 5 } },
      { label: "I'd rather not say right now", effects: { passive_si: 1 } },
    ],
  },
  {
    id: "saf_2",
    prompt: "Are you safe right now? I just want to check.",
    stage: "deepen",
    tags: ["active_si", "self_harm"],
    requires: ["passive_si"],
    options: [
      { label: "Yes, I'm safe — just heavy", effects: { hope: 1 } },
      { label: "I'm safe but the thoughts are loud", effects: { passive_si: 2 } },
      { label: "I don't feel safe", isCrisis: true, effects: { active_si: 5 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  RESOLUTION-stage closers
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "res_1",
    prompt: "If we did one small thing together right now, what would feel doable?",
    stage: "resolution",
    tags: ["agency", "hope"],
    options: [
      { label: "A 90-second breathing exercise 🌬️", outcomeHint: "outcome_breathing", effects: { agency: 2 } },
      { label: "Writing a few lines in the journal 📓", outcomeHint: "outcome_journal_prompt", effects: { agency: 2 } },
      { label: "A grounding exercise 🌿", outcomeHint: "outcome_grounding", effects: { agency: 2 } },
      { label: "Texting one person", outcomeHint: "outcome_reach_out", effects: { agency: 2, support: 1 } },
      { label: "Honestly nothing — I'm tapped out", effects: { energy: 1, hope: -1 } },
    ],
  },
  {
    id: "res_2",
    prompt: "If I had to summarise what I'm hearing, what should I lead with?",
    stage: "resolution",
    tags: ["agency"],
    options: [
      { label: "What's heaviest", effects: {} },
      { label: "What's already working", effects: { hope: 1 } },
      { label: "A small next step", effects: { agency: 2 } },
      { label: "Just sit with me", effects: {} },
    ],
  },
];
