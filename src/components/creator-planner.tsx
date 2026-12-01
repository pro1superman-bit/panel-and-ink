"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  ArrowCounterClockwise,
  CalendarBlank,
  ChartBar,
  ChatCircleText,
  Check,
  CheckCircle,
  ClockCounterClockwise,
  Copy,
  CurrencyDollar,
  DownloadSimple,
  FileText,
  GitDiff,
  LinkSimple,
  LockSimple,
  Plus,
  ShieldCheck,
  Trash,
  UploadSimple,
  UsersThree,
} from "@phosphor-icons/react";
import type {
  AssetLicenseItem,
  CharacterProfile,
  ComicProject,
  EpisodeApprovals,
  EpisodeItem,
  EpisodeSnapshot,
  LedgerEntry,
  PageComment,
  ReadershipEntry,
  SupportLinkItem,
  WorkspaceState,
} from "@/lib/workspace-store";

interface CreatorPlannerProps {
  workspace: WorkspaceState;
  project: ComicProject;
  episode: EpisodeItem;
  onUpdateWorkspace: (patch: Partial<WorkspaceState>) => void;
  onUpdateProject: (patch: Partial<ComicProject>) => void;
  onUpdateEpisode: (patch: Partial<EpisodeItem>) => void;
  onOpenUpgrade: (feature?: string) => void;
}

type PlannerSubTab = "overview" | "planning" | "feedback" | "business";

export function CreatorPlanner({
  workspace,
  project,
  episode,
  onUpdateWorkspace,
  onUpdateProject,
  onUpdateEpisode,
  onOpenUpgrade,
}: CreatorPlannerProps) {
  const [subTab, setSubTab] = useState<PlannerSubTab>("overview");
  const [notice, setNotice] = useState<string | null>(null);

  // Readership entry form
  const [readPlatform, setReadPlatform] = useState("WEBTOON Canvas");
  const [readViews, setReadViews] = useState("0");
  const [readSubs, setReadSubs] = useState("0");
  const [readLikes, setReadLikes] = useState("0");

  // Character form
  const [charName, setCharName] = useState("");
  const [charRole, setCharRole] = useState("");
  const [charVisual, setCharVisual] = useState("");
  const [charCue, setCharCue] = useState("");

  // Comment form
  const [commentPanelId, setCommentPanelId] = useState(episode.panels[0]?.id || "");
  const [commentAuthor, setCommentAuthor] = useState("Creator");
  const [commentText, setCommentText] = useState("");

  // Snapshot & diff
  const [snapshotLabel, setSnapshotLabel] = useState("");
  const [compareSnapId, setCompareSnapId] = useState<string>("");
  const reviewImportRef = useRef<HTMLInputElement | null>(null);

  // Ledger form
  const [ledType, setLedType] = useState<"income" | "expense">("income");
  const [ledCat, setLedCat] = useState("Reader Support");
  const [ledDesc, setLedDesc] = useState("");
  const [ledAmt, setLedAmt] = useState("");

  // Support link form
  const [supLabel, setSupLabel] = useState("");
  const [supUrl, setSupUrl] = useState("");
  const [supKind, setSupKind] = useState<SupportLinkItem["kind"]>("Tip Jar");

  // License form
  const [licName, setLicName] = useState("");
  const [licSource, setLicSource] = useState("");
  const [licType, setLicType] = useState("Commercial Use");
  const [licNotes, setLicNotes] = useState("");

  const characters = project.characters || [];
  const comments = episode.comments || [];
  const snapshots = useMemo(() => episode.snapshots || [], [episode.snapshots]);
  const approvals: EpisodeApprovals = episode.approvals || {
    storyApproved: false,
    artApproved: false,
    letteringApproved: false,
    exportVerified: false,
  };
  const readershipLog = workspace.readershipLog || [];
  const ledger = useMemo(() => workspace.ledger || [], [workspace.ledger]);
  const supportLinks = workspace.supportLinks || [];
  const assetLicenses = workspace.assetLicenses || [];

  const allEpisodes = useMemo(
    () =>
      workspace.projects.flatMap((p) =>
        p.episodes.map((ep) => ({ projectTitle: p.title, projectId: p.id, episode: ep }))
      ),
    [workspace.projects]
  );

  const ledgerTotals = useMemo(() => {
    const income = ledger.filter((l) => l.type === "income").reduce((s, l) => s + l.amount, 0);
    const expense = ledger.filter((l) => l.type === "expense").reduce((s, l) => s + l.amount, 0);
    return { income, expense, net: income - expense };
  }, [ledger]);

  const compareSnapshot = useMemo(
    () => snapshots.find((s) => s.id === compareSnapId) || snapshots[0] || null,
    [snapshots, compareSnapId]
  );

  const notify = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice((prev) => (prev === msg ? null : prev)), 3600);
  };

  // --- Handlers ---

  const handleAddReadership = () => {
    const entry: ReadershipEntry = {
      id: `read-${Date.now()}`,
      episodeId: episode.id,
      date: new Date().toISOString().slice(0, 10),
      platform: `${readPlatform.trim() || "Platform"} (Creator-entered)`,
      views: Math.max(0, Number(readViews) || 0),
      subscribers: Math.max(0, Number(readSubs) || 0),
      likes: Math.max(0, Number(readLikes) || 0),
    };
    onUpdateWorkspace({ readershipLog: [entry, ...readershipLog] });
    setReadViews("0");
    setReadSubs("0");
    setReadLikes("0");
    notify("Logged creator-entered readership numbers locally.");
  };

  const handleAddCharacter = () => {
    if (!charName.trim()) return;
    const next: CharacterProfile = {
      id: `char-${Date.now()}`,
      name: charName.trim(),
      role: charRole.trim() || "Supporting",
      visualNotes: charVisual.trim(),
      letteringCue: charCue.trim(),
      accentColor: "#E11D48",
    };
    onUpdateProject({ characters: [...characters, next] });
    setCharName("");
    setCharRole("");
    setCharVisual("");
    setCharCue("");
    notify(`Added character profile "${next.name}".`);
  };

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    const next: PageComment = {
      id: `cmt-${Date.now()}`,
      panelId: commentPanelId || episode.panels[0]?.id || "",
      author: commentAuthor.trim() || "Creator",
      text: commentText.trim(),
      resolved: false,
      createdAt: new Date().toISOString(),
    };
    onUpdateEpisode({ comments: [next, ...comments] });
    setCommentText("");
    notify("Added page comment.");
  };

  const handleSaveSnapshot = () => {
    const label = snapshotLabel.trim() || `Revision ${snapshots.length + 1}`;
    const snap: EpisodeSnapshot = {
      id: `snap-${Date.now()}`,
      label,
      createdAt: new Date().toISOString(),
      panelCount: episode.panels.length,
      panels: JSON.parse(JSON.stringify(episode.panels)),
      synopsis: episode.synopsis,
      gutterScale: episode.gutterScale,
    };
    onUpdateEpisode({ snapshots: [snap, ...snapshots] });
    setCompareSnapId(snap.id);
    setSnapshotLabel("");
    notify(`Saved version snapshot "${label}".`);
  };

  const handleRestoreSnapshot = (snap: EpisodeSnapshot) => {
    onUpdateEpisode({
      panels: JSON.parse(JSON.stringify(snap.panels)),
      synopsis: snap.synopsis,
      gutterScale: snap.gutterScale,
    });
    notify(`Restored episode to snapshot "${snap.label}".`);
  };

  const handleExportReviewPack = () => {
    const payload = {
      type: "panel-and-ink-review-pack",
      exportedAt: new Date().toISOString(),
      projectTitle: project.title,
      episodeId: episode.id,
      episodeNumber: episode.number,
      episodeTitle: episode.title,
      approvals,
      comments,
      panels: episode.panels.map((p, idx) => ({
        page: idx + 1,
        id: p.id,
        title: p.title,
        scene: p.scene,
        dialogue: p.dialogue,
        notes: p.notes,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${episode.number.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-review-pack.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify("Exported opt-in private review pack (.json) to share manually with your editor or beta reader.");
  };

  const handleImportReviewPack = async (file: File | undefined) => {
    if (!file || file.size > 2 * 1024 * 1024) return;
    try {
      const parsed = JSON.parse(await file.text()) as { comments?: PageComment[] };
      if (!parsed || !Array.isArray(parsed.comments)) {
        notify("Invalid review pack JSON — no comments array found.");
        return;
      }
      const existingIds = new Set(comments.map((c) => c.id));
      const incoming = parsed.comments.filter((c) => c && c.id && !existingIds.has(c.id));
      onUpdateEpisode({ comments: [...incoming, ...comments] });
      notify(`Merged ${incoming.length} new comment(s) from "${file.name}".`);
    } catch {
      notify("Could not parse review pack JSON.");
    }
  };

  const handleAddLedger = () => {
    const amount = Number(ledAmt);
    if (!ledDesc.trim() || !Number.isFinite(amount) || amount <= 0) return;
    const entry: LedgerEntry = {
      id: `led-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      type: ledType,
      category: ledCat.trim() || "General",
      description: ledDesc.trim(),
      amount,
    };
    onUpdateWorkspace({ ledger: [entry, ...ledger] });
    setLedDesc("");
    setLedAmt("");
    notify(`Added private ${ledType} entry ($${amount.toFixed(2)}).`);
  };

  const handleExportLedgerCsv = () => {
    const rows = [
      ["Date", "Type", "Category", "Description", "Amount"],
      ...ledger.map((l) => [l.date, l.type, l.category, `"${l.description.replace(/"/g, '""')}"`, l.amount.toFixed(2)]),
    ];
    const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `panel-and-ink-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify("Exported private ledger CSV.");
  };

  const handleAddSupportLink = () => {
    if (!supLabel.trim() || !supUrl.trim()) return;
    let safeUrl = "";
    try {
      const parsed = new URL(supUrl.trim());
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        notify("Only https:// or http:// links are allowed.");
        return;
      }
      safeUrl = parsed.toString();
    } catch {
      notify("Please enter a valid URL starting with https://");
      return;
    }
    const item: SupportLinkItem = {
      id: `sup-${Date.now()}`,
      label: supLabel.trim(),
      url: safeUrl,
      kind: supKind,
    };
    onUpdateWorkspace({ supportLinks: [...supportLinks, item] });
    setSupLabel("");
    setSupUrl("");
    notify(`Saved support link "${item.label}".`);
  };

  const handleAddLicense = () => {
    if (!licName.trim()) return;
    const item: AssetLicenseItem = {
      id: `lic-${Date.now()}`,
      assetName: licName.trim(),
      creatorOrSource: licSource.trim() || "Unknown source",
      licenseType: licType.trim() || "Commercial",
      creditRequired: true,
      notes: licNotes.trim(),
    };
    onUpdateWorkspace({ assetLicenses: [item, ...assetLicenses] });
    setLicName("");
    setLicSource("");
    setLicNotes("");
    notify(`Recorded license for "${item.assetName}".`);
  };

  return (
    <section className="pi-view-section">
      <div className="pi-view-header">
        <div>
          <div className="pi-kicker pi-mono">
            CREATOR PLANNER, REVIEWS &amp; PROGRESS · <span className="pi-tier-badge is-free">FREE LOCAL</span>
          </div>
          <h1 className="pi-view-title">
            Plan series, track progress, compare revisions &amp; organize studio records.
          </h1>
          <p className="pi-muted" style={{ margin: "6px 0 0", maxWidth: "70ch" }}>
            Everything here stays private in your browser unless you explicitly export a backup or review pack.
          </p>
        </div>

        <div className="pi-segmented" role="tablist">
          {(
            [
              ["overview", "Progress & Calendar"],
              ["planning", "Characters & Notes"],
              ["feedback", "Reviews & Versions"],
              ["business", "Ledger & Licenses"],
            ] as Array<[PlannerSubTab, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={subTab === id ? "is-active" : ""}
              onClick={() => setSubTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div className="pi-notice" role="status" style={{ marginBottom: 16 }}>
          {notice}
        </div>
      )}

      {/* SUBTAB 1: PROGRESS OVERVIEW, RELEASE CALENDAR & CREATOR-ENTERED READERSHIP */}
      {subTab === "overview" && (
        <div className="pi-two-col-grid">
          <div className="pi-module pi-crop-frame">
            <div className="pi-module-head">
              <h2 className="pi-module-title">
                <CalendarBlank size={18} className="pi-icon" />
                Episode Progress &amp; Release Calendar
              </h2>
              <span className="pi-mono pi-muted" style={{ fontSize: 11.5 }}>
                {allEpisodes.length} EPISODES
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {allEpisodes.map(({ projectTitle, episode: ep }) => {
                const doneChecks = ep.checklist.filter((c) => c.done).length;
                const pct = Math.round((doneChecks / Math.max(1, ep.checklist.length)) * 100);
                return (
                  <div key={ep.id} className="pi-style-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <strong>
                        {projectTitle} · {ep.number} — {ep.title}
                      </strong>
                      <span className="pi-tier-badge is-free pi-mono">{ep.status.toUpperCase()}</span>
                    </div>
                    <div className="pi-mono pi-muted" style={{ fontSize: 11.5, margin: "4px 0 8px" }}>
                      {ep.panels.length} pages · Target drop: {ep.releasePlan.scheduledDate || "Unscheduled"}{" "}
                      {ep.releasePlan.scheduledTime || ""} · Checklist {doneChecks}/{ep.checklist.length} ({pct}%)
                    </div>
                    <div className="pi-playhead-track">
                      <div className="pi-playhead-fill" style={{ width: `${Math.max(4, pct)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pi-module pi-crop-frame">
            <div className="pi-module-head">
              <h2 className="pi-module-title">
                <ChartBar size={18} className="pi-icon" />
                Creator-Entered Readership Log
              </h2>
              <span className="pi-tier-badge is-free pi-mono">MANUAL LOG</span>
            </div>

            <div className="pi-notice" style={{ marginTop: 0, marginBottom: 12 }}>
              <strong>Honest analytics note:</strong> Numbers below are entered by you for personal tracking. Live platform analytics are only shown when a real partner connection exists{" "}
              <span className="pi-tier-badge is-planned pi-mono">PLANNED</span>.
            </div>

            <div className="pi-design-group">
              <div className="pi-label">Log Readership Snapshot for {episode.number}</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
                <input className="pi-input" placeholder="Platform (e.g. WEBTOON)" value={readPlatform} onChange={(e) => setReadPlatform(e.target.value)} />
                <input className="pi-input pi-mono" type="number" min={0} placeholder="Views" value={readViews} onChange={(e) => setReadViews(e.target.value)} />
                <input className="pi-input pi-mono" type="number" min={0} placeholder="Subscribers" value={readSubs} onChange={(e) => setReadSubs(e.target.value)} />
                <input className="pi-input pi-mono" type="number" min={0} placeholder="Likes / Hearts" value={readLikes} onChange={(e) => setReadLikes(e.target.value)} />
              </div>
              <button type="button" className="pi-btn pi-btn-primary pi-btn-sm" onClick={handleAddReadership}>
                <Plus size={14} /> Add Readership Entry
              </button>
            </div>

            {readershipLog.length === 0 ? (
              <p className="pi-muted">No readership snapshots logged yet.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {readershipLog.map((r) => (
                  <div key={r.id} className="pi-converted-row" style={{ justifyContent: "space-between" }}>
                    <div>
                      <strong style={{ fontSize: 13 }}>{r.platform}</strong>
                      <div className="pi-mono pi-muted" style={{ fontSize: 11 }}>
                        {r.date} · {r.views.toLocaleString()} views · {r.subscribers.toLocaleString()} subs · {r.likes.toLocaleString()} likes
                      </div>
                    </div>
                    <button
                      type="button"
                      className="pi-icon-btn"
                      title="Delete entry"
                      onClick={() =>
                        onUpdateWorkspace({
                          readershipLog: readershipLog.filter((item) => item.id !== r.id),
                        })
                      }
                    >
                      <Trash size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 2: SERIES & CHARACTER PROFILES, CREDITS & CONTENT NOTES */}
      {subTab === "planning" && (
        <div className="pi-two-col-grid">
          <div className="pi-module pi-crop-frame">
            <div className="pi-module-head">
              <h2 className="pi-module-title">
                <UsersThree size={18} className="pi-icon" />
                Character Profiles ({characters.length})
              </h2>
              <span className="pi-mono pi-muted" style={{ fontSize: 11.5 }}>{project.title}</span>
            </div>

            <div className="pi-design-group">
              <div className="pi-label">Add Character Reference</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
                <input className="pi-input" placeholder="Character name" value={charName} onChange={(e) => setCharName(e.target.value)} />
                <input className="pi-input" placeholder="Role (e.g. Protagonist)" value={charRole} onChange={(e) => setCharRole(e.target.value)} />
              </div>
              <input className="pi-input" style={{ marginBottom: 8 }} placeholder="Visual design notes (outfit, props, palette)..." value={charVisual} onChange={(e) => setCharVisual(e.target.value)} />
              <input className="pi-input" style={{ marginBottom: 8 }} placeholder="Lettering & speech bubble cue..." value={charCue} onChange={(e) => setCharCue(e.target.value)} />
              <button type="button" className="pi-btn pi-btn-primary pi-btn-sm" disabled={!charName.trim()} onClick={handleAddCharacter}>
                <Plus size={14} /> Add Character
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {characters.map((ch) => (
                <div key={ch.id} className="pi-style-card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <strong>{ch.name}</strong>{" "}
                      <span className="pi-mono pi-muted" style={{ fontSize: 11.5 }}>· {ch.role}</span>
                    </div>
                    <button
                      type="button"
                      className="pi-icon-btn"
                      onClick={() =>
                        onUpdateProject({ characters: characters.filter((c) => c.id !== ch.id) })
                      }
                    >
                      <Trash size={13} />
                    </button>
                  </div>
                  {ch.visualNotes && <p className="pi-muted" style={{ margin: "4px 0 2px", fontSize: 12.5 }}>{ch.visualNotes}</p>}
                  {ch.letteringCue && <div className="pi-mono" style={{ fontSize: 11, color: "var(--accent)" }}>Lettering: {ch.letteringCue}</div>}
                </div>
              ))}
            </div>
          </div>

          <div className="pi-module pi-crop-frame">
            <div className="pi-module-head">
              <h2 className="pi-module-title">
                <FileText size={18} className="pi-icon" />
                Episode Metadata, Credits &amp; Content Notes
              </h2>
              <span className="pi-mono pi-muted" style={{ fontSize: 11.5 }}>{episode.number}</span>
            </div>

            <div className="pi-field">
              <label className="pi-label">Public Episode Description</label>
              <textarea
                className="pi-textarea"
                rows={2}
                placeholder="Short reader-facing hook for WEBTOON / Tapas..."
                value={episode.episodeDescription || ""}
                onChange={(e) => onUpdateEpisode({ episodeDescription: e.target.value })}
              />
            </div>

            <div className="pi-field">
              <label className="pi-label">Creator Credits</label>
              <input
                className="pi-input"
                placeholder="Writer, Pencils, Inks, Colors, Lettering..."
                value={episode.credits || ""}
                onChange={(e) => onUpdateEpisode({ credits: e.target.value })}
              />
            </div>

            <div className="pi-field">
              <label className="pi-label">Content Notes / Reader Advisories</label>
              <input
                className="pi-input"
                placeholder="e.g. All Ages, Mild suspense, Flashing lights..."
                value={episode.contentNotes || ""}
                onChange={(e) => onUpdateEpisode({ contentNotes: e.target.value })}
              />
            </div>

            <div className="pi-design-group" style={{ marginBottom: 0 }}>
              <div className="pi-label">Panel Outlines ({episode.panels.length} beats)</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 280, overflowY: "auto" }}>
                {episode.panels.map((p, idx) => (
                  <div key={p.id}>
                    <div className="pi-mono" style={{ fontSize: 11, fontWeight: 700, marginBottom: 3 }}>
                      P{String(idx + 1).padStart(2, "0")} · {p.title} ({p.beat})
                    </div>
                    <input
                      className="pi-input"
                      placeholder="Visual beat / camera angle outline..."
                      value={p.outline || ""}
                      onChange={(e) =>
                        onUpdateEpisode({
                          panels: episode.panels.map((item) =>
                            item.id === p.id ? { ...item, outline: e.target.value } : item
                          ),
                        })
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: FEEDBACK, PAGE COMMENTS, APPROVALS, VERSION HISTORY & OPT-IN SHARING */}
      {subTab === "feedback" && (
        <div className="pi-two-col-grid">
          {/* COMMENTS & OPT-IN SHARING */}
          <div className="pi-module pi-crop-frame">
            <div className="pi-module-head">
              <h2 className="pi-module-title">
                <ChatCircleText size={18} className="pi-icon" />
                Page Comments &amp; Private Review Sharing
              </h2>
              <span className="pi-tier-badge is-free pi-mono">PRIVATE · THIS DEVICE</span>
            </div>

            <div className="pi-notice" style={{ marginTop: 0, marginBottom: 12 }}>
              <strong style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                <LockSimple size={14} /> Who can access this project:
              </strong>{" "}
              Only you on this device. To share privately with an editor or beta reader, export an opt-in <code>.json</code> review pack and import their returned comments below. Live cloud review links are{" "}
              <button type="button" className="pi-link-btn" onClick={() => onOpenUpgrade("Cloud Live Review Sharing")}>
                Studio Pro (Planned)
              </button>.
            </div>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
              <button type="button" className="pi-btn pi-btn-secondary pi-btn-sm" onClick={handleExportReviewPack}>
                <DownloadSimple size={14} /> Export Review Pack (.json)
              </button>
              <button type="button" className="pi-btn pi-btn-ghost pi-btn-sm" onClick={() => reviewImportRef.current?.click()}>
                <UploadSimple size={14} /> Import Collaborator Comments
              </button>
              <input
                ref={reviewImportRef}
                type="file"
                accept="application/json,.json"
                hidden
                onChange={(e) => {
                  void handleImportReviewPack(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </div>

            {/* Approval Sign-off */}
            <div className="pi-design-group">
              <div className="pi-label">Episode Approval Sign-Off</div>
              <div className="pi-guide-toggles" style={{ marginBottom: 0 }}>
                {(
                  [
                    ["storyApproved", "Story Approved"],
                    ["artApproved", "Art Approved"],
                    ["letteringApproved", "Lettering Approved"],
                    ["exportVerified", "Export Verified"],
                  ] as Array<[keyof EpisodeApprovals, string]>
                ).map(([key, lbl]) => (
                  <label key={key} className="pi-check-chip">
                    <input
                      type="checkbox"
                      checked={Boolean(approvals[key])}
                      onChange={(e) =>
                        onUpdateEpisode({
                          approvals: { ...approvals, [key]: e.target.checked },
                        })
                      }
                    />
                    {lbl}
                  </label>
                ))}
              </div>
            </div>

            {/* Add Comment */}
            <div className="pi-design-group">
              <div className="pi-label">Add Page-Level Comment</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
                <select className="pi-select" value={commentPanelId} onChange={(e) => setCommentPanelId(e.target.value)}>
                  {episode.panels.map((p, i) => (
                    <option key={p.id} value={p.id}>
                      P{String(i + 1).padStart(2, "0")} — {p.title}
                    </option>
                  ))}
                </select>
                <input className="pi-input" placeholder="Author name" value={commentAuthor} onChange={(e) => setCommentAuthor(e.target.value)} />
              </div>
              <textarea className="pi-textarea" rows={2} placeholder="Write feedback or revision note..." value={commentText} onChange={(e) => setCommentText(e.target.value)} />
              <button type="button" className="pi-btn pi-btn-primary pi-btn-sm" style={{ marginTop: 8 }} disabled={!commentText.trim()} onClick={handleAddComment}>
                <Plus size={14} /> Post Comment
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {comments.map((c) => {
                const pIdx = episode.panels.findIndex((p) => p.id === c.panelId);
                return (
                  <div key={c.id} className={`pi-style-card ${c.resolved ? "is-resolved-comment" : ""}`}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                      <span className="pi-mono" style={{ fontSize: 11, fontWeight: 700 }}>
                        {pIdx >= 0 ? `P${String(pIdx + 1).padStart(2, "0")}` : "General"} · {c.author}
                      </span>
                      <div style={{ display: "flex", gap: 5 }}>
                        <button
                          type="button"
                          className="pi-btn pi-btn-ghost pi-btn-sm"
                          onClick={() =>
                            onUpdateEpisode({
                              comments: comments.map((item) =>
                                item.id === c.id ? { ...item, resolved: !item.resolved } : item
                              ),
                            })
                          }
                        >
                          <Check size={13} /> {c.resolved ? "Reopen" : "Resolve"}
                        </button>
                        <button
                          type="button"
                          className="pi-icon-btn"
                          onClick={() =>
                            onUpdateEpisode({ comments: comments.filter((item) => item.id !== c.id) })
                          }
                        >
                          <Trash size={13} />
                        </button>
                      </div>
                    </div>
                    <p style={{ margin: "5px 0 0", fontSize: 13 }}>{c.text}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* VERSION HISTORY & REVISION COMPARISON */}
          <div className="pi-module pi-crop-frame">
            <div className="pi-module-head">
              <h2 className="pi-module-title">
                <ClockCounterClockwise size={18} className="pi-icon" />
                Version History &amp; Revision Diff ({snapshots.length})
              </h2>
              <span className="pi-tier-badge is-free pi-mono">LOCAL SNAPSHOTS</span>
            </div>

            <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
              <input
                className="pi-input"
                placeholder="Snapshot label (e.g. Before lettering pass)"
                value={snapshotLabel}
                onChange={(e) => setSnapshotLabel(e.target.value)}
              />
              <button type="button" className="pi-btn pi-btn-primary pi-btn-sm" onClick={handleSaveSnapshot}>
                Save Snapshot
              </button>
            </div>

            {snapshots.length === 0 ? (
              <p className="pi-muted">Save a snapshot before making major edits so you can compare revisions or restore anytime.</p>
            ) : (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 14 }}>
                  {snapshots.map((snap) => (
                    <div key={snap.id} className="pi-style-card">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <div>
                          <strong>{snap.label}</strong>
                          <div className="pi-mono pi-muted" style={{ fontSize: 11 }}>
                            {new Date(snap.createdAt).toLocaleString()} · {snap.panelCount} pages
                          </div>
                        </div>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            type="button"
                            className={`pi-btn pi-btn-sm ${compareSnapshot?.id === snap.id ? "pi-btn-primary" : "pi-btn-secondary"}`}
                            onClick={() => setCompareSnapId(snap.id)}
                          >
                            <GitDiff size={13} /> Compare
                          </button>
                          <button
                            type="button"
                            className="pi-btn pi-btn-ghost pi-btn-sm"
                            onClick={() => handleRestoreSnapshot(snap)}
                          >
                            <ArrowCounterClockwise size={13} /> Restore
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {compareSnapshot && (
                  <div className="pi-design-group" style={{ marginBottom: 0 }}>
                    <div className="pi-label">
                      <span>Revision Comparison: &ldquo;{compareSnapshot.label}&rdquo; → Current</span>
                      <span className="pi-mono pi-muted">
                        {compareSnapshot.panelCount} → {episode.panels.length} pages
                      </span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12.5 }}>
                      {episode.panels.map((cur, idx) => {
                        const prev = compareSnapshot.panels.find((p) => p.id === cur.id);
                        if (!prev) {
                          return (
                            <div key={cur.id} className="pi-audit-card is-pass">
                              <strong>+ Added P{idx + 1}:</strong> {cur.title}
                            </div>
                          );
                        }
                        const changedDialogue = prev.dialogue !== cur.dialogue;
                        const changedGap = prev.gutterPx !== cur.gutterPx;
                        if (!changedDialogue && !changedGap) return null;
                        return (
                          <div key={cur.id} className="pi-audit-card is-info">
                            <strong>Modified P{idx + 1} ({cur.title}):</strong>{" "}
                            {changedDialogue ? `Dialogue updated` : ""}
                            {changedDialogue && changedGap ? " · " : ""}
                            {changedGap ? `Gap ${prev.gutterPx}px → ${cur.gutterPx}px` : ""}
                          </div>
                        );
                      })}
                      {episode.panels.every((cur) => {
                        const prev = compareSnapshot.panels.find((p) => p.id === cur.id);
                        return prev && prev.dialogue === cur.dialogue && prev.gutterPx === cur.gutterPx;
                      }) &&
                        compareSnapshot.panelCount === episode.panels.length && (
                          <div className="pi-muted">
                            <CheckCircle size={14} className="pi-icon" /> Current episode matches this snapshot.
                          </div>
                        )}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 4: CREATOR BUSINESS (PRIVATE LEDGER, SUPPORT LINKS, ASSET LICENSES) */}
      {subTab === "business" && (
        <div className="pi-two-col-grid">
          {/* PRIVATE INCOME & EXPENSE LEDGER */}
          <div className="pi-module pi-crop-frame">
            <div className="pi-module-head">
              <h2 className="pi-module-title">
                <CurrencyDollar size={18} className="pi-icon" />
                Private Income &amp; Expense Log
              </h2>
              <button type="button" className="pi-btn pi-btn-ghost pi-btn-sm" onClick={handleExportLedgerCsv}>
                <DownloadSimple size={14} /> CSV
              </button>
            </div>

            <div className="pi-stat-strip" style={{ gridTemplateColumns: "repeat(3, 1fr)", marginBottom: 12 }}>
              <div className="pi-stat-box">
                <span className="pi-mono pi-stat-num" style={{ color: "#047857" }}>+${ledgerTotals.income.toFixed(0)}</span>
                <span className="pi-muted">Income</span>
              </div>
              <div className="pi-stat-box">
                <span className="pi-mono pi-stat-num" style={{ color: "var(--accent)" }}>-${ledgerTotals.expense.toFixed(0)}</span>
                <span className="pi-muted">Expenses</span>
              </div>
              <div className="pi-stat-box">
                <span className="pi-mono pi-stat-num">${ledgerTotals.net.toFixed(0)}</span>
                <span className="pi-muted">Net Balance</span>
              </div>
            </div>

            <div className="pi-design-group">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
                <select className="pi-select" value={ledType} onChange={(e) => setLedType(e.target.value as "income" | "expense")}>
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
                <input className="pi-input" placeholder="Category (e.g. Commissions, Fonts)" value={ledCat} onChange={(e) => setLedCat(e.target.value)} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 110px", gap: 8, marginBottom: 8 }}>
                <input className="pi-input" placeholder="Description..." value={ledDesc} onChange={(e) => setLedDesc(e.target.value)} />
                <input className="pi-input pi-mono" type="number" min={0} step="0.01" placeholder="$0.00" value={ledAmt} onChange={(e) => setLedAmt(e.target.value)} />
              </div>
              <button type="button" className="pi-btn pi-btn-primary pi-btn-sm" onClick={handleAddLedger}>
                <Plus size={14} /> Add Entry
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 7, maxHeight: 240, overflowY: "auto" }}>
              {ledger.map((item) => (
                <div key={item.id} className="pi-converted-row" style={{ justifyContent: "space-between" }}>
                  <div>
                    <strong style={{ fontSize: 13 }}>{item.description}</strong>
                    <div className="pi-mono pi-muted" style={{ fontSize: 11 }}>{item.date} · {item.category}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span className="pi-mono" style={{ fontWeight: 800, color: item.type === "income" ? "#047857" : "var(--accent)" }}>
                      {item.type === "income" ? "+" : "-"}${item.amount.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      className="pi-icon-btn"
                      onClick={() => onUpdateWorkspace({ ledger: ledger.filter((l) => l.id !== item.id) })}
                    >
                      <Trash size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pi-muted pi-mono" style={{ marginTop: 10, fontSize: 11 }}>
              <ShieldCheck size={13} className="pi-icon" /> Stored privately in your browser only. Never uploaded.
            </div>
          </div>

          {/* SUPPORT LINKS & ASSET LICENSES */}
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div className="pi-module pi-crop-frame">
              <div className="pi-module-head">
                <h2 className="pi-module-title">
                  <LinkSimple size={18} className="pi-icon" />
                  Commission &amp; Support Links
                </h2>
                <span className="pi-tier-badge is-free pi-mono">QUICK COPY</span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
                <input className="pi-input" placeholder="Label (e.g. Ko-fi, VGen)" value={supLabel} onChange={(e) => setSupLabel(e.target.value)} />
                <select className="pi-select" value={supKind} onChange={(e) => setSupKind(e.target.value as SupportLinkItem["kind"])}>
                  <option value="Tip Jar">Tip Jar</option>
                  <option value="Commission">Commission</option>
                  <option value="Shop">Shop</option>
                  <option value="Portfolio">Portfolio</option>
                </select>
              </div>
              <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
                <input className="pi-input" placeholder="https://..." value={supUrl} onChange={(e) => setSupUrl(e.target.value)} />
                <button type="button" className="pi-btn pi-btn-primary pi-btn-sm" onClick={handleAddSupportLink}>
                  <Plus size={14} /> Add
                </button>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {supportLinks.map((lnk) => (
                  <div key={lnk.id} className="pi-converted-row" style={{ justifyContent: "space-between" }}>
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ fontSize: 13 }}>{lnk.label}</strong>{" "}
                      <span className="pi-mono pi-dest-cat">{lnk.kind}</span>
                      <div className="pi-mono pi-muted" style={{ fontSize: 11, overflow: "hidden", textOverflow: "ellipsis" }}>{lnk.url}</div>
                    </div>
                    <div style={{ display: "flex", gap: 5 }}>
                      <button
                        type="button"
                        className="pi-icon-btn"
                        title="Copy link"
                        onClick={() => {
                          void navigator.clipboard.writeText(lnk.url);
                          notify(`Copied "${lnk.label}" URL.`);
                        }}
                      >
                        <Copy size={13} />
                      </button>
                      <button
                        type="button"
                        className="pi-icon-btn"
                        onClick={() =>
                          onUpdateWorkspace({ supportLinks: supportLinks.filter((s) => s.id !== lnk.id) })
                        }
                      >
                        <Trash size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pi-module pi-crop-frame">
              <div className="pi-module-head">
                <h2 className="pi-module-title">
                  <ShieldCheck size={18} className="pi-icon" />
                  Credits &amp; Asset Licenses Log
                </h2>
                <span className="pi-mono pi-muted" style={{ fontSize: 11.5 }}>{assetLicenses.length} RECORDS</span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
                <input className="pi-input" placeholder="Font / brush / 3D asset name" value={licName} onChange={(e) => setLicName(e.target.value)} />
                <input className="pi-input" placeholder="Creator or marketplace" value={licSource} onChange={(e) => setLicSource(e.target.value)} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
                <input className="pi-input" placeholder="License type (OFL, Commercial...)" value={licType} onChange={(e) => setLicType(e.target.value)} />
                <input className="pi-input" placeholder="Attribution notes..." value={licNotes} onChange={(e) => setLicNotes(e.target.value)} />
              </div>
              <button type="button" className="pi-btn pi-btn-secondary pi-btn-sm" style={{ marginBottom: 12 }} onClick={handleAddLicense}>
                <Plus size={14} /> Record Asset License
              </button>

              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {assetLicenses.map((lic) => (
                  <div key={lic.id} className="pi-style-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <strong style={{ fontSize: 13 }}>{lic.assetName}</strong>
                      <button
                        type="button"
                        className="pi-icon-btn"
                        onClick={() =>
                          onUpdateWorkspace({
                            assetLicenses: assetLicenses.filter((a) => a.id !== lic.id),
                          })
                        }
                      >
                        <Trash size={13} />
                      </button>
                    </div>
                    <div className="pi-mono pi-muted" style={{ fontSize: 11 }}>
                      {lic.creatorOrSource} · {lic.licenseType}
                    </div>
                    {lic.notes && <div className="pi-muted" style={{ fontSize: 12, marginTop: 2 }}>{lic.notes}</div>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
