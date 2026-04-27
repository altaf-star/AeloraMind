import { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import { z } from "zod";
import { User, hashPassword } from "../models/User";
import { signAccessToken, signRefreshToken, verifyRefresh } from "../services/token.service";
import { HttpError } from "../middleware/error.middleware";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  displayName: z.string().min(1).max(64).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const anonSchema = z.object({
  deviceToken: z.string().min(8).max(256),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

function issueTokens(userId: string, anonymous: boolean, tokenVersion: number) {
  return {
    accessToken: signAccessToken(userId, anonymous),
    refreshToken: signRefreshToken(userId, tokenVersion),
  };
}

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const body = registerSchema.parse(req.body);
    const existing = await User.findOne({ email: body.email });
    if (existing) throw new HttpError(409, "An account with that email already exists");
    const passwordHash = await hashPassword(body.password);
    const user = await User.create({
      email: body.email,
      passwordHash,
      displayName: body.displayName,
      anonymous: false,
    });
    const tokens = issueTokens(user._id.toString(), false, user.tokenVersion);
    res.status(201).json({
      user: { id: user._id, email: user.email, anonymous: false, displayName: user.displayName },
      ...tokens,
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const body = loginSchema.parse(req.body);
    const user = await User.findOne({ email: body.email });
    if (!user || !(await user.comparePassword(body.password))) {
      throw new HttpError(401, "Invalid email or password");
    }
    const tokens = issueTokens(user._id.toString(), false, user.tokenVersion);
    res.json({
      user: { id: user._id, email: user.email, anonymous: false, displayName: user.displayName },
      ...tokens,
    });
  } catch (err) {
    next(err);
  }
}

export async function anonymous(req: Request, res: Response, next: NextFunction) {
  try {
    const { deviceToken } = anonSchema.parse(req.body);
    // Hash the device token before storage so we never persist the raw client value.
    const hashed = crypto.createHash("sha256").update(deviceToken).digest("hex");
    let user = await User.findOne({ deviceToken: hashed, anonymous: true });
    if (!user) {
      user = await User.create({ anonymous: true, deviceToken: hashed });
    }
    const tokens = issueTokens(user._id.toString(), true, user.tokenVersion);
    res.json({
      user: { id: user._id, anonymous: true },
      ...tokens,
    });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction) {
  try {
    const { refreshToken } = refreshSchema.parse(req.body);
    const claims = verifyRefresh(refreshToken);
    const user = await User.findById(claims.sub);
    if (!user || user.tokenVersion !== claims.tokenVersion) {
      throw new HttpError(401, "Refresh token no longer valid");
    }
    const tokens = issueTokens(user._id.toString(), user.anonymous, user.tokenVersion);
    res.json(tokens);
  } catch (err) {
    if ((err as Error).name === "JsonWebTokenError" || (err as Error).name === "TokenExpiredError") {
      next(new HttpError(401, "Invalid or expired refresh token"));
      return;
    }
    next(err);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) throw new HttpError(401, "Not authenticated");
    await User.updateOne({ _id: req.userId }, { $inc: { tokenVersion: 1 } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
