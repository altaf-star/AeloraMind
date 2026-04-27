import jwt, { SignOptions, JwtPayload } from "jsonwebtoken";
import { env } from "../config/env";

export interface AccessClaims extends JwtPayload {
  sub: string;        // user id
  anonymous: boolean;
}

export interface RefreshClaims extends JwtPayload {
  sub: string;
  tokenVersion: number;
}

export function signAccessToken(userId: string, anonymous: boolean): string {
  const opts: SignOptions = { expiresIn: env.JWT_ACCESS_TTL as SignOptions["expiresIn"] };
  return jwt.sign({ sub: userId, anonymous }, env.JWT_SECRET, opts);
}

export function signRefreshToken(userId: string, tokenVersion: number): string {
  const opts: SignOptions = { expiresIn: env.JWT_REFRESH_TTL as SignOptions["expiresIn"] };
  return jwt.sign({ sub: userId, tokenVersion }, env.JWT_REFRESH_SECRET, opts);
}

export function verifyAccess(token: string): AccessClaims {
  return jwt.verify(token, env.JWT_SECRET) as AccessClaims;
}

export function verifyRefresh(token: string): RefreshClaims {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshClaims;
}
