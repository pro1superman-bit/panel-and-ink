/**
 * Reliability, idempotency, redacted operational logging, and plain-language
 * error catalogs for Panel & Ink.
 *
 * Security rule: Never log passwords, verification codes, session tokens,
 * card numbers, emails, or comic artwork data URLs.
 */

export type MessageSeverity = "info" | "attention" | "success";

export interface GuidedStateMessage {
  id: string;
  label: string;
  severity: MessageSeverity;
  temporary: boolean;
  fieldTarget?: "email" | "password" | "code" | "form";
  message: string;
  nextStep: string;
  recoveryAction: string;
}

// --- 1. Complete Sign-In & Authentication Error Catalog (Non-Enumerating) ---

export const AUTH_ERROR_STATES: GuidedStateMessage[] = [
  {
    id: "invalid-credentials",
    label: "Invalid / mistyped credentials",
    severity: "attention",
    temporary: false,
    fieldTarget: "password",
    message: "Those sign-in details don't match our records.",
    nextStep: "Double-check your email and password, or request a password reset link.",
    recoveryAction: "Request password reset",
  },
  {
    id: "expired-link",
    label: "Expired sign-in link or code",
    severity: "attention",
    temporary: false,
    fieldTarget: "code",
    message: "That link has expired. Request a new one.",
    nextStep: "We can send a fresh sign-in link to your email address.",
    recoveryAction: "Send a new link",
  },
  {
    id: "delayed-verification",
    label: "Delayed or missing verification email",
    severity: "info",
    temporary: true,
    fieldTarget: "email",
    message: "Verification emails can take a couple of minutes to arrive.",
    nextStep: "Check your spam folder, confirm your email spelling, or resend once the short cooldown ends.",
    recoveryAction: "Resend verification email",
  },
  {
    id: "reset-expired",
    label: "Password reset link expired or used",
    severity: "attention",
    temporary: false,
    fieldTarget: "form",
    message: "This password reset link has expired or was already used.",
    nextStep: "Request a fresh reset link below. Older links stop working automatically for safety.",
    recoveryAction: "Request fresh reset link",
  },
  {
    id: "account-locked",
    label: "Account temporarily locked (too many attempts)",
    severity: "attention",
    temporary: true,
    fieldTarget: "form",
    message: "Too many sign-in attempts in a short time. Sign-in is paused for 15 minutes.",
    nextStep: "Wait for the cooldown to finish, or reset your password to unlock access safely.",
    recoveryAction: "Reset password to recover",
  },
  {
    id: "provider-interrupted",
    label: "Sign-in popup blocked or interrupted",
    severity: "info",
    temporary: true,
    fieldTarget: "form",
    message: "Sign-in didn't finish because the window was closed or blocked by your browser.",
    nextStep: "Allow pop-ups for this site or try signing in again. Your local comic drafts are untouched.",
    recoveryAction: "Try sign-in again",
  },
  {
    id: "session-expired",
    label: "Session expired / signed out in another tab",
    severity: "info",
    temporary: true,
    fieldTarget: "form",
    message: "Your session has ended—either it timed out or you signed out in another tab.",
    nextStep: "Sign in again to resume synced features. Any edits saved locally on this device remain safe.",
    recoveryAction: "Sign in again",
  },
  {
    id: "account-exists-mismatch",
    label: "Duplicate sign-up or mismatched method",
    severity: "info",
    temporary: false,
    fieldTarget: "email",
    message: "If an account already exists for that email, check your inbox for a sign-in or recovery link.",
    nextStep: "Use the same sign-in method you originally chose, or reset your password.",
    recoveryAction: "Check email / reset password",
  },
  {
    id: "network-interrupted",
    label: "Network connection lost during sign-in",
    severity: "attention",
    temporary: true,
    fieldTarget: "form",
    message: "We couldn't reach the sign-in service because your connection was interrupted.",
    nextStep: "Check your internet connection and retry. You can keep editing and exporting locally offline.",
    recoveryAction: "Retry sign-in",
  },
  {
    id: "permission-denied",
    label: "Permission denied for protected project",
    severity: "attention",
    temporary: false,
    fieldTarget: "form",
    message: "You don't have permission to open this shared project or link.",
    nextStep: "Confirm you're signed into the invited account, or ask the project owner to share a fresh review pack.",
    recoveryAction: "Switch account or request access",
  },
  {
    id: "suspicious-verification",
    label: "Additional security check required",
    severity: "info",
    temporary: true,
    fieldTarget: "code",
    message: "We noticed unusual sign-in activity and need one quick check to protect your studio.",
    nextStep: "Complete the accessible verification step below—no phone number or ID is required.",
    recoveryAction: "Complete quick check",
  },
  {
    id: "service-outage",
    label: "Sign-in service temporarily unavailable",
    severity: "info",
    temporary: true,
    fieldTarget: "form",
    message: "Account sign-in is temporarily unavailable right now.",
    nextStep: "Try again in a few minutes. All local drawing, slicing, and backup tools keep working without signing in.",
    recoveryAction: "Continue in local workspace",
  },
];

// --- 2. Complete Payment & Billing Failure Catalog ---

export const PAYMENT_ERROR_STATES: GuidedStateMessage[] = [
  {
    id: "card-declined",
    label: "Card declined / expired / insufficient funds",
    severity: "attention",
    temporary: false,
    message: "Your payment provider couldn't complete this charge (card declined, expired, or insufficient funds).",
    nextStep: "Check your card details or choose another method with the payment provider. Your comic projects are safe and untouched.",
    recoveryAction: "Try another payment method",
  },
  {
    id: "bank-auth-required",
    label: "Bank verification (3-D Secure) required",
    severity: "info",
    temporary: true,
    message: "Your bank requires an extra verification step before approving this subscription.",
    nextStep: "Complete your bank's prompt in the checkout window, then return here so we can confirm your status.",
    recoveryAction: "Resume bank verification",
  },
  {
    id: "provider-unavailable",
    label: "Provider outage / checkout closed / timed out",
    severity: "info",
    temporary: true,
    message: "Checkout closed or timed out before the payment provider confirmed your order.",
    nextStep: "Wait a moment and retry safely. No subscription is activated until the provider confirms payment.",
    recoveryAction: "Retry checkout safely",
  },
  {
    id: "delayed-confirmation",
    label: "Payment succeeded, confirmation still syncing",
    severity: "info",
    temporary: true,
    message: "We're waiting for final confirmation from the payment provider.",
    nextStep: "Don't pay again—refresh your billing status in a minute. We verify directly with the provider before activating paid tools.",
    recoveryAction: "Refresh billing status",
  },
  {
    id: "duplicate-attempt",
    label: "Duplicate checkout click blocked",
    severity: "info",
    temporary: true,
    message: "A checkout request for this plan is already in progress.",
    nextStep: "We blocked the duplicate attempt using an idempotency key so you won't be charged twice.",
    recoveryAction: "Wait for active checkout",
  },
  {
    id: "renewal-failed",
    label: "Subscription renewal failed",
    severity: "attention",
    temporary: true,
    message: "Your latest subscription renewal didn't go through.",
    nextStep: "Update your payment method within the grace period to keep paid features. Your projects are never deleted and remain exportable.",
    recoveryAction: "Update payment method",
  },
  {
    id: "processing-change",
    label: "Cancellation, refund, or plan change processing",
    severity: "info",
    temporary: true,
    message: "Your plan change, cancellation, or refund is still being processed by the payment provider.",
    nextStep: "We'll update your billing history as soon as the provider confirms it. No further action is needed right now.",
    recoveryAction: "Check billing history",
  },
  {
    id: "price-changed",
    label: "Plan or price changed while checkout was open",
    severity: "attention",
    temporary: false,
    message: "The plan price or currency updated while your checkout session was open.",
    nextStep: "Review the updated total and renewal terms before confirming—we never charge an unreviewed amount.",
    recoveryAction: "Review updated total",
  },
  {
    id: "wrong-account-permission",
    label: "Wrong account or missing billing permission",
    severity: "attention",
    temporary: false,
    message: "This account doesn't have permission to manage billing for the selected workspace.",
    nextStep: "Switch to the workspace owner account or ask your team admin to update the subscription.",
    recoveryAction: "Switch billing account",
  },
  {
    id: "tax-address-validation",
    label: "Tax, currency, or billing-address check failed",
    severity: "attention",
    temporary: false,
    message: "Your billing country, postal code, or tax details couldn't be validated for this currency.",
    nextStep: "Verify your billing address inside the payment provider's form so accurate tax is calculated before charging.",
    recoveryAction: "Fix billing address",
  },
  {
    id: "dispute-chargeback",
    label: "Payment dispute, refund, or chargeback active",
    severity: "attention",
    temporary: false,
    message: "Paid cloud features are paused while a refund or payment dispute is being resolved.",
    nextStep: "Your existing comic projects remain readable and downloadable at all times. Contact support once resolved.",
    recoveryAction: "Export local backup",
  },
];

// --- 3. High-Traffic & Service Resilience Playbook ---

export interface TrafficScenario {
  id: string;
  title: string;
  userMessage: string;
  mitigation: string;
  offlineSafe: string;
}

export const TRAFFIC_SCENARIOS: TrafficScenario[] = [
  {
    id: "traffic-spike",
    title: "Traffic spikes / too many simultaneous requests",
    userMessage: "Panel & Ink is busy right now. Your draft is saved locally—try again in a moment.",
    mitigation: "Per-route rate limits with Retry-After headers and client-side queued retries.",
    offlineSafe: "All studio drawing, slicing, and PDF exports run locally in your browser.",
  },
  {
    id: "slow-timeout",
    title: "Slow pages or timed-out requests",
    userMessage: "That request took longer than expected. You can safely retry without creating duplicates.",
    mitigation: "Sensible request timeouts, progress indicators, and in-flight idempotency locks.",
    offlineSafe: "Zero impact on local canvas rendering or local IndexedDB saves.",
  },
  {
    id: "server-db-down",
    title: "Server or database unavailable",
    userMessage: "Cloud services are temporarily unavailable. Your edits stay safely saved in your browser.",
    mitigation: "Graceful 503/501 fallback, automatic localStorage/IndexedDB preservation, and JSON backup export.",
    offlineSafe: "Full comic editing, phone preview, slicing, conversion, and backups work offline.",
  },
  {
    id: "db-overloaded",
    title: "Database overloaded or connections exhausted",
    userMessage: "Sync is paused briefly while servers catch up. We'll retry safely with backoff.",
    mitigation: "Bounded retries (max 3) with exponential backoff + jitter—never infinite loops or duplicate rows.",
    offlineSafe: "Local browser autosave continues immediately without waiting on remote DB.",
  },
  {
    id: "upload-issues",
    title: "Uploads too large, interrupted, or simultaneous",
    userMessage: "Check the 12 MB studio limit (20 MB in converter). Interrupted files can be retried safely.",
    mitigation: "Upfront MIME, size, and binary magic-byte checks with per-file progress and sequential processing.",
    offlineSafe: "Originals stay untouched on disk; valid files are saved individually.",
  },
  {
    id: "background-jobs",
    title: "Background export or processing jobs delayed/failed",
    userMessage: "Status tracks Queued → Processing → Complete or Failed—never claiming done early.",
    mitigation: "Explicit state transitions per destination export with safe retry for failed items only.",
    offlineSafe: "Browser-local export jobs show live step-by-step progress.",
  },
  {
    id: "stale-cache",
    title: "Cache or stale data across tabs",
    userMessage: "A newer version of this workspace was saved in another tab. Choose whether to refresh or keep your edits.",
    mitigation: "Cross-tab storage event listener surfaces conflicts explicitly instead of silently overwriting.",
    offlineSafe: "Version History snapshots let you compare and restore any earlier state.",
  },
  {
    id: "rate-limit-abuse",
    title: "Rate limit or abuse protection triggered",
    userMessage: "Too many requests in a short window. Please wait a moment and try again.",
    mitigation: "Calm cooldown messaging that never leaks internal thresholds, rules, or secrets.",
    offlineSafe: "Local workspace tools are never locked by API rate limits.",
  },
  {
    id: "dependency-failure",
    title: "External dependency or deployment hiccup",
    userMessage: "One optional service is unavailable, but the rest of your studio is ready to use.",
    mitigation: "React ModuleBoundary isolates crashes per panel so unrelated tabs stay usable.",
    offlineSafe: "Fallback system fonts work even if Google Fonts is unreachable.",
  },
  {
    id: "conflicting-edits",
    title: "Data loss or conflicting edits",
    userMessage: "Your work autosaves continuously with save timestamps, Undo, Version Snapshots, and .json backups.",
    mitigation: "Autosave + Undo stack + named Snapshots + explicit cross-tab conflict prompt.",
    offlineSafe: "Full portable .json backup restores projects, scripts, styles, and settings anytime.",
  },
];

// --- 4. Idempotency Lock & Bounded Retry Utility ---

const activeOperations = new Set<string>();

export function createIdempotencyKey(scope: string): string {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${scope}_${rand}`;
}

export async function runIdempotentOperation<T>(
  key: string,
  task: () => Promise<T>
): Promise<{ duplicate: boolean; result?: T }> {
  if (activeOperations.has(key)) {
    logOperationalEvent("warn", "idempotency", "Prevented duplicate in-flight submission.");
    return { duplicate: true };
  }
  activeOperations.add(key);
  try {
    const result = await task();
    return { duplicate: false, result };
  } finally {
    activeOperations.delete(key);
  }
}

export async function withBoundedRetry<T>(
  fn: (signal: AbortSignal) => Promise<T>,
  options?: { maxAttempts?: number; timeoutMs?: number; baseDelayMs?: number }
): Promise<T> {
  const maxAttempts = Math.min(4, Math.max(1, options?.maxAttempts ?? 3));
  const timeoutMs = options?.timeoutMs ?? 8000;
  const baseDelayMs = options?.baseDelayMs ?? 450;

  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const value = await fn(controller.signal);
      clearTimeout(timer);
      return value;
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      if (attempt < maxAttempts) {
        const jitter = Math.round(Math.random() * 150);
        const delay = baseDelayMs * Math.pow(2, attempt - 1) + jitter;
        await new Promise((r) => setTimeout(r, delay));
      }
    }
  }
  throw lastError;
}

// --- 5. Redacted Operational Event Log (Zero Secrets / Zero Artwork) ---

export interface OperationalLogEntry {
  id: string;
  timestamp: string;
  level: "info" | "warn" | "error";
  scope: string;
  message: string;
}

const MAX_LOG_ENTRIES = 40;
let operationalLogs: OperationalLogEntry[] = [
  {
    id: "init-1",
    timestamp: new Date().toISOString(),
    level: "info",
    scope: "workspace",
    message: "Local-first studio initialized. Secrets and artwork are redacted from operational logs.",
  },
];

export function redactSensitiveText(raw: string): string {
  return raw
    .replace(/data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, "[REDACTED_ARTWORK]")
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[REDACTED_EMAIL]")
    .replace(/\b(?:\d[ -]*?){13,19}\b/g, "[REDACTED_CARD]")
    .replace(/(?:password|token|secret|code|apikey|api_key)\s*[:=]\s*\S+/gi, "[REDACTED_SECRET]")
    .slice(0, 220);
}

export function logOperationalEvent(
  level: "info" | "warn" | "error",
  scope: string,
  message: string
): OperationalLogEntry {
  const entry: OperationalLogEntry = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    timestamp: new Date().toISOString(),
    level,
    scope: scope.slice(0, 32),
    message: redactSensitiveText(message),
  };
  operationalLogs = [entry, ...operationalLogs].slice(0, MAX_LOG_ENTRIES);
  return entry;
}

export function getOperationalLogs(): OperationalLogEntry[] {
  return operationalLogs;
}
