import crypto from "crypto";

/**
 * Cryptographic & input-security utilities for Panel & Ink.
 * Uses Node's built-in crypto module (scrypt + HMAC-SHA256 + timingSafeEqual).
 */

const SCRYPT_KEYLEN = 64;

export async function hashPassword(plainPassword: string): Promise<string> {
  if (typeof plainPassword !== "string" || plainPassword.length < 10) {
    throw new Error("Password must be at least 10 characters.");
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(plainPassword, salt, SCRYPT_KEYLEN, { N: 16384, r: 8, p: 1 }, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

export async function verifyPassword(plainPassword: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, hexKey] = parts;
  const expected = Buffer.from(hexKey, "hex");
  const actual = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(plainPassword, salt, expected.length, { N: 16384, r: 8, p: 1 }, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

export interface SessionPayload {
  userId: string;
  role: "user" | "admin";
  exp: number;
}

export function signSessionToken(payload: SessionPayload, secret: string): string {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(data).digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string, secret: string): SessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", secret).update(data).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as SessionPayload;
    if (!parsed || typeof parsed.userId !== "string" || typeof parsed.exp !== "number") {
      return null;
    }
    if (Date.now() >= parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Enforces strict per-user data ownership (prevents IDOR / cross-user access).
 */
export function assertOwner(
  session: SessionPayload | null,
  recordOwnerId: string
): boolean {
  if (!session || !recordOwnerId) return false;
  return session.userId === recordOwnerId;
}

/**
 * Strips HTML tags, control chars, and dangerous URI schemes to sanitize form inputs.
 */
export function sanitizeText(input: unknown, maxLength = 500): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/(?:javascript|vbscript|data\s*:\s*text\/html)\s*:/gi, "")
    .trim()
    .slice(0, maxLength);
}

/**
 * Validates external URLs so only safe http(s) links are accepted.
 */
export function sanitizeHttpUrl(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const trimmed = input.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}
