import { Request, Response, NextFunction } from "express";
import { verifyAccess } from "../services/token.service";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId?: string;
      anonymous?: boolean;
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    res.status(401).json({ error: "Missing or malformed Authorization header" });
    return;
  }
  try {
    const token = header.slice(7).trim();
    const claims = verifyAccess(token);
    req.userId = claims.sub;
    req.anonymous = !!claims.anonymous;
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}
