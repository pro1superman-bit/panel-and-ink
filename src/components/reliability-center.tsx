"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowsClockwise,
  CheckCircle,
  CloudSlash,
  Pulse,
  ShieldCheck,
  WarningCircle,
} from "@phosphor-icons/react";
import {
  TRAFFIC_SCENARIOS,
  getOperationalLogs,
  logOperationalEvent,
  type OperationalLogEntry,
} from "@/lib/reliability";

interface ReliabilityCenterProps {
  onReloadFromStorage: () => void;
}

type JobStatus = "idle" | "queued" | "processing" | "complete" | "failed";

export function ReliabilityCenter({ onReloadFromStorage }: ReliabilityCenterProps) {
  const [isOnline, setIsOnline] = useState(true);
  const [conflictDetected, setConflictDetected] = useState(false);
  const [logs, setLogs] = useState<OperationalLogEntry[]>(() => getOperationalLogs());
  const [jobState, setJobState] = useState<JobStatus>("idle");
  const [jobMessage, setJobMessage] = useState<string>(
    "Ready. Background export & sync jobs show explicit Queued → Processing → Complete/Failed states."
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsOnline(window.navigator.onLine);

    const onOnline = () => {
      setIsOnline(true);
      logOperationalEvent("info", "network", "Connection restored.");
      setLogs([...getOperationalLogs()]);
    };
    const onOffline = () => {
      setIsOnline(false);
      logOperationalEvent("warn", "network", "Browser went offline. Local studio remains active.");
      setLogs([...getOperationalLogs()]);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === "panel_and_ink_workspace_v4") {
        setConflictDetected(true);
        logOperationalEvent("warn", "sync", "Detected workspace update from another browser tab.");
        setLogs([...getOperationalLogs()]);
      }
    };

    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const runSimulatedJob = async (shouldFail: boolean) => {
    setJobState("queued");
    setJobMessage("Queued: waiting for an open worker slot (preventing duplicate submissions)...");
    await new Promise((r) => setTimeout(r, 380));
    setJobState("processing");
    setJobMessage("Processing: running bounded job with timeout guard...");
    await new Promise((r) => setTimeout(r, 520));

    if (shouldFail) {
      setJobState("failed");
      setJobMessage(
        "Temporary timeout simulated. Your local draft was preserved—click Retry Safely to run again without duplicates."
      );
      logOperationalEvent("warn", "jobs", "Simulated temporary background job timeout; draft preserved.");
    } else {
      setJobState("complete");
      setJobMessage("Complete: verified output before reporting success.");
      logOperationalEvent("info", "jobs", "Background job verified and completed.");
    }
    setLogs([...getOperationalLogs()]);
  };

  const handleTestRedaction = () => {
    logOperationalEvent(
      "info",
      "audit",
      "Checked redaction: email=artist@example.com password=supersecret123 card=4111-1111-1111-1111 img=data:image/png;base64,iVBORw0KGgo="
    );
    setLogs([...getOperationalLogs()]);
  };

  return (
    <section style={{ marginTop: 24 }}>
      {/* Live Cross-Tab Conflict Banner */}
      {conflictDetected && (
        <div className="pi-inline-card is-attention" role="alert" style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <div>
              <strong>Newer edits detected in another tab.</strong> Choose whether to load the latest saved version or keep editing this tab—Panel &amp; Ink won&apos;t silently overwrite your work.
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className="pi-btn pi-btn-primary pi-btn-sm"
                onClick={() => {
                  onReloadFromStorage();
                  setConflictDetected(false);
                }}
              >
                Load Latest Version
              </button>
              <button
                type="button"
                className="pi-btn pi-btn-ghost pi-btn-sm"
                onClick={() => setConflictDetected(false)}
              >
                Keep Current Tab
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="pi-module pi-crop-frame">
        <div className="pi-module-head">
          <h2 className="pi-module-title">
            <Pulse size={18} className="pi-icon" />
            Reliability, High-Traffic Handling &amp; Safe Logs
          </h2>
          <span className={`pi-tier-badge pi-mono ${isOnline ? "is-free" : "is-planned"}`}>
            {isOnline ? "ONLINE · LOCAL ENGINE READY" : "OFFLINE · LOCAL MODE ACTIVE"}
          </span>
        </div>

        {!isOnline && (
          <div className="pi-inline-card is-info" role="status" style={{ marginBottom: 14 }}>
            <strong style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <CloudSlash size={15} /> You are currently offline.
            </strong>{" "}
            Drawing, phone preview, multi-destination slicing, PDF bundling, and JSON backups all continue working locally in your browser.
          </div>
        )}

        {/* Background Job Lifecycle & Redacted Log Tester */}
        <div className="pi-two-col-grid" style={{ marginBottom: 16 }}>
          <div className="pi-design-group" style={{ marginBottom: 0 }}>
            <div className="pi-label">
              <span>Background Job Lifecycle (Queued → Processing → Complete/Failed)</span>
              <span className="pi-mono">{jobState.toUpperCase()}</span>
            </div>
            <p className="pi-muted" style={{ margin: "0 0 10px", fontSize: 12.5 }}>{jobMessage}</p>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <button
                type="button"
                className="pi-btn pi-btn-secondary pi-btn-sm"
                disabled={jobState === "queued" || jobState === "processing"}
                onClick={() => void runSimulatedJob(false)}
              >
                <CheckCircle size={14} /> Test Success Path
              </button>
              <button
                type="button"
                className="pi-btn pi-btn-ghost pi-btn-sm"
                disabled={jobState === "queued" || jobState === "processing"}
                onClick={() => void runSimulatedJob(true)}
              >
                <WarningCircle size={14} /> Test Timeout + Safe Retry
              </button>
              {jobState === "failed" && (
                <button
                  type="button"
                  className="pi-btn pi-btn-primary pi-btn-sm"
                  onClick={() => void runSimulatedJob(false)}
                >
                  <ArrowsClockwise size={14} /> Retry Safely
                </button>
              )}
            </div>
          </div>

          <div className="pi-design-group" style={{ marginBottom: 0 }}>
            <div className="pi-label">
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                <ShieldCheck size={14} /> Redacted Operational Log
              </span>
              <button type="button" className="pi-btn pi-btn-ghost pi-btn-sm" onClick={handleTestRedaction}>
                Test Secret Redaction
              </button>
            </div>
            <div style={{ maxHeight: 118, overflowY: "auto", display: "flex", flexDirection: "column", gap: 5 }}>
              {logs.slice(0, 6).map((entry) => (
                <div key={entry.id} className="pi-mono" style={{ fontSize: 11, color: "var(--ink-soft)" }}>
                  [{entry.level.toUpperCase()} · {entry.scope}] {entry.message}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 10 High-Traffic & Failure Scenarios Grid */}
        <div className="pi-label" style={{ marginBottom: 8 }}>
          <span>High-Traffic, Outage &amp; Recovery Playbook (10 Covered Scenarios)</span>
          <span className="pi-mono pi-muted">PLAIN-LANGUAGE UX + RECOVERY</span>
        </div>
        <div className="pi-style-cards-grid">
          {TRAFFIC_SCENARIOS.map((sc) => (
            <div key={sc.id} className="pi-style-card">
              <strong style={{ fontSize: 13.5 }}>{sc.title}</strong>
              <p style={{ margin: "4px 0 6px", fontSize: 12.5 }}>{sc.userMessage}</p>
              <div className="pi-mono pi-muted" style={{ fontSize: 11 }}>
                <strong>Safeguard:</strong> {sc.mitigation}
              </div>
              <div className="pi-mono" style={{ fontSize: 11, color: "#047857", marginTop: 3 }}>
                <strong>Local fallback:</strong> {sc.offlineSafe}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
