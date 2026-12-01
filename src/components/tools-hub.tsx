"use client";

import React, { useRef, useState } from "react";
import {
  ArrowCounterClockwise,
  Database,
  DownloadSimple,
  HardDrives,
  ShieldCheck,
  UploadSimple,
  WarningCircle,
} from "@phosphor-icons/react";
import { FileConverter } from "./file-converter";
import {
  validateWorkspaceBackup,
  type WorkspaceState,
} from "@/lib/workspace-store";

interface ToolsHubProps {
  workspace: WorkspaceState;
  importedImageCount: number;
  onRestoreBackup: (next: WorkspaceState) => void;
  onResetToSample: () => void;
  onOpenUpgrade: (feature?: string) => void;
}

export function ToolsHub({
  workspace,
  importedImageCount,
  onRestoreBackup,
  onResetToSample,
  onOpenUpgrade,
}: ToolsHubProps) {
  const backupInputRef = useRef<HTMLInputElement | null>(null);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const [backupError, setBackupError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const totalEpisodes = workspace.projects.reduce((acc, p) => acc + p.episodes.length, 0);
  const totalPages = workspace.projects.reduce(
    (acc, p) => acc + p.episodes.reduce((eAcc, ep) => eAcc + ep.panels.length, 0),
    0
  );

  const handleExportBackup = () => {
    setBackupError(null);
    const payload = JSON.stringify(workspace, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `panel-and-ink-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setBackupNotice(
      `Exported local backup with ${workspace.projects.length} project(s), ${totalEpisodes} episode(s), ${workspace.savedStyles.length} style preset(s), and workspace preferences.`
    );
  };

  const handleImportBackup = async (file: File | undefined) => {
    if (!file) return;
    setBackupError(null);
    setBackupNotice(null);
    if (file.size > 5 * 1024 * 1024) {
      setBackupError("Backup file exceeds the 5 MB JSON safety limit.");
      return;
    }
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const valid = validateWorkspaceBackup(parsed);
      if (!valid) {
        setBackupError("This JSON file does not match a valid Panel & Ink workspace backup.");
        return;
      }
      onRestoreBackup(valid);
      setBackupNotice(`Restored backup from "${file.name}" (${valid.projects.length} project(s)).`);
    } catch {
      setBackupError("Could not read backup JSON. Verify the file is not corrupted.");
    }
  };

  return (
    <section className="pi-view-section">
      <div className="pi-view-header">
        <div>
          <div className="pi-kicker pi-mono">
            PRODUCTION TOOLS, BACKUPS &amp; PRIVACY · <span className="pi-tier-badge is-free">FREE</span>
          </div>
          <h1 className="pi-view-title">Convert files, back up projects, and inspect local storage.</h1>
          <p className="pi-muted" style={{ margin: "6px 0 0", maxWidth: "68ch" }}>
            Every tool on this page runs directly in your browser. Your original artwork files on disk are never overwritten or uploaded.
          </p>
        </div>
      </div>

      {/* PROJECT BACKUP & PRIVACY ROW */}
      <div className="pi-two-col-grid" style={{ marginBottom: 24 }}>
        {/* PROJECT BACKUPS */}
        <div className="pi-module pi-crop-frame">
          <div className="pi-module-head">
            <h2 className="pi-module-title">
              <Database size={18} className="pi-icon" />
              Project Backups &amp; Local Storage
            </h2>
            <span className="pi-tier-badge is-free pi-mono">FREE</span>
          </div>

          <div className="pi-stat-strip">
            <div className="pi-stat-box">
              <span className="pi-mono pi-stat-num">{workspace.projects.length}</span>
              <span className="pi-muted">Projects</span>
            </div>
            <div className="pi-stat-box">
              <span className="pi-mono pi-stat-num">{totalEpisodes}</span>
              <span className="pi-muted">Episodes</span>
            </div>
            <div className="pi-stat-box">
              <span className="pi-mono pi-stat-num">{totalPages}</span>
              <span className="pi-muted">Pages</span>
            </div>
            <div className="pi-stat-box">
              <span className="pi-mono pi-stat-num">{importedImageCount}</span>
              <span className="pi-muted">Local Images</span>
            </div>
          </div>

          <p className="pi-muted" style={{ margin: "12px 0", fontSize: 13.5 }}>
            Download a portable <code>.json</code> backup of your projects, episodes, scripts, checklists,
            saved styles, and workspace settings. Note: high-resolution imported image files remain
            stored in your browser&apos;s IndexedDB and are preserved separately on your device.
          </p>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" className="pi-btn pi-btn-primary pi-btn-sm" onClick={handleExportBackup}>
              <DownloadSimple size={15} className="pi-icon" />
              Export Project Backup (.json)
            </button>
            <button
              type="button"
              className="pi-btn pi-btn-secondary pi-btn-sm"
              onClick={() => backupInputRef.current?.click()}
            >
              <UploadSimple size={15} className="pi-icon" />
              Restore from Backup
            </button>
            <input
              ref={backupInputRef}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(e) => {
                void handleImportBackup(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>

          {backupError && (
            <div className="pi-notice is-vermilion" role="alert">
              <WarningCircle size={15} className="pi-icon" /> {backupError}
            </div>
          )}
          {backupNotice && (
            <div className="pi-notice" role="status">
              {backupNotice}
            </div>
          )}

          <div className="pi-design-group" style={{ marginTop: 14, marginBottom: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <div>
                <strong style={{ fontSize: 13.5 }}>Reset Local Workspace</strong>
                <div className="pi-muted" style={{ fontSize: 12 }}>
                  Restores the polished Midnight Express sample project and clears local browser drafts.
                </div>
              </div>
              {!confirmReset ? (
                <button
                  type="button"
                  className="pi-btn pi-btn-ghost pi-btn-sm"
                  onClick={() => setConfirmReset(true)}
                >
                  <ArrowCounterClockwise size={14} className="pi-icon" />
                  Reset Demo
                </button>
              ) : (
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    type="button"
                    className="pi-btn pi-btn-primary pi-btn-sm"
                    onClick={() => {
                      onResetToSample();
                      setConfirmReset(false);
                      setBackupNotice("Workspace reset to the Midnight Express demonstration project.");
                    }}
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    className="pi-btn pi-btn-ghost pi-btn-sm"
                    onClick={() => setConfirmReset(false)}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* VISIBLE SECURITY & PRIVACY ARCHITECTURE */}
        <div className="pi-module pi-crop-frame">
          <div className="pi-module-head">
            <h2 className="pi-module-title">
              <ShieldCheck size={18} className="pi-icon" />
              Security &amp; Privacy Transparency
            </h2>
            <span className="pi-mono pi-muted" style={{ fontSize: 11.5 }}>LOCAL-FIRST ARCHITECTURE</span>
          </div>

          <div className="pi-privacy-list">
            <div className="pi-privacy-item">
              <HardDrives size={17} className="pi-icon" />
              <div>
                <strong>Where files are processed</strong>
                <p className="pi-muted" style={{ margin: "2px 0 0", fontSize: 13 }}>
                  Image imports, slicing, promo cards, format conversion, compression, and multi-page PDF assembly run 100% locally in your browser using HTML5 Canvas and Web APIs.
                </p>
              </div>
            </div>

            <div className="pi-privacy-item">
              <Database size={17} className="pi-icon" />
              <div>
                <strong>Where your work is stored</strong>
                <p className="pi-muted" style={{ margin: "2px 0 0", fontSize: 13 }}>
                  Projects, scripts, style presets, and settings live in your browser&apos;s <code>localStorage</code>. Imported artwork copies live in your browser&apos;s <code>IndexedDB</code>; your original files on disk are never modified.
                </p>
              </div>
            </div>

            <div className="pi-privacy-item">
              <ShieldCheck size={17} className="pi-icon" />
              <div>
                <strong>Upload validation &amp; memory safety</strong>
                <p className="pi-muted" style={{ margin: "2px 0 0", fontSize: 13 }}>
                  Every imported image is checked for MIME type, file size cap, and binary magic-byte header signatures (PNG/JPEG/WebP). Temporary <code>blob:</code> download links are revoked on clear or page exit.
                </p>
              </div>
            </div>

            <div className="pi-privacy-item">
              <WarningCircle size={17} className="pi-icon" />
              <div>
                <strong>What leaves your device</strong>
                <p className="pi-muted" style={{ margin: "2px 0 0", fontSize: 13 }}>
                  Zero artwork, scripts, analytics, or personal data are sent to any server. External network requests are limited to Google Fonts stylesheets for UI typography and official platform dashboard links only when you click them.
                </p>
              </div>
            </div>
          </div>

          <div className="pi-notice" style={{ marginTop: 12 }}>
            <strong>Encrypted Cloud Backup Sync:</strong>{" "}
            <span className="pi-tier-badge is-planned pi-mono">PRO · PLANNED</span>{" "}
            <button
              type="button"
              className="pi-link-btn"
              onClick={() => onOpenUpgrade("Encrypted Cloud Backup Sync")}
            >
              View planned Pro tier
            </button>
          </div>
        </div>
      </div>

      {/* BROWSER-ONLY IMAGE CONVERTER & PDF BUNDLER */}
      <FileConverter />
    </section>
  );
}
