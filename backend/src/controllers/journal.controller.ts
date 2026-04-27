import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { JournalEntry } from "../models/JournalEntry";
import { encrypt, safeDecrypt } from "../services/encryption.service";
import { aiService } from "../services/ai.service";
import { HttpError } from "../middleware/error.middleware";

const createSchema = z.object({
  title: z.string().max(120).optional(),
  content: z.string().min(1).max(20_000),
  source: z.enum(["text", "voice"]).default("text"),
});

const updateSchema = z.object({
  title: z.string().max(120).optional(),
  content: z.string().min(1).max(20_000).optional(),
});

export async function createEntry(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) throw new HttpError(401, "Not authenticated");
    const body = createSchema.parse(req.body);

    const insights = await aiService.journalInsights(body.content);

    const entry = await JournalEntry.create({
      userId: req.userId,
      title: body.title,
      content: encrypt(body.content),
      source: body.source,
      detectedEmotion: insights.emotion,
      insights: insights.insights,
      themes: insights.themes,
    });

    res.status(201).json({
      id: entry._id,
      title: entry.title,
      content: body.content,
      source: entry.source,
      detectedEmotion: entry.detectedEmotion,
      insights: entry.insights,
      themes: entry.themes,
      createdAt: entry.createdAt,
    });
  } catch (err) {
    next(err);
  }
}

export async function listEntries(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) throw new HttpError(401, "Not authenticated");
    const limit = Math.min(parseInt((req.query.limit as string) || "20", 10), 100);
    const page = Math.max(parseInt((req.query.page as string) || "1", 10), 1);

    const [items, total] = await Promise.all([
      JournalEntry.find({ userId: req.userId })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      JournalEntry.countDocuments({ userId: req.userId }),
    ]);

    res.json({
      page,
      limit,
      total,
      items: items.map((e) => ({
        id: e._id,
        title: e.title,
        preview: safeDecrypt(e.content).slice(0, 180),
        source: e.source,
        detectedEmotion: e.detectedEmotion,
        themes: e.themes,
        createdAt: e.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function getEntry(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) throw new HttpError(401, "Not authenticated");
    const entry = await JournalEntry.findOne({ _id: req.params.id, userId: req.userId });
    if (!entry) throw new HttpError(404, "Journal entry not found");
    res.json({
      id: entry._id,
      title: entry.title,
      content: safeDecrypt(entry.content),
      source: entry.source,
      detectedEmotion: entry.detectedEmotion,
      insights: entry.insights,
      themes: entry.themes,
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateEntry(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) throw new HttpError(401, "Not authenticated");
    const body = updateSchema.parse(req.body);
    const entry = await JournalEntry.findOne({ _id: req.params.id, userId: req.userId });
    if (!entry) throw new HttpError(404, "Journal entry not found");

    if (body.title !== undefined) entry.title = body.title;
    if (body.content !== undefined) {
      entry.content = encrypt(body.content);
      const insights = await aiService.journalInsights(body.content);
      entry.detectedEmotion = insights.emotion;
      entry.insights = insights.insights;
      entry.themes = insights.themes;
    }
    await entry.save();
    res.json({ id: entry._id });
  } catch (err) {
    next(err);
  }
}

export async function deleteEntry(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) throw new HttpError(401, "Not authenticated");
    const result = await JournalEntry.deleteOne({ _id: req.params.id, userId: req.userId });
    if (result.deletedCount === 0) throw new HttpError(404, "Journal entry not found");
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
