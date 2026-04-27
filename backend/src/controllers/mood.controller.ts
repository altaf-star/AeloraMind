import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { MoodLog } from "../models/MoodLog";
import { encrypt, safeDecrypt } from "../services/encryption.service";
import { HttpError } from "../middleware/error.middleware";

const logSchema = z.object({
  moodScore: z.number().int().min(1).max(5),
  emoji: z.string().min(1).max(8),
  note: z.string().max(2000).optional(),
  tags: z.array(z.string().max(40)).max(10).optional(),
  date: z.string().datetime().optional(),
});

function dayBucket(d: Date): Date {
  const x = new Date(d);
  x.setUTCHours(0, 0, 0, 0);
  return x;
}

export async function createMood(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) throw new HttpError(401, "Not authenticated");
    const body = logSchema.parse(req.body);
    const date = dayBucket(body.date ? new Date(body.date) : new Date());

    // Upsert the day so a user can revise today's mood without duplicates.
    const updated = await MoodLog.findOneAndUpdate(
      { userId: req.userId, date },
      {
        userId: req.userId,
        moodScore: body.moodScore,
        emoji: body.emoji,
        note: body.note ? encrypt(body.note) : undefined,
        tags: body.tags || [],
        date,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    res.status(201).json({
      id: updated._id,
      moodScore: updated.moodScore,
      emoji: updated.emoji,
      note: updated.note ? safeDecrypt(updated.note) : null,
      tags: updated.tags,
      date: updated.date,
    });
  } catch (err) {
    next(err);
  }
}

export async function getHistory(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) throw new HttpError(401, "Not authenticated");
    const days = Math.min(parseInt((req.query.days as string) || "30", 10), 365);
    const since = new Date();
    since.setUTCDate(since.getUTCDate() - days);
    since.setUTCHours(0, 0, 0, 0);

    const logs = await MoodLog.find({ userId: req.userId, date: { $gte: since } })
      .sort({ date: 1 })
      .lean();

    res.json({
      logs: logs.map((l) => ({
        id: l._id,
        moodScore: l.moodScore,
        emoji: l.emoji,
        note: l.note ? safeDecrypt(l.note) : null,
        tags: l.tags,
        date: l.date,
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function getInsights(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) throw new HttpError(401, "Not authenticated");

    const since = new Date();
    since.setUTCDate(since.getUTCDate() - 30);
    since.setUTCHours(0, 0, 0, 0);

    const logs = await MoodLog.find({ userId: req.userId, date: { $gte: since } })
      .sort({ date: 1 })
      .lean();

    if (logs.length === 0) {
      res.json({
        weeklyAverage: null,
        monthlyAverage: null,
        trend: "stable",
        streak: 0,
        bestDay: null,
        worstDay: null,
        series: [],
      });
      return;
    }

    const series = logs.map((l) => ({ date: l.date, score: l.moodScore, emoji: l.emoji }));

    const weekStart = new Date();
    weekStart.setUTCDate(weekStart.getUTCDate() - 7);
    const weekLogs = logs.filter((l) => l.date >= weekStart);

    const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    const weeklyAverage = weekLogs.length ? Number(avg(weekLogs.map((l) => l.moodScore)).toFixed(2)) : null;
    const monthlyAverage = Number(avg(logs.map((l) => l.moodScore)).toFixed(2));

    // Trend: compare first half vs. second half of the window.
    const half = Math.floor(logs.length / 2);
    const earlier = logs.slice(0, half).map((l) => l.moodScore);
    const later = logs.slice(half).map((l) => l.moodScore);
    const trend =
      earlier.length === 0 || later.length === 0
        ? "stable"
        : avg(later) - avg(earlier) > 0.3
          ? "improving"
          : avg(earlier) - avg(later) > 0.3
            ? "declining"
            : "stable";

    // Logging streak (consecutive days ending today).
    let streak = 0;
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    for (let i = logs.length - 1; i >= 0; i--) {
      const expected = new Date(today);
      expected.setUTCDate(expected.getUTCDate() - streak);
      if (logs[i].date.getTime() === expected.getTime()) streak++;
      else break;
    }

    const bestDay = logs.reduce((acc, l) => (l.moodScore > acc.moodScore ? l : acc), logs[0]);
    const worstDay = logs.reduce((acc, l) => (l.moodScore < acc.moodScore ? l : acc), logs[0]);

    res.json({
      weeklyAverage,
      monthlyAverage,
      trend,
      streak,
      bestDay: { date: bestDay.date, score: bestDay.moodScore, emoji: bestDay.emoji },
      worstDay: { date: worstDay.date, score: worstDay.moodScore, emoji: worstDay.emoji },
      series,
    });
  } catch (err) {
    next(err);
  }
}
