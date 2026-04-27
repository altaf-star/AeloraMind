/**
 * Extended question bank — deeper drill-downs and scenario-specific prompts.
 * Imported alongside `questions.ts` from `index.ts`.
 */
import type { Question } from "./questions";

export const QUESTIONS_EXTENDED: Question[] = [
  // ────────────────────────────────────────────────────────────────────────
  //  PANIC / ACUTE ANXIETY
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "pnc_1",
    prompt: "Has the anxiety ever crested into a full panic attack?",
    stage: "deepen",
    tags: ["anxiety", "fear", "tension"],
    requires: ["anxiety"],
    options: [
      { label: "Yes — I'm in one (or just had one) right now", effects: { anxiety: 3, fear: 2, tension: 2 }, outcomeHint: "outcome_grounding" },
      { label: "Yes — recently, but not now", effects: { anxiety: 1, fear: 1 } },
      { label: "Once or twice in my life", effects: { fear: 1 } },
      { label: "No, just chronic worry", effects: {} },
    ],
  },
  {
    id: "pnc_2",
    prompt: "When the panic shows up, what's the first sign in your body?",
    stage: "deepen",
    tags: ["tension", "fear"],
    requires: ["fear", "anxiety"],
    options: [
      { label: "Heart racing 💓", effects: { tension: 2 } },
      { label: "Can't breathe / chest tight 🫁", effects: { tension: 2 } },
      { label: "Hands tingling / shaking", effects: { tension: 2 } },
      { label: "Feel like I'll faint or be sick", effects: { tension: 2, fear: 1 } },
      { label: "Sense of doom comes first, body follows", effects: { catastrophizing: 2, fear: 1 } },
    ],
  },
  {
    id: "pnc_3",
    prompt: "When panic ends, how do you usually feel?",
    stage: "deepen",
    tags: ["energy", "shame"],
    requires: ["fear"],
    options: [
      { label: "Wiped out — like I've been hit by a truck", effects: { energy: 3 } },
      { label: "Embarrassed — even when I'm alone", effects: { shame: 2 } },
      { label: "Scared of the next one", effects: { fear: 2, anxiety: 1 } },
      { label: "Relieved — temporarily", effects: { hope: 1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  SOCIAL ANXIETY
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "soc_1",
    prompt: "Where does anxiety hit hardest socially?",
    stage: "deepen",
    tags: ["anxiety", "mind_reading", "people_pleasing"],
    requires: ["anxiety"],
    options: [
      { label: "Speaking up in group settings", effects: { mind_reading: 2 } },
      { label: "Replying to messages 📱", effects: { avoidance: 2, mind_reading: 1 } },
      { label: "Being seen / on camera", effects: { body_image: 1, mind_reading: 2 } },
      { label: "Saying no to people", effects: { people_pleasing: 3 } },
      { label: "Just existing around strangers", effects: { anxiety: 2 } },
      { label: "It's not really social — it's solo", effects: {} },
    ],
  },
  {
    id: "soc_2",
    prompt: "After a social thing, what does your brain do?",
    stage: "deepen",
    tags: ["mind_reading", "shame", "racing_mind"],
    requires: ["mind_reading"],
    options: [
      { label: "Replays everything I said wrong 🔁", effects: { mind_reading: 2, racing_mind: 2 } },
      { label: '"They probably hated that"', effects: { mind_reading: 3, shame: 1 } },
      { label: "I crash and need to be alone for hours", effects: { energy: 2, isolation: 1 } },
      { label: "I'm fine after — just need a minute", effects: { agency: 1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  PEOPLE-PLEASING / BOUNDARIES
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "pp_1",
    prompt: "When did you last say 'no' to something you didn't want to do?",
    stage: "deepen",
    tags: ["people_pleasing", "agency"],
    requires: ["people_pleasing"],
    options: [
      { label: "Recently — and it felt fine", effects: { agency: 2 } },
      { label: "Recently — but I felt awful afterwards", effects: { people_pleasing: 2, shame: 1 } },
      { label: "I can't remember", effects: { people_pleasing: 3 } },
      { label: "I'd rather suffer than disappoint someone", effects: { people_pleasing: 3, self_blame: 1 } },
    ],
  },
  {
    id: "pp_2",
    prompt: "Whose feelings are you tracking the hardest right now?",
    stage: "deepen",
    tags: ["people_pleasing", "family", "romantic"],
    requires: ["people_pleasing"],
    options: [
      { label: "My partner", effects: { romantic: 1, people_pleasing: 1 } },
      { label: "A parent", effects: { family: 1, people_pleasing: 1 } },
      { label: "A boss", effects: { work_school: 1, people_pleasing: 1 } },
      { label: "Multiple people, all the time", effects: { people_pleasing: 3, energy: 2 } },
    ],
  },
  {
    id: "pp_3",
    prompt: "If you stopped managing everyone's feelings for an hour, what would you actually do?",
    stage: "resolution",
    tags: ["agency", "hope", "people_pleasing"],
    requires: ["people_pleasing"],
    options: [
      { label: "Sleep", effects: { sleep: 1, energy: 1 } },
      { label: "Cry", effects: { sadness: 1, hope: 1 } },
      { label: "Make something / move my body", effects: { agency: 2, hope: 1 } },
      { label: "Honestly — I don't know who I am without it", effects: { identity: 3, people_pleasing: 1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  SUBSTANCE / NUMBING
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "sub_1",
    prompt: "What's the substance / habit you reach for to numb?",
    stage: "deepen",
    tags: ["substance", "doomscroll", "avoidance"],
    requires: ["substance"],
    options: [
      { label: "Alcohol 🍷", effects: { substance: 2 } },
      { label: "Weed 🌿", effects: { substance: 1 } },
      { label: "Vaping / nicotine 💨", effects: { substance: 1 } },
      { label: "Food / sugar 🍫", effects: { appetite: 2 } },
      { label: "Phone / internet 📱", effects: { doomscroll: 2 } },
      { label: "Gaming 🎮", effects: { avoidance: 2 } },
      { label: "Shopping 🛍️", effects: { avoidance: 1 } },
    ],
  },
  {
    id: "sub_2",
    prompt: "Has it crept up in amount or frequency lately?",
    stage: "deepen",
    tags: ["substance", "shame"],
    requires: ["substance"],
    options: [
      { label: "Yes — and I'm not okay with it", effects: { substance: 2, shame: 1, agency: 1 } },
      { label: "Yes — and I'm telling myself it's fine", effects: { substance: 3, avoidance: 2 } },
      { label: "Steady — but high", effects: { substance: 2 } },
      { label: "I've actually cut back", effects: { agency: 2, hope: 2 } },
    ],
  },
  {
    id: "sub_3",
    prompt: "If you didn't have it tonight, what feeling would come up?",
    stage: "deepen",
    tags: ["substance", "anxiety", "sadness"],
    requires: ["substance"],
    options: [
      { label: "Anxiety I can't sit with", effects: { anxiety: 2 } },
      { label: "Sadness I've been avoiding", effects: { sadness: 2, avoidance: 1 } },
      { label: "Restless — like I can't be in my own skin", effects: { tension: 2 } },
      { label: "Nothing — that's the scary part", effects: { numbness: 2 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  WORK SPECIFICS
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "wks_1",
    prompt: "Is there one specific person at work / school making this harder?",
    stage: "deepen",
    tags: ["work_school", "anger"],
    requires: ["work_school"],
    options: [
      { label: "Yes — my boss / a teacher", effects: { work_school: 2, anger: 1 } },
      { label: "Yes — a peer / classmate", effects: { work_school: 1 } },
      { label: "Yes — and they're treating me unfairly", effects: { work_school: 2, anger: 2 } },
      { label: "No, it's the work itself", effects: { work_school: 1 } },
      { label: "It's me — I feel like I don't belong here", effects: { work_school: 1, identity: 2, mind_reading: 1 } },
    ],
  },
  {
    id: "wks_2",
    prompt: "Do you feel like you can be honest about how you're doing at work?",
    stage: "deepen",
    tags: ["work_school", "people_pleasing"],
    requires: ["work_school"],
    options: [
      { label: "Yes — there's psychological safety", effects: { support: 2 } },
      { label: "Sort of — with one person", effects: { support: 1 } },
      { label: "No — I'm performing 'fine'", effects: { people_pleasing: 2, work_school: 1 } },
      { label: "Absolutely not — it would be used against me", effects: { work_school: 2, isolation: 1 } },
    ],
  },
  {
    id: "wks_3",
    prompt: "What part of you wakes up dreading the day?",
    stage: "deepen",
    tags: ["work_school", "purpose"],
    requires: ["work_school"],
    options: [
      { label: "The whole me", effects: { work_school: 2, energy: 2 } },
      { label: "The bit that has to perform", effects: { work_school: 1, people_pleasing: 1 } },
      { label: "The bit that has to face one person", effects: { work_school: 1 } },
      { label: "I don't dread it — I just feel empty", effects: { numbness: 2, purpose: 1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  SCHOOL / EXAMS
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "sch_1",
    prompt: "Is there an exam / deadline weighing on you?",
    stage: "deepen",
    tags: ["work_school", "anxiety", "should_statements"],
    requires: ["work_school"],
    options: [
      { label: "Yes — it's all-consuming", effects: { work_school: 2, anxiety: 2, racing_mind: 1 } },
      { label: "Yes — but I'm avoiding it", effects: { avoidance: 2, anxiety: 1 } },
      { label: "Yes — and I should already be studying", effects: { should_statements: 2, anxiety: 1 } },
      { label: "No — but expectations are crushing", effects: { should_statements: 2 } },
      { label: "Not really", effects: {} },
    ],
  },
  {
    id: "sch_2",
    prompt: "Whose expectation is loudest in your head about school?",
    stage: "deepen",
    tags: ["family", "should_statements"],
    requires: ["work_school"],
    options: [
      { label: "Parents / family", effects: { family: 2, should_statements: 2 } },
      { label: "My own — I'm a perfectionist", effects: { should_statements: 2, self_blame: 1 } },
      { label: "Society / 'where I should be by now'", effects: { should_statements: 2, identity: 1 } },
      { label: "Nobody specific — just heavy", effects: { should_statements: 1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  ROUTINE & BASICS
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "rou_1",
    prompt: "When did you last drink water? Be honest.",
    stage: "resolution",
    tags: ["energy", "agency"],
    options: [
      { label: "Recently", effects: { agency: 1 } },
      { label: "A few hours ago", effects: {} },
      { label: "I genuinely can't remember", effects: { energy: 1, agency: -1 }, outcomeHint: "outcome_basics" },
      { label: "I'll get some now", effects: { agency: 2 } },
    ],
  },
  {
    id: "rou_2",
    prompt: "Have you been outside today, even for 5 minutes?",
    stage: "resolution",
    tags: ["energy", "isolation", "agency"],
    options: [
      { label: "Yes — proper outside time", effects: { hope: 1 } },
      { label: "Briefly — to a shop or similar", effects: { agency: 1 } },
      { label: "Just to a window", effects: { isolation: 1 } },
      { label: "No — I haven't left the house", effects: { isolation: 2, energy: 1 }, outcomeHint: "outcome_basics" },
      { label: "Not in days", effects: { isolation: 3, energy: 2 }, outcomeHint: "outcome_basics" },
    ],
  },
  {
    id: "rou_3",
    prompt: "When did you last move your body intentionally?",
    stage: "resolution",
    tags: ["energy", "agency", "body_image"],
    options: [
      { label: "Today", effects: { agency: 2, hope: 1 } },
      { label: "This week", effects: { agency: 1 } },
      { label: "A while", effects: { energy: 1 } },
      { label: "I genuinely can't remember", effects: { energy: 2, agency: -1 } },
    ],
  },
  {
    id: "rou_4",
    prompt: "Have you eaten today?",
    stage: "deepen",
    tags: ["appetite", "energy"],
    options: [
      { label: "Properly", effects: { agency: 1 } },
      { label: "A bit / snacks", effects: {} },
      { label: "Coffee and vibes ☕", effects: { appetite: 2, energy: 1 } },
      { label: "Nothing", effects: { appetite: 3, energy: 2 } },
      { label: "Too much, and I feel awful about it", effects: { appetite: 2, body_image: 1, shame: 1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  FOCUS / EXECUTIVE FUNCTION
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "foc_1",
    prompt: "How's your focus today?",
    stage: "explore",
    tags: ["focus", "racing_mind"],
    options: [
      { label: "Sharp", effects: { hope: 1, agency: 1 } },
      { label: "Patchy — fading in and out", effects: { focus: 1 } },
      { label: "Wandering — I can't sit with anything", effects: { focus: 2, racing_mind: 1 } },
      { label: "Foggy — like swimming in cotton", effects: { focus: 3, energy: 1 } },
      { label: "I open something, then forget what I was doing", effects: { focus: 2 } },
    ],
  },
  {
    id: "foc_2",
    prompt: "How long since you did something without checking your phone?",
    stage: "deepen",
    tags: ["focus", "doomscroll"],
    requires: ["focus"],
    options: [
      { label: "Less than 30 minutes", effects: { focus: 1 } },
      { label: "Hours", effects: { doomscroll: 2 } },
      { label: "I literally can't", effects: { doomscroll: 3, focus: 1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  SHAME deepening
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "shm_1",
    prompt: "Is there something you keep replaying that you're ashamed of?",
    stage: "deepen",
    tags: ["shame", "racing_mind"],
    requires: ["shame"],
    options: [
      { label: "Yes — something specific", effects: { shame: 2, racing_mind: 2 } },
      { label: "Yes — many small things stack up", effects: { shame: 2, self_blame: 1 } },
      { label: "Not specific — just a general 'I'm not enough'", effects: { shame: 3, self_blame: 2 } },
      { label: "Not really shame — it's something else", effects: {} },
    ],
  },
  {
    id: "shm_2",
    prompt: "Have you told anyone about it?",
    stage: "deepen",
    tags: ["shame", "isolation"],
    requires: ["shame"],
    options: [
      { label: "Yes — and it helped", effects: { support: 2, shame: -1 } },
      { label: "Yes — and it didn't help", effects: { isolation: 1 } },
      { label: "No — I don't trust anyone with it", effects: { isolation: 2, shame: 1 } },
      { label: "No — I'm not ready", effects: { shame: 1 } },
    ],
  },
  {
    id: "shm_3",
    prompt: "If you set the shame down for one minute, what's underneath?",
    stage: "resolution",
    tags: ["shame", "sadness", "fear"],
    requires: ["shame"],
    options: [
      { label: "Sadness", effects: { sadness: 2 } },
      { label: "Fear of being found out", effects: { fear: 2 } },
      { label: "Anger at how I was treated", effects: { anger: 2 } },
      { label: "Grief for who I could have been", effects: { grief: 2 } },
      { label: "Nothing — just exhaustion", effects: { numbness: 1, energy: 2 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  IDENTITY deepening
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "idd_1",
    prompt: "Is there a part of your identity that feels misunderstood?",
    stage: "deepen",
    tags: ["identity", "loneliness"],
    requires: ["identity"],
    options: [
      { label: "My faith / spirituality", effects: { identity: 1 } },
      { label: "My gender or sexuality 🏳️‍🌈", effects: { identity: 2, isolation: 1 } },
      { label: "My culture / background", effects: { identity: 2 } },
      { label: "My neurodivergence (ADHD, autism, etc.)", effects: { identity: 2, focus: 1 } },
      { label: "My values — they don't match my circle", effects: { identity: 2, loneliness: 1 } },
      { label: "Multiple of the above", effects: { identity: 3, loneliness: 2 } },
    ],
  },
  {
    id: "idd_2",
    prompt: "Is there a place / community where you feel fully yourself?",
    stage: "deepen",
    tags: ["support", "identity"],
    requires: ["identity"],
    options: [
      { label: "Yes — a real one", effects: { support: 2, hope: 1 } },
      { label: "Online only", effects: { support: 1 } },
      { label: "I had one, but I lost touch", effects: { loneliness: 2, grief: 1 } },
      { label: "Never had one", effects: { loneliness: 3, identity: 2 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  HOPE / WHAT'S WORKING
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "hop_1",
    prompt: "Is there a small thing in the next 24 hours you're quietly looking forward to?",
    stage: "resolution",
    tags: ["hope"],
    options: [
      { label: "Yes — something specific", effects: { hope: 2 } },
      { label: "Maybe — if I can just get there", effects: { hope: 1, energy: 1 } },
      { label: "Honestly, no", effects: { hope: -2, sadness: 1 } },
      { label: "I haven't thought that far", effects: { focus: 1 } },
    ],
  },
  {
    id: "hop_2",
    prompt: "If today were a 1, what would tomorrow being a 2 look like?",
    stage: "resolution",
    tags: ["hope", "agency"],
    options: [
      { label: "Sleeping more", effects: { sleep: 1, agency: 1 } },
      { label: "Texting one person back", effects: { support: 1, agency: 2 } },
      { label: "Eating something real", effects: { appetite: 1, agency: 1 } },
      { label: "10 minutes outside", effects: { isolation: -1, agency: 2 } },
      { label: "Just not making it worse", effects: { hope: 1 } },
      { label: "I can't imagine it being different", effects: { hope: -2 } },
    ],
  },
  {
    id: "hop_3",
    prompt: "What would 'I'm okay' look like for you, in plain language?",
    stage: "resolution",
    tags: ["hope", "purpose"],
    options: [
      { label: "Steady, not happy — just steady", effects: { hope: 2 } },
      { label: "Sleeping through the night", effects: { sleep: 1 } },
      { label: "Not dreading the morning", effects: { hope: 2, work_school: 1 } },
      { label: "Feeling something — anything — fully", effects: { numbness: 1, hope: 1 } },
      { label: "I genuinely don't know", effects: { purpose: 1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  COGNITIVE drill-downs
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "cgd_1",
    prompt: "What's one thought that's been on a loop today?",
    stage: "deepen",
    tags: ["racing_mind", "catastrophizing"],
    requires: ["racing_mind"],
    options: [
      { label: '"I shouldn\'t have said that"', effects: { mind_reading: 2, shame: 1, racing_mind: 1 } },
      { label: '"What if X happens?"', effects: { catastrophizing: 2, anxiety: 1 } },
      { label: '"I\'m running out of time"', effects: { anxiety: 2, should_statements: 1 } },
      { label: '"Nothing is going to change"', effects: { hope: -2, sadness: 1 } },
      { label: "It's not words — just images / replays", effects: { racing_mind: 2 } },
    ],
  },
  {
    id: "cgd_2",
    prompt: "Is there evidence the loop might not be the whole truth?",
    stage: "deepen",
    tags: ["agency", "self_blame"],
    requires: ["catastrophizing", "self_blame", "all_or_nothing"],
    options: [
      { label: "Yes — when I think about it, there is", effects: { agency: 2 } },
      { label: "Logically yes, but it doesn't *feel* less true", effects: { agency: 1, shame: 1 } },
      { label: "I can't see any evidence against it", effects: { catastrophizing: 1, self_blame: 1 } },
      { label: "I haven't tried to look", effects: { avoidance: 1 } },
    ],
  },
  {
    id: "cgd_3",
    prompt: "What would 'kinder but still honest' sound like, said about you?",
    stage: "resolution",
    tags: ["self_blame", "shame", "agency"],
    requires: ["self_blame", "shame"],
    options: [
      { label: '"You\'re tired, not broken"', effects: { hope: 2, agency: 1 } },
      { label: '"You\'re doing your best with what you have"', effects: { hope: 2 } },
      { label: '"This part of you is hurting and that\'s real"', effects: { agency: 2 } },
      { label: "I can't make myself believe any of those right now", effects: { self_blame: 1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  TRAUMA-AWARE (gentle, NOT probing)
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "trm_1",
    prompt: "Is something old getting stirred up by something new?",
    stage: "deepen",
    tags: ["grief", "fear", "shame"],
    requires: ["sadness", "fear", "anxiety"],
    options: [
      { label: "Yes — and I recognise it", effects: { grief: 2, agency: 1 } },
      { label: "Yes — and I'd rather not name it right now", effects: { avoidance: 1, fear: 1 } },
      { label: "Maybe — I'm not sure", effects: { grief: 1 } },
      { label: "No, it feels more present-day", effects: {} },
    ],
  },
  {
    id: "trm_2",
    prompt: "When the old thing surfaces, do you feel safe in your body?",
    stage: "deepen",
    tags: ["fear", "tension", "numbness"],
    requires: ["grief", "fear"],
    options: [
      { label: "Mostly", effects: { agency: 1 } },
      { label: "Not really — I check out / dissociate", effects: { numbness: 2 } },
      { label: "I feel small / very young", effects: { fear: 2 } },
      { label: "I'm working with a therapist on it", effects: { support: 2, agency: 2 } },
      { label: "I don't have anyone helping me with it", effects: { isolation: 1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  WHAT THIS PART OF YOU NEEDS
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "ned_1",
    prompt: "If the heaviest part of you could ask for one thing, what would it be?",
    stage: "resolution",
    tags: ["agency", "support", "hope"],
    options: [
      { label: "To be held", effects: { loneliness: 1, support: 1 } },
      { label: "To be listened to without being fixed", effects: { support: 2 } },
      { label: "To rest properly", effects: { sleep: 1, energy: 1 } },
      { label: "To be told it's not all my fault", effects: { self_blame: 1, hope: 1 } },
      { label: "To be allowed to fall apart", effects: { hope: 1, agency: 1 } },
      { label: "To know I'm not alone in feeling this", effects: { loneliness: 1, hope: 1 } },
    ],
  },
  {
    id: "ned_2",
    prompt: "What would it cost to give that to yourself, even partially, today?",
    stage: "resolution",
    tags: ["agency"],
    options: [
      { label: "Nothing — I just hadn't given myself permission", effects: { agency: 3 } },
      { label: "Saying no to something tomorrow", effects: { agency: 2, people_pleasing: 1 } },
      { label: "Telling one person I'm not okay", effects: { support: 2, agency: 1 } },
      { label: "I genuinely don't know how", effects: { agency: 1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  GRIEF deepening
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "grd_1",
    prompt: "When grief shows up, how does it usually look?",
    stage: "deepen",
    tags: ["grief", "anger", "numbness"],
    requires: ["grief"],
    options: [
      { label: "Sudden tears 💧", effects: { sadness: 2 } },
      { label: "A heavy ache I can't shake", effects: { grief: 2, energy: 1 } },
      { label: "Rage I don't expect", effects: { anger: 2 } },
      { label: "Numb — I can't access it", effects: { numbness: 2 } },
      { label: "Guilt for laughing / moving on", effects: { guilt: 2, should_statements: 1 } },
    ],
  },
  {
    id: "grd_2",
    prompt: "Is there something you wish you could have said to them?",
    stage: "deepen",
    tags: ["grief", "guilt"],
    requires: ["grief"],
    options: [
      { label: "Yes — I keep replaying it", effects: { guilt: 2, racing_mind: 1 } },
      { label: "Yes — I've tried writing it down", effects: { agency: 2 } },
      { label: "Yes — but I can't bear to think of it", effects: { avoidance: 2 } },
      { label: "Not sure — it's complicated", effects: { grief: 1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  GUILT specific
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "gui_1",
    prompt: "Is the guilt about something you did, or about how you feel?",
    stage: "deepen",
    tags: ["guilt", "shame"],
    requires: ["guilt"],
    options: [
      { label: "Something I did or didn't do", effects: { guilt: 2 } },
      { label: "How I'm feeling — like I have no right to feel this", effects: { should_statements: 2, shame: 1 } },
      { label: "Both, honestly", effects: { guilt: 2, shame: 1 } },
      { label: "I'm not sure", effects: { guilt: 1 } },
    ],
  },
  {
    id: "gui_2",
    prompt: "Is the guilt asking you to repair something, or to keep punishing yourself?",
    stage: "resolution",
    tags: ["guilt", "self_blame", "agency"],
    requires: ["guilt"],
    options: [
      { label: "There's something I could repair", effects: { agency: 2 }, outcomeHint: "outcome_repair_step" },
      { label: "There's nothing left to repair — just self-punishment", effects: { self_blame: 2, hope: -1 } },
      { label: "I'm not ready to stop punishing myself", effects: { self_blame: 2, shame: 1 } },
      { label: "I want to forgive myself, but I don't know how", effects: { agency: 1, hope: 1 }, outcomeHint: "outcome_self_compassion" },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  AVOIDANCE patterns
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "avd_1",
    prompt: "Is there something you're avoiding that's getting bigger by avoiding it?",
    stage: "deepen",
    tags: ["avoidance", "anxiety"],
    requires: ["avoidance"],
    options: [
      { label: "A conversation 💬", effects: { avoidance: 2, romantic: 1, family: 1 } },
      { label: "A task / piece of admin 📄", effects: { avoidance: 2, work_school: 1 } },
      { label: "Money / a bill 💸", effects: { money: 2, avoidance: 2 } },
      { label: "A medical thing 🩺", effects: { avoidance: 2, fear: 1 } },
      { label: "A feeling I don't want to feel", effects: { avoidance: 2, fear: 1 } },
    ],
  },
  {
    id: "avd_2",
    prompt: "What's the smallest piece of it you could touch today — not finish, just touch?",
    stage: "resolution",
    tags: ["agency", "avoidance"],
    requires: ["avoidance"],
    options: [
      { label: "Open the email / draft a reply", effects: { agency: 2, avoidance: -1 } },
      { label: "Look at the number / open the app", effects: { agency: 2 } },
      { label: "Say it out loud to one person", effects: { support: 2, agency: 2 } },
      { label: "Just write what I'm avoiding on paper", effects: { agency: 1 } },
      { label: "Even that feels too big right now", effects: { energy: 1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  CONNECTION / REPAIR
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "con_1",
    prompt: "Is there a relationship that needs a small repair?",
    stage: "deepen",
    tags: ["romantic", "family", "friends"],
    options: [
      { label: "Yes — and I know what I'd say", effects: { agency: 2 } },
      { label: "Yes — but I don't know how to start", effects: { fear: 1 }, outcomeHint: "outcome_repair_step" },
      { label: "Yes — but I don't think they want it", effects: { mind_reading: 2 } },
      { label: "No — most of mine are okay", effects: { support: 1 } },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────
  //  END / TRANSITION
  // ────────────────────────────────────────────────────────────────────────
  {
    id: "end_1",
    prompt: "Before we wrap up — is there one sentence you wish someone would say to you right now?",
    stage: "resolution",
    tags: ["support", "loneliness"],
    options: [
      { label: '"You don\'t have to be okay for me to love you"', effects: { support: 1, loneliness: -1 } },
      { label: '"You\'re doing better than you think"', effects: { hope: 2 } },
      { label: '"Take all the time you need"', effects: { agency: 1 } },
      { label: '"I\'m proud of you"', effects: { hope: 1, support: 1 } },
      { label: '"You\'re allowed to feel this"', effects: { shame: -1, hope: 1 } },
      { label: "Nothing comes to mind", effects: {} },
    ],
  },
  {
    id: "end_2",
    prompt: "If you opened the app again tomorrow, what would past-you want future-you to remember?",
    stage: "resolution",
    tags: ["hope", "agency"],
    options: [
      { label: "That I showed up tonight", effects: { agency: 2, hope: 1 } },
      { label: "That I'm not alone in this", effects: { loneliness: -1, hope: 1 } },
      { label: "One small step I'm planning", effects: { agency: 2 } },
      { label: "Honestly, I'm not sure", effects: {} },
    ],
  },
];
