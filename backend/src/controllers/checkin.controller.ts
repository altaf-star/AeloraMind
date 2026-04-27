import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { CheckinSession } from "../models/CheckinSession";
import { ALL_QUESTIONS, emptyState } from "../checkin";
import { selectNextStep, applyOption, type SessionState } from "../checkin/selector";
import { HttpError } from "../middleware/error.middleware";

const answerSchema = z.object({
  sessionId: z.string().min(1),
  questionId: z.string().min(1),
  optionIndex: z.number().int().min(0).max(15),
});

/** Personalises an outcome's `summary` / `suggestions` with the user's top themes. */
function personalise(template: string, topThemes: string[]): string {
  if (!template.includes("{topThemes}")) return template;
  const friendly = topThemes.map(humanizeTheme);
  let phrase: string;
  if (friendly.length === 0) phrase = "what you've shared";
  else if (friendly.length === 1) phrase = friendly[0];
  else phrase = `${friendly.slice(0, -1).join(", ")} and ${friendly[friendly.length - 1]}`;
  return template.replace(/\{topThemes\}/g, phrase);
}

function humanizeTheme(t: string): string {
  return t.replace(/_/g, " ");
}

function publicQuestion(qId: string) {
  const q = ALL_QUESTIONS.find((x) => x.id === qId);
  if (!q) throw new HttpError(404, "Question not found");
  return {
    id: q.id,
    prompt: q.prompt,
    options: q.options.map((o, i) => ({
      index: i,
      label: o.label,
      isCrisis: !!o.isCrisis,
    })),
  };
}

export async function start(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) throw new HttpError(401, "Not authenticated");
    const session = await CheckinSession.create({
      userId: req.userId,
      state: { scores: emptyState(), asked: [], outcomeHints: [], crisisFlag: false },
      turns: [],
      status: "in_progress",
    });

    const step = selectNextStep(session.state as SessionState);
    if (step.kind !== "question") {
      // Extremely unlikely on a brand-new session, but handle it.
      return finalise(session, step, res);
    }

    res.status(201).json({
      sessionId: session._id.toString(),
      kind: "question",
      question: publicQuestion(step.question.id),
      progress: step.progress,
    });
  } catch (err) {
    next(err);
  }
}

export async function answer(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) throw new HttpError(401, "Not authenticated");
    const body = answerSchema.parse(req.body);

    const session = await CheckinSession.findOne({ _id: body.sessionId, userId: req.userId });
    if (!session) throw new HttpError(404, "Session not found");
    if (session.status !== "in_progress") throw new HttpError(409, "Session is already complete");

    const question = ALL_QUESTIONS.find((q) => q.id === body.questionId);
    if (!question) throw new HttpError(404, "Question not found");
    const option = question.options[body.optionIndex];
    if (!option) throw new HttpError(400, "Option index out of range");

    // Apply the answer to the running state
    const newState = applyOption(
      session.state as SessionState,
      question.id,
      option.effects,
      option.outcomeHint,
      option.isCrisis,
    );
    session.state = newState as never;
    session.turns.push({
      questionId: question.id,
      questionPrompt: question.prompt,
      optionLabel: option.label,
      timestamp: new Date(),
    });

    // Decide what's next
    const next = selectNextStep(newState);

    if (next.kind === "outcome") {
      return finalise(session, next, res);
    }

    await session.save();
    res.json({
      sessionId: session._id.toString(),
      kind: "question",
      question: publicQuestion(next.question.id),
      progress: next.progress,
    });
  } catch (err) {
    next(err);
  }
}

async function finalise(
  session: InstanceType<typeof CheckinSession>,
  step: Extract<ReturnType<typeof selectNextStep>, { kind: "outcome" }>,
  res: Response,
) {
  const personalisedSummary = personalise(step.outcome.summary, step.topThemes);
  const personalisedSuggestions = step.outcome.suggestions.map((s) => personalise(s, step.topThemes));

  session.outcome = {
    id: step.outcome.id,
    title: step.outcome.title,
    summary: personalisedSummary,
    suggestions: personalisedSuggestions,
    cta: step.outcome.cta,
    topThemes: step.topThemes,
  };
  session.status = "completed";
  session.completedAt = new Date();
  await session.save();

  res.json({
    sessionId: session._id.toString(),
    kind: "outcome",
    outcome: session.outcome,
    isCrisis: step.outcome.id === "outcome_crisis" || session.state.crisisFlag,
  });
}

export async function abandon(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) throw new HttpError(401, "Not authenticated");
    const session = await CheckinSession.findOne({ _id: req.params.id, userId: req.userId });
    if (!session) throw new HttpError(404, "Session not found");
    if (session.status === "in_progress") {
      session.status = "abandoned";
      await session.save();
    }
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

export async function recent(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) throw new HttpError(401, "Not authenticated");
    const sessions = await CheckinSession.find({ userId: req.userId, status: "completed" })
      .sort({ completedAt: -1 })
      .limit(20)
      .select("_id outcome turns startedAt completedAt")
      .lean();
    res.json({
      sessions: sessions.map((s) => ({
        id: s._id,
        title: s.outcome?.title ?? "—",
        summary: s.outcome?.summary ?? "",
        topThemes: s.outcome?.topThemes ?? [],
        questionCount: s.turns.length,
        completedAt: s.completedAt,
      })),
    });
  } catch (err) {
    next(err);
  }
}
