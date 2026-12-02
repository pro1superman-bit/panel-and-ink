import crypto from "crypto";
import { getServerConfig } from "./env";

/**
 * Server-issued, HMAC-signed, single-use human verification challenges.
 * The expected answer is NEVER exposed to client JavaScript.
 */

const CHALLENGE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const usedNonces = new Map<string, number>();
const MAX_USED_NONCES = 4000;

// Ephemeral fallback secret per server instance if SESSION_SECRET is unset
const EPHEMERAL_FALLBACK = crypto.randomBytes(32).toString("hex");

function getSigningSecret(): string {
  const cfg = getServerConfig();
  return cfg.sessionSecret || cfg.supabaseAnonKey || EPHEMERAL_FALLBACK;
}

function pruneExpiredNonces(now: number) {
  if (usedNonces.size < MAX_USED_NONCES) return;
  for (const [nonce, exp] of usedNonces.entries()) {
    if (now >= exp) usedNonces.delete(nonce);
  }
}

export interface IssuedChallenge {
  question: string;
  hint: string;
  token: string;
  expiresAt: number;
}

interface ChallengePayload {
  nonce: string;
  answerHash: string;
  exp: number;
}

const COMIC_WORDS = ["INK", "PANEL", "PAGE", "DRAFT", "BRUSH", "COMIC", "STORY", "FRAME", "SKETCH"];

function hashAnswer(normalizedAnswer: string, nonce: string): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(`${nonce}:${normalizedAnswer}`)
    .digest("base64url");
}

function signPayload(payload: ChallengePayload): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function issueAuthChallenge(): IssuedChallenge {
  const kind = crypto.randomInt(0, 4);
  let question = "";
  let hint = "Enter the number";
  let answer = "";

  if (kind === 0) {
    // Addition with two-digit variety
    const a = crypto.randomInt(6, 29);
    const b = crypto.randomInt(4, 19);
    question = `What is ${a} + ${b}?`;
    answer = String(a + b);
  } else if (kind === 1) {
    // Subtraction (always positive)
    const b = crypto.randomInt(3, 15);
    const a = b + crypto.randomInt(5, 22);
    question = `What is ${a} - ${b}?`;
    answer = String(a - b);
  } else if (kind === 2) {
    // Small multiplication
    const a = crypto.randomInt(2, 9);
    const b = crypto.randomInt(3, 9);
    question = `What is ${a} × ${b}?`;
    answer = String(a * b);
  } else {
    // Letter count of a comic studio word
    const word = COMIC_WORDS[crypto.randomInt(0, COMIC_WORDS.length)];
    question = `How many letters are in "${word}"?`;
    hint = "Count the letters";
    answer = String(word.length);
  }

  const nonce = crypto.randomBytes(12).toString("base64url");
  const expiresAt = Date.now() + CHALLENGE_TTL_MS;
  const payload: ChallengePayload = {
    nonce,
    answerHash: hashAnswer(answer, nonce),
    exp: expiresAt,
  };

  return {
    question,
    hint,
    token: signPayload(payload),
    expiresAt,
  };
}

export function verifyAuthChallenge(
  token: unknown,
  rawAnswer: unknown
): { ok: boolean; reason?: string } {
  if (typeof token !== "string" || !token.includes(".")) {
    return { ok: false, reason: "Security check expired. Refresh the check and try again." };
  }
  if (typeof rawAnswer !== "string" || rawAnswer.trim().length === 0) {
    return { ok: false, reason: "Complete the quick security check below." };
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return { ok: false, reason: "Invalid security check token. Refresh and try again." };
  }

  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { ok: false, reason: "Security check could not be verified. Refresh and try again." };
  }

  let payload: ChallengePayload;
  try {
    payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as ChallengePayload;
  } catch {
    return { ok: false, reason: "Security check was malformed. Refresh and try again." };
  }

  const now = Date.now();
  pruneExpiredNonces(now);

  if (!payload.nonce || !payload.answerHash || typeof payload.exp !== "number") {
    return { ok: false, reason: "Security check was invalid. Refresh and try again." };
  }
  if (now >= payload.exp) {
    return { ok: false, reason: "That security check expired. We loaded a fresh one—try again." };
  }
  if (usedNonces.has(payload.nonce)) {
    return { ok: false, reason: "That security check was already used. Answer the fresh one below." };
  }

  const normalized = rawAnswer.trim().replace(/\s+/g, "");
  const providedHash = hashAnswer(normalized, payload.nonce);
  const aBuf = Buffer.from(providedHash);
  const bBuf = Buffer.from(payload.answerHash);

  // Mark nonce as consumed on attempt so automated guessing cannot replay the same token
  usedNonces.set(payload.nonce, payload.exp);

  if (aBuf.length !== bBuf.length || !crypto.timingSafeEqual(aBuf, bBuf)) {
    return { ok: false, reason: "That answer didn't match. Try the new security check below." };
  }

  return { ok: true };
}
