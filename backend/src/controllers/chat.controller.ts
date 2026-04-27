import { Request, Response, NextFunction } from "express";
import { Types } from "mongoose";
import { z } from "zod";
import { Chat, IChatMessage } from "../models/Chat";
import { aiService, ChatTurn } from "../services/ai.service";
import { assessCrisis } from "../services/crisis.service";
import { encrypt, safeDecrypt } from "../services/encryption.service";
import { HttpError } from "../middleware/error.middleware";

const sendSchema = z.object({
  message: z.string().min(1).max(4000),
});

const HISTORY_TURNS = 12;

function decryptMessage(m: IChatMessage) {
  return {
    id: m._id?.toString(),
    sender: m.sender,
    content: safeDecrypt(m.content),
    emotion: m.emotion,
    crisisLevel: m.crisisLevel,
    timestamp: m.timestamp,
  };
}

async function getOrCreateChat(userId: string) {
  let chat = await Chat.findOne({ userId });
  if (!chat) chat = await Chat.create({ userId, messages: [] });
  return chat;
}

export async function sendMessage(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) throw new HttpError(401, "Not authenticated");
    const { message } = sendSchema.parse(req.body);

    const chat = await getOrCreateChat(req.userId);

    // Decrypt the most recent turns for context.
    const history: ChatTurn[] = chat.messages
      .slice(-HISTORY_TURNS)
      .map((m) => ({
        role: m.sender === "assistant" ? "assistant" : "user",
        content: safeDecrypt(m.content),
      }));

    const [crisis, ai] = await Promise.all([
      assessCrisis(message),
      aiService.chat(message, history),
    ]);

    const now = new Date();
    const userMsg: IChatMessage = {
      sender: "user",
      content: encrypt(message),
      crisisLevel: crisis.level,
      timestamp: now,
    };
    const aiText = crisis.level === "high"
      ? `${ai.reply}\n\n${crisis.suggestion}`
      : ai.reply;

    const assistantMsg: IChatMessage = {
      sender: "assistant",
      content: encrypt(aiText),
      emotion: ai.emotion,
      crisisLevel: crisis.level,
      timestamp: new Date(now.getTime() + 1),
    };

    chat.messages.push(userMsg, assistantMsg);
    chat.lastMessageAt = assistantMsg.timestamp;
    await chat.save();

    res.json({
      messages: [decryptMessage(userMsg), decryptMessage(assistantMsg)],
      crisis,
      followUpQuestion: ai.followUpQuestion,
      disclaimer: ai.disclaimer,
    });
  } catch (err) {
    next(err);
  }
}

export async function getHistory(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) throw new HttpError(401, "Not authenticated");
    const limit = Math.min(parseInt((req.query.limit as string) || "50", 10), 200);
    const before = req.query.before as string | undefined;

    const chat = await Chat.findOne({ userId: req.userId });
    if (!chat) {
      res.json({ messages: [], hasMore: false });
      return;
    }

    let msgs = chat.messages;
    if (before) {
      const beforeDate = new Date(before);
      msgs = msgs.filter((m) => m.timestamp < beforeDate);
    }
    const slice = msgs.slice(-limit);

    res.json({
      messages: slice.map(decryptMessage),
      hasMore: msgs.length > slice.length,
    });
  } catch (err) {
    next(err);
  }
}

export async function clearHistory(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) throw new HttpError(401, "Not authenticated");
    await Chat.updateOne(
      { userId: new Types.ObjectId(req.userId) },
      { $set: { messages: [], lastMessageAt: new Date() } },
    );
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
