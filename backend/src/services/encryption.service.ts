import crypto from "crypto";
import { env } from "../config/env";

const ALGO = "aes-256-gcm";
const IV_LENGTH = 12; // 96-bit IV is the GCM standard

/**
 * Derive a 32-byte AES-256 key from the configured secret.
 *
 * Accepts two formats:
 *   1. Exactly 64 hex chars  → used as raw bytes (preserves keys generated
 *      by the local `crypto.randomBytes(32).toString("hex")` workflow).
 *   2. Any other string ≥ 16 chars → SHA-256 hashed to 32 bytes.
 *
 * The dual mode means the same env var works with hosted-platform secret
 * generators (which usually emit alphanumerics, not pure hex) without losing
 * compatibility with existing data encrypted under the hex-format key.
 */
function deriveKey(input: string): Buffer {
  if (/^[0-9a-fA-F]{64}$/.test(input)) {
    return Buffer.from(input, "hex");
  }
  return crypto.createHash("sha256").update(input, "utf8").digest();
}

const KEY = deriveKey(env.ENCRYPTION_KEY);

/**
 * Encrypts a UTF-8 string and returns a single self-describing token:
 *   <iv-hex>:<authTag-hex>:<ciphertext-hex>
 * This format is opaque to callers and reversible only by `decrypt`.
 */
export function encrypt(plaintext: string): string {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGO, KEY, iv);
  const enc = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${tag.toString("hex")}:${enc.toString("hex")}`;
}

export function decrypt(token: string): string {
  const [ivHex, tagHex, dataHex] = token.split(":");
  if (!ivHex || !tagHex || !dataHex) {
    throw new Error("Invalid ciphertext token");
  }
  const decipher = crypto.createDecipheriv(ALGO, KEY, Buffer.from(ivHex, "hex"));
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));
  const dec = Buffer.concat([decipher.update(Buffer.from(dataHex, "hex")), decipher.final()]);
  return dec.toString("utf8");
}

export function safeDecrypt(token: string): string {
  try {
    return decrypt(token);
  } catch {
    return "";
  }
}
