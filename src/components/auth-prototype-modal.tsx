"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowsClockwise,
  CheckCircle,
  CloudArrowUp,
  Info,
  LockSimple,
  ShieldCheck,
  SignOut,
  UserCircle,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import { AccountAvatar, getAccountHandle } from "./account-avatar";
import {
  AUTH_ERROR_STATES,
  logOperationalEvent,
  runIdempotentOperation,
  type GuidedStateMessage,
} from "@/lib/reliability";
import type { ComicProject } from "@/lib/workspace-store";

export interface SessionUser {
  id: string;
  email: string;
}

interface AuthPrototypeModalProps {
  open: boolean;
  onClose: () => void;
  activeProject?: ComicProject;
  externalNotice?: GuidedStateMessage | null;
  onSessionChange?: (user: SessionUser | null) => void;
}

type AuthMode = "signin" | "signup" | "reset";

interface ServerChallenge {
  question: string;
  hint: string;
  token: string;
}

function getPasswordStrength(pw: string): { score: number; label: string } {
  if (!pw) return { score: 0, label: "" };
  let score = 0;
  if (pw.length >= 10) score += 1;
  if (pw.length >= 14) score += 1;
  if (/[A-Za-z]/.test(pw) && /[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  if (score <= 1) return { score: 1, label: "Weak — add length & numbers/symbols" };
  if (score === 2) return { score: 2, label: "Fair — add a symbol or extra characters" };
  if (score === 3) return { score: 3, label: "Strong" };
  return { score: 4, label: "Very strong" };
}

async function fetchWithSingleRetry(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, { ...init, cache: "no-store", credentials: "same-origin" });
  } catch {
    // Retry once for transient Safari keep-alive/HTTP2 drops
    await new Promise((r) => setTimeout(r, 250));
    return fetch(url, { ...init, cache: "no-store", credentials: "same-origin" });
  }
}

export function AuthPrototypeModal({
  open,
  onClose,
  activeProject,
  externalNotice,
  onSessionChange,
}: AuthPrototypeModalProps) {
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [configured, setConfigured] = useState<boolean>(false);
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(false);

  // One-shot celebration state (plays once per fresh sign-in / sign-up)
  const [celebrateKey, setCelebrateKey] = useState<number>(0);
  const [celebrateLabel, setCelebrateLabel] = useState<string>("SIGNED IN");

  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formState, setFormState] = useState<GuidedStateMessage | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Server-issued dynamic challenge
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [challenge, setChallenge] = useState<ServerChallenge | null>(null);
  const [loadingChallenge, setLoadingChallenge] = useState(false);
  const [challengeAnswer, setChallengeAnswer] = useState("");
  const [challengeError, setChallengeError] = useState<string | null>(null);

  const needsChallenge = mode === "signup" || failedAttempts >= 2;

  const loadFreshChallenge = useCallback(async () => {
    setLoadingChallenge(true);
    setChallengeAnswer("");
    setChallengeError(null);
    try {
      const res = await fetch("/api/auth/challenge", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as ServerChallenge;
        if (data.question && data.token) {
          setChallenge(data);
        }
      }
    } catch {
      // Will retry when user clicks refresh
    } finally {
      setLoadingChallenge(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setCheckingSession(true);
    void fetch("/api/auth/session", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: { configured?: boolean; user?: SessionUser | null }) => {
        if (cancelled) return;
        setConfigured(Boolean(data.configured));
        const nextUser = data.user || null;
        setSessionUser(nextUser);
        onSessionChange?.(nextUser);
      })
      .catch(() => {
        if (!cancelled) setConfigured(false);
      })
      .finally(() => {
        if (!cancelled) setCheckingSession(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, onSessionChange]);

  useEffect(() => {
    if (open && !sessionUser && needsChallenge && !challenge && !loadingChallenge) {
      void loadFreshChallenge();
    }
  }, [open, sessionUser, needsChallenge, challenge, loadingChallenge, loadFreshChallenge]);

  useEffect(() => {
    if (externalNotice) setFormState(externalNotice);
  }, [externalNotice]);

  if (!open) return null;

  const strength = mode === "signup" ? getPasswordStrength(password) : null;

  const validateFields = (): boolean => {
    let ok = true;
    setEmailError(null);
    setPasswordError(null);
    setChallengeError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setEmailError("Enter a valid email address (for example, artist@studio.com).");
      ok = false;
    }

    if (mode === "signup") {
      if (!password || password.length < 10) {
        setPasswordError("Use at least 10 characters for your password.");
        ok = false;
      } else if (!/[A-Za-z]/.test(password) || !/[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(password)) {
        setPasswordError("Include at least one letter and one number or symbol.");
        ok = false;
      }
    } else if (mode === "signin" && (!password || password.length < 10)) {
      setPasswordError("Use at least 10 characters for your password.");
      ok = false;
    }

    if (needsChallenge) {
      if (!challenge) {
        setChallengeError("Security check is still loading. Click Refresh and try again.");
        ok = false;
      } else if (!challengeAnswer.trim()) {
        setChallengeError("Enter your answer to the security check.");
        ok = false;
      }
    }

    return ok;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateFields()) {
      setFormState(null);
      return;
    }

    const op = await runIdempotentOperation(`auth-${mode}`, async () => {
      setSubmitting(true);
      try {
        const res = await fetchWithSingleRetry("/api/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode,
            email: email.trim(),
            password: mode === "reset" ? undefined : password,
            website: honeypot,
            challengeToken: needsChallenge ? challenge?.token : undefined,
            challengeAnswer: needsChallenge ? challengeAnswer.trim() : undefined,
          }),
        });

        const payload = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: string;
          code?: string;
          message?: string;
          user?: SessionUser | null;
        };

        if (res.status === 429) {
          logOperationalEvent("warn", "auth", "Rate limit triggered on /api/auth.");
          setFormState(AUTH_ERROR_STATES.find((s) => s.id === "account-locked") || null);
          return;
        }

        if (res.status === 501) {
          setFormState({
            id: "prototype-honest",
            label: "Accounts coming soon",
            severity: "info",
            temporary: true,
            fieldTarget: "form",
            message:
              mode === "reset"
                ? "Cloud accounts aren't connected yet, so no reset email was sent."
                : "Cloud accounts aren't connected yet—no account was created and no password was saved.",
            nextStep: "You can use the full Free studio right now without signing in.",
            recoveryAction: "Continue in Free Studio",
          });
          return;
        }

        if (res.ok && payload.ok) {
          if (payload.user) {
            setSessionUser(payload.user);
            onSessionChange?.(payload.user);
            setCelebrateLabel(mode === "signup" ? "CREATOR PASS" : "SIGNED IN");
            setCelebrateKey((k) => k + 1);
          }
          setPassword("");
          setFailedAttempts(0);
          setChallenge(null);
          setChallengeAnswer("");
          setFormState({
            id: "auth-ok",
            label: "Success",
            severity: "success",
            temporary: false,
            fieldTarget: "form",
            message: payload.message || "Success.",
            nextStep: payload.user
              ? "Your studio session is active with a secure HTTP-only cookie."
              : "Check your inbox and follow the verification link.",
            recoveryAction: "Done",
          });
          return;
        }

        // Refresh single-use server challenge on any failed auth attempt
        setFailedAttempts((c) => c + 1);
        if (needsChallenge || payload.code === "CHALLENGE_FAILED") {
          void loadFreshChallenge();
        }

        if (payload.code === "CHALLENGE_FAILED") {
          setChallengeError(payload.error || "Security check didn't match. Try the fresh one.");
          setFormState(null);
          return;
        }

        if (res.status === 401) {
          setFormState(AUTH_ERROR_STATES.find((s) => s.id === "invalid-credentials") || null);
          return;
        }

        setFormState({
          id: "auth-err",
          label: "Sign-in notice",
          severity: "attention",
          temporary: true,
          fieldTarget: "form",
          message: payload.error || "Sign-in couldn't complete right now.",
          nextStep: "Check your details and try again. Your local comic drafts remain safe.",
          recoveryAction: "Retry",
        });
      } catch (err) {
        const detail = err instanceof Error ? err.message : "Network request failed";
        setFormState({
          id: "network-interrupted",
          label: "Connection issue",
          severity: "attention",
          temporary: true,
          fieldTarget: "form",
          message: "Could not reach the sign-in endpoint.",
          nextStep: `Try refreshing the page and submitting again (${detail}). Your local studio stays offline-safe.`,
          recoveryAction: "Retry",
        });
      } finally {
        setSubmitting(false);
      }
    });

    if (op.duplicate) {
      setFormState({
        id: "dup-submit",
        label: "Request in progress",
        severity: "info",
        temporary: true,
        fieldTarget: "form",
        message: "Your request is still running. Please wait a moment.",
        nextStep: "Avoid submitting twice.",
        recoveryAction: "OK",
      });
    }
  };

  const handleCloudSync = async () => {
    if (!activeProject) return;
    setSyncing(true);
    try {
      const res = await fetchWithSingleRetry("/api/cloud-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project: {
            title: activeProject.title,
            genre: activeProject.genre,
            creatorHandle: activeProject.creatorHandle,
            description: activeProject.description,
            characters: activeProject.characters || [],
          },
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (res.ok && data.ok) {
        setFormState({
          id: "sync-ok",
          label: "Synced",
          severity: "success",
          temporary: false,
          fieldTarget: "form",
          message: `Synced "${activeProject.title}" to your private cloud workspace.`,
          nextStep: "Protected by Row-Level Security so only your account can access it.",
          recoveryAction: "Done",
        });
      } else {
        setFormState({
          id: "sync-err",
          label: "Sync issue",
          severity: "attention",
          temporary: true,
          fieldTarget: "form",
          message: data.error || "Could not sync project right now.",
          nextStep: "Your local browser copy is safe. Try again in a moment.",
          recoveryAction: "Retry",
        });
      }
    } catch {
      setFormState(AUTH_ERROR_STATES.find((s) => s.id === "network-interrupted") || null);
    } finally {
      setSyncing(false);
    }
  };

  const handleSignOut = async () => {
    await fetch("/api/auth/session", { method: "DELETE" });
    setSessionUser(null);
    onSessionChange?.(null);
    setCelebrateKey(0);
    setChallenge(null);
    setFormState({
      id: "signed-out",
      label: "Signed out",
      severity: "info",
      temporary: false,
      fieldTarget: "form",
      message: "You have been signed out cleanly.",
      nextStep: "Your local comic drafts remain safely saved in your browser.",
      recoveryAction: "OK",
    });
  };

  return (
    <div className="pi-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="auth-proto-title">
      <div className="pi-modal-card pi-crop-frame" style={{ maxWidth: 510 }}>
        <div className="pi-modal-head">
          <div>
            <div className="pi-kicker pi-mono" style={{ marginBottom: 4 }}>
              <UserCircle size={14} className="pi-icon" />
              {checkingSession
                ? "CHECKING CONNECTION..."
                : configured
                  ? "CLOUD ACCOUNTS · CONNECTED"
                  : "CLOUD ACCOUNTS · COMING SOON"}
            </div>
            <h2 id="auth-proto-title" style={{ margin: 0, fontSize: 21, fontWeight: 800 }}>
              {sessionUser
                ? "Your Studio Account"
                : mode === "signin"
                  ? "Sign In"
                  : mode === "signup"
                    ? "Create Free Account"
                    : "Reset Password"}
            </h2>
          </div>
          <button type="button" className="pi-icon-btn" aria-label="Close account dialog" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {sessionUser ? (
          <div>
            <div
              key={celebrateKey}
              className={`pi-account-pass ${celebrateKey > 0 ? "is-just-authenticated" : ""}`}
            >
              <AccountAvatar
                email={sessionUser.email}
                size="lg"
                online
                celebrate={celebrateKey > 0}
              />
              <div className="pi-account-pass-meta">
                <div className="pi-account-pass-top">
                  <strong className="pi-account-pass-handle">@{getAccountHandle(sessionUser.email)}</strong>
                  <span
                    className={`pi-ink-stamp pi-mono ${celebrateKey > 0 ? "is-stamping" : ""}`}
                  >
                    {celebrateKey > 0 ? celebrateLabel : "VERIFIED SESSION"}
                  </span>
                </div>
                <div className="pi-mono pi-account-pass-email">{sessionUser.email}</div>
                <p className="pi-muted" style={{ margin: "6px 0 0", fontSize: 12 }}>
                  HTTP-only session cookie active · Private cloud rows locked with Row-Level Security.
                </p>
              </div>
            </div>

            {formState && (
              <div className={`pi-inline-card is-${formState.severity}`} role="status" aria-live="polite" style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 700, fontSize: 13.5 }}>
                  {formState.severity === "success" && <CheckCircle size={16} className="pi-icon" />}
                  {formState.severity === "attention" && <WarningCircle size={16} className="pi-icon" />}
                  {formState.severity === "info" && <Info size={16} className="pi-icon" />}
                  <span>{formState.message}</span>
                </div>
                <p style={{ margin: "4px 0 0", fontSize: 12.5 }}>{formState.nextStep}</p>
              </div>
            )}

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {activeProject && (
                <button
                  type="button"
                  className="pi-btn pi-btn-primary"
                  style={{ flex: 1 }}
                  disabled={syncing}
                  onClick={() => void handleCloudSync()}
                >
                  <CloudArrowUp size={16} className="pi-icon" />
                  {syncing ? "Syncing..." : `Sync "${activeProject.title}" to Cloud`}
                </button>
              )}
              <button type="button" className="pi-btn pi-btn-ghost" onClick={() => void handleSignOut()}>
                <SignOut size={15} className="pi-icon" />
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          <>
            {!configured && !checkingSession && (
              <div className="pi-notice" style={{ marginTop: 0, marginBottom: 14 }}>
                <strong style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  <ShieldCheck size={15} className="pi-icon" /> No sign-in required today.
                </strong>{" "}
                Cloud accounts are coming soon. Everything in the Free studio works locally right now with no account or credit card.
              </div>
            )}

            <div className="pi-segmented" role="tablist" style={{ width: "100%", marginBottom: 14 }}>
              {(
                [
                  ["signin", "Sign In"],
                  ["signup", "Create Free Account"],
                  ["reset", "Reset"],
                ] as Array<[AuthMode, string]>
              ).map(([m, lbl]) => (
                <button
                  key={m}
                  type="button"
                  style={{ flex: 1 }}
                  className={mode === m ? "is-active" : ""}
                  onClick={() => {
                    setMode(m);
                    setEmailError(null);
                    setPasswordError(null);
                    setChallengeError(null);
                    setFormState(null);
                    if (m === "signup") {
                      void loadFreshChallenge();
                    }
                  }}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} noValidate>
              <div style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }} aria-hidden="true">
                <label htmlFor="pi-hp-web">Leave blank</label>
                <input id="pi-hp-web" type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
              </div>

              <div className="pi-field">
                <label className="pi-label" htmlFor="auth-email">Email Address</label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  className={`pi-input ${emailError ? "pi-field-attention" : ""}`}
                  placeholder="artist@example.com"
                  value={email}
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={emailError ? "auth-email-msg" : undefined}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError(null);
                  }}
                />
                {emailError && (
                  <div id="auth-email-msg" className="pi-inline-msg is-attention" role="alert">
                    <WarningCircle size={14} className="pi-icon" />
                    <span>{emailError}</span>
                  </div>
                )}
              </div>

              {mode !== "reset" && (
                <div className="pi-field">
                  <label className="pi-label" htmlFor="auth-password">
                    <span>Password (10+ chars, letter + number/symbol)</span>
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    className={`pi-input ${passwordError ? "pi-field-attention" : ""}`}
                    placeholder="••••••••••"
                    value={password}
                    aria-invalid={Boolean(passwordError)}
                    aria-describedby={passwordError ? "auth-pass-msg" : undefined}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (passwordError) setPasswordError(null);
                    }}
                  />
                  {strength && password.length > 0 && (
                    <div className="pi-pw-meter" aria-live="polite">
                      <div className="pi-pw-bars">
                        {[1, 2, 3, 4].map((n) => (
                          <span
                            key={n}
                            className={`pi-pw-bar ${strength.score >= n ? `is-lvl-${strength.score}` : ""}`}
                          />
                        ))}
                      </div>
                      <span className="pi-mono pi-muted" style={{ fontSize: 11 }}>{strength.label}</span>
                    </div>
                  )}
                  {passwordError && (
                    <div id="auth-pass-msg" className="pi-inline-msg is-attention" role="alert">
                      <WarningCircle size={14} className="pi-icon" />
                      <span>{passwordError}</span>
                    </div>
                  )}
                </div>
              )}

              {needsChallenge && (
                <div className="pi-design-group">
                  <div className="pi-label" style={{ marginBottom: 6 }}>
                    <label htmlFor="auth-bot-check" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                      <LockSimple size={14} /> Server Security Check
                    </label>
                    <button
                      type="button"
                      className="pi-btn pi-btn-ghost pi-btn-sm"
                      style={{ padding: "2px 8px", fontSize: 11 }}
                      disabled={loadingChallenge}
                      onClick={() => void loadFreshChallenge()}
                    >
                      <ArrowsClockwise size={12} className="pi-icon" />
                      New check
                    </button>
                  </div>
                  <p className="pi-muted" style={{ margin: "0 0 8px", fontSize: 13 }}>
                    {loadingChallenge
                      ? "Generating fresh challenge..."
                      : challenge
                        ? (
                          <>
                            Answer: <strong style={{ color: "var(--ink)" }}>{challenge.question}</strong>
                          </>
                        )
                        : "Click New check to load a security prompt."}
                  </p>
                  <input
                    id="auth-bot-check"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    className={`pi-input ${challengeError ? "pi-field-attention" : ""}`}
                    placeholder={challenge?.hint || "Enter answer..."}
                    value={challengeAnswer}
                    aria-invalid={Boolean(challengeError)}
                    onChange={(e) => {
                      setChallengeAnswer(e.target.value);
                      if (challengeError) setChallengeError(null);
                    }}
                  />
                  {challengeError && (
                    <div id="auth-challenge-msg" className="pi-inline-msg is-attention" role="alert">
                      <WarningCircle size={14} className="pi-icon" />
                      <span>{challengeError}</span>
                    </div>
                  )}
                </div>
              )}

              {formState && (
                <div
                  className={`pi-inline-card is-${formState.severity}`}
                  role={formState.severity === "attention" ? "alert" : "status"}
                  aria-live="polite"
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 700, fontSize: 13.5 }}>
                    {formState.severity === "success" && <CheckCircle size={16} className="pi-icon" />}
                    {formState.severity === "attention" && <WarningCircle size={16} className="pi-icon" />}
                    {formState.severity === "info" && <Info size={16} className="pi-icon" />}
                    <span>{formState.message}</span>
                  </div>
                  <p style={{ margin: "5px 0 0", fontSize: 12.5 }}>{formState.nextStep}</p>
                </div>
              )}

              <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
                <button type="submit" className="pi-btn pi-btn-primary" style={{ flex: 1 }} disabled={submitting}>
                  {submitting
                    ? "Checking..."
                    : mode === "signin"
                      ? "Sign In"
                      : mode === "signup"
                        ? "Create Free Account"
                        : "Send Reset Link"}
                </button>
                <button type="button" className="pi-btn pi-btn-ghost" onClick={onClose}>
                  Use Free Studio
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
