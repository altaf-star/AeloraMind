import { Server as SocketServer, Socket } from "socket.io";
import { Server as HTTPServer } from "http";
import { verifyAccess } from "../services/token.service";
import { Chat, IChatMessage } from "../models/Chat";
import { aiService, ChatTurn } from "../services/ai.service";
import { assessCrisis } from "../services/crisis.service";
import { encrypt, safeDecrypt } from "../services/encryption.service";
import { env } from "../config/env";
import { logger } from "../utils/logger";

interface AuthedSocket extends Socket {
  userId: string;
}

const HISTORY_TURNS = 12;

export function initSocketServer(httpServer: HTTPServer): SocketServer {
  const io = new SocketServer(httpServer, {
    path: "/ws/chat",
    cors: { origin: env.CORS_ORIGIN, methods: ["GET", "POST"] },
  });

  io.use((socket, next) => {
    const token =
      (socket.handshake.auth?.token as string | undefined) ||
      (socket.handshake.query?.token as string | undefined);
    if (!token) return next(new Error("Missing auth token"));
    try {
      const claims = verifyAccess(token);
      (socket as AuthedSocket).userId = claims.sub;
      next();
    } catch {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    const s = socket as AuthedSocket;
    logger.debug(`socket connected: user=${s.userId} sid=${s.id}`);
    s.join(`user:${s.userId}`);

    s.on("chat:typing", (payload: { typing: boolean }) => {
      s.to(`user:${s.userId}`).emit("chat:typing", payload);
    });

    s.on("chat:send", async (payload: { message: string }, ack?: (resp: unknown) => void) => {
      try {
        const message = (payload?.message || "").toString().slice(0, 4000);
        if (!message.trim()) {
          ack?.({ ok: false, error: "Empty message" });
          return;
        }

        let chat = await Chat.findOne({ userId: s.userId });
        if (!chat) chat = await Chat.create({ userId: s.userId, messages: [] });

        const history: ChatTurn[] = chat.messages
          .slice(-HISTORY_TURNS)
          .map((m) => ({
            role: m.sender === "assistant" ? "assistant" : "user",
            content: safeDecrypt(m.content),
          }));

        s.emit("chat:typing", { typing: true });
        const [crisis, ai] = await Promise.all([
          assessCrisis(message),
          aiService.chat(message, history),
        ]);
        s.emit("chat:typing", { typing: false });

        const now = new Date();
        const userMsg: IChatMessage = {
          sender: "user",
          content: encrypt(message),
          crisisLevel: crisis.level,
          timestamp: now,
        };
        const assistantText = crisis.level === "high" ? `${ai.reply}\n\n${crisis.suggestion}` : ai.reply;
        const assistantMsg: IChatMessage = {
          sender: "assistant",
          content: encrypt(assistantText),
          emotion: ai.emotion,
          crisisLevel: crisis.level,
          timestamp: new Date(now.getTime() + 1),
        };

        chat.messages.push(userMsg, assistantMsg);
        chat.lastMessageAt = assistantMsg.timestamp;
        await chat.save();

        const decrypted = [
          { sender: "user", content: message, crisisLevel: crisis.level, timestamp: userMsg.timestamp },
          {
            sender: "assistant",
            content: assistantText,
            emotion: ai.emotion,
            crisisLevel: crisis.level,
            timestamp: assistantMsg.timestamp,
          },
        ];

        io.to(`user:${s.userId}`).emit("chat:message", {
          messages: decrypted,
          crisis,
          followUpQuestion: ai.followUpQuestion,
          disclaimer: ai.disclaimer,
        });
        ack?.({ ok: true });
      } catch (err) {
        logger.error(`chat:send failed: ${(err as Error).message}`);
        s.emit("chat:typing", { typing: false });
        ack?.({ ok: false, error: "Failed to process message" });
      }
    });

    s.on("disconnect", () => {
      logger.debug(`socket disconnected: user=${s.userId} sid=${s.id}`);
    });
  });

  return io;
}
