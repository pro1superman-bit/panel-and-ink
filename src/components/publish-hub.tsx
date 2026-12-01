"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowSquareOut,
  CalendarBlank,
  Check,
  CheckCircle,
  Copy,
  DownloadSimple,
  ImageSquare,
  ListChecks,
  Plus,
  Scissors,
  ShareNetwork,
  WarningCircle,
} from "@phosphor-icons/react";
import {
  DESTINATIONS,
  PROMO_FORMATS,
  generateDestinationExport,
  renderPromoCard,
  slugify,
  type DestinationExportResult,
  type PromoFormat,
} from "@/lib/comic-engine";
import type {
  ChecklistItem,
  ComicProject,
  DestinationId,
  EpisodeItem,
  ExportPreset,
} from "@/lib/workspace-store";

interface PublishHubProps {
  project: ComicProject;
  episode: EpisodeItem;
  imageMap: Record<string, string>;
  drawingMap: Record<string, string>;
  exportPreset: ExportPreset;
  accentHex: string;
  onUpdateEpisode: (patch: Partial<EpisodeItem>) => void;
  onOpenUpgrade: (feature?: string) => void;
}

function formatIcsUtc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function triggerDownload(url: string, filename: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function PublishHub({
  project,
  episode,
  imageMap,
  drawingMap,
  exportPreset,
  accentHex,
  onUpdateEpisode,
  onOpenUpgrade,
}: PublishHubProps) {
  const selectedDestinations = episode.releasePlan.destinations;
  const [cutOffsetPx, setCutOffsetPx] = useState(0);
  const [customSliceHeight, setCustomSliceHeight] = useState(1280);
  const [busyMessage, setBusyMessage] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, DestinationExportResult>>({});
  const [activeResultTab, setActiveResultTab] = useState<DestinationId>("webtoon");
  const [exportSuccessPulse, setExportSuccessPulse] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [copiedCaption, setCopiedCaption] = useState(false);

  // Promo card studio state
  const [promoPanelId, setPromoPanelId] = useState<string>(episode.panels[0]?.id || "");
  const [promoFormat, setPromoFormat] = useState<PromoFormat>("portrait");
  const [promoCrop, setPromoCrop] = useState<"top" | "center" | "bottom">("center");
  const [promoHeadline, setPromoHeadline] = useState<string>(episode.title);
  const [promoCta, setPromoCta] = useState<string>("New episode out now — read the full scroll");
  const [promoPreviewUrl, setPromoPreviewUrl] = useState<string>("");

  // Checklist custom item
  const [newCheckText, setNewCheckText] = useState("");
  const [countdownText, setCountdownText] = useState("");

  useEffect(() => {
    if (!episode.panels.some((p) => p.id === promoPanelId) && episode.panels[0]) {
      setPromoPanelId(episode.panels[0].id);
    }
    setPromoHeadline(episode.title);
  }, [episode.id, episode.title, episode.panels, promoPanelId]);

  // Live promo card preview
  useEffect(() => {
    const idx = Math.max(
      0,
      episode.panels.findIndex((p) => p.id === promoPanelId)
    );
    const panel = episode.panels[idx] || episode.panels[0];
    if (!panel) return;
    let cancelled = false;
    void renderPromoCard({
      format: promoFormat,
      panel,
      panelIndex: idx,
      customSrc: imageMap[panel.id],
      drawingSrc: drawingMap[panel.id],
      focalCrop: promoCrop,
      seriesTitle: project.title,
      episodeLabel: episode.number,
      headline: promoHeadline,
      ctaLine: promoCta,
      handle: episode.releasePlan.creatorHandle || project.creatorHandle,
      accentHex,
    }).then((url) => {
      if (!cancelled) setPromoPreviewUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [
    promoFormat,
    promoCrop,
    promoPanelId,
    promoHeadline,
    promoCta,
    episode.panels,
    episode.number,
    episode.releasePlan.creatorHandle,
    project.title,
    project.creatorHandle,
    imageMap,
    drawingMap,
    accentHex,
  ]);

  // Countdown timer
  useEffect(() => {
    const tick = () => {
      const { scheduledDate, scheduledTime } = episode.releasePlan;
      if (!scheduledDate || !scheduledTime) {
        setCountdownText("Set a release date and time.");
        return;
      }
      const target = new Date(`${scheduledDate}T${scheduledTime}:00`);
      const diff = target.getTime() - Date.now();
      if (Number.isNaN(diff) || diff <= 0) {
        setCountdownText("Release time reached — ready to upload.");
        return;
      }
      const mins = Math.floor(diff / 60000);
      setCountdownText(
        `Drops in ${Math.floor(mins / 1440)}d ${Math.floor((mins % 1440) / 60)}h ${mins % 60}m`
      );
    };
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, [episode.releasePlan]);

  const toggleDestination = (id: DestinationId) => {
    const exists = selectedDestinations.includes(id);
    const next = exists
      ? selectedDestinations.filter((d) => d !== id)
      : [...selectedDestinations, id];
    if (next.length === 0) return; // keep at least one selected
    onUpdateEpisode({
      releasePlan: { ...episode.releasePlan, destinations: next },
    });
  };

  const handleGenerateAll = async () => {
    const targets = DESTINATIONS.filter((d) => selectedDestinations.includes(d.id));
    if (targets.length === 0) return;
    setStatusNotice(null);
    setExportSuccessPulse(false);
    const nextResults: Record<string, DestinationExportResult> = {};

    try {
      for (let i = 0; i < targets.length; i++) {
        const dest = targets[i];
        setBusyMessage(`Preparing ${dest.name} (${i + 1}/${targets.length})...`);
        const res = await generateDestinationExport(
          dest,
          project.title,
          episode,
          imageMap,
          exportPreset,
          {
            customSliceHeight: dest.id === "webtoon" ? Math.min(1280, customSliceHeight) : customSliceHeight,
            firstCutOffsetPx: cutOffsetPx,
            drawingMap,
            onProgress: setBusyMessage,
          }
        );
        nextResults[dest.id] = res;
      }
      setResults(nextResults);
      setActiveResultTab(targets[0].id);
      setExportSuccessPulse(true);
      setTimeout(() => setExportSuccessPulse(false), 2400);
      setStatusNotice(
        `Generated separate previews & files for ${targets.length} destination${targets.length === 1 ? "" : "s"} locally in your browser.`
      );
    } finally {
      setBusyMessage(null);
    }
  };

  const handleDownloadDestination = (res: DestinationExportResult) => {
    res.items.forEach((item, idx) => {
      setTimeout(() => triggerDownload(item.dataUrl, item.filename), idx * 180);
    });
    if (res.contactSheet) {
      setTimeout(
        () => triggerDownload(res.contactSheet!.dataUrl, res.contactSheet!.filename),
        res.items.length * 180 + 180
      );
    }
    if (exportPreset.includeSettingsJson) {
      const blob = new Blob(
        [
          JSON.stringify(
            {
              project: project.title,
              episode: `${episode.number} — ${episode.title}`,
              destination: res.destination.name,
              exportPreset: exportPreset.name,
              files: res.items.map((i) => ({
                filename: i.filename,
                width: i.width,
                height: i.height,
                sizeKb: i.sizeKb,
              })),
            },
            null,
            2
          ),
        ],
        { type: "application/json" }
      );
      const url = URL.createObjectURL(blob);
      setTimeout(() => {
        triggerDownload(url, `${slugify(`${episode.number}-${res.destination.id}`)}-manifest.json`);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }, res.items.length * 180 + 360);
    }
  };

  const handleOpenDashboard = async (url: string, name: string) => {
    try {
      await navigator.clipboard.writeText(episode.releasePlan.caption);
    } catch {
      // ignore clipboard errors
    }
    window.open(url, "_blank", "noopener,noreferrer");
    setStatusNotice(`Copied launch caption and opened ${name} upload dashboard in a new tab.`);
  };

  const handleDownloadIcs = () => {
    const { scheduledDate, scheduledTime, caption } = episode.releasePlan;
    if (!scheduledDate || !scheduledTime) return;
    const start = new Date(`${scheduledDate}T${scheduledTime}:00`);
    if (Number.isNaN(start.getTime())) return;
    const end = new Date(start.getTime() + 30 * 60000);
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "BEGIN:VEVENT",
      `DTSTART:${formatIcsUtc(start)}`,
      `DTEND:${formatIcsUtc(end)}`,
      `SUMMARY:Publish ${project.title} — ${episode.number} ${episode.title}`,
      `DESCRIPTION:${caption}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    triggerDownload(url, `${slugify(`${project.title}-${episode.number}`)}-release.ics`);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatusNotice("Downloaded .ics calendar reminder.");
  };

  const toggleCheck = (id: string) => {
    onUpdateEpisode({
      checklist: episode.checklist.map((c) => (c.id === id ? { ...c, done: !c.done } : c)),
    });
  };

  const addChecklistItem = () => {
    const label = newCheckText.trim();
    if (!label) return;
    const item: ChecklistItem = {
      id: `chk-${Date.now()}`,
      label,
      done: false,
      category: "publish",
    };
    onUpdateEpisode({ checklist: [...episode.checklist, item] });
    setNewCheckText("");
  };

  const completedChecks = useMemo(
    () => episode.checklist.filter((c) => c.done).length,
    [episode.checklist]
  );

  const generatedKeys = Object.keys(results) as DestinationId[];
  const activeResult = results[activeResultTab] || (generatedKeys[0] ? results[generatedKeys[0]] : null);

  return (
    <section className="pi-view-section">
      <div className="pi-view-header">
        <div>
          <div className="pi-kicker pi-mono">
            MULTI-DESTINATION PUBLISHING · <span className="pi-tier-badge is-free">FREE LOCAL EXPORTS</span>
          </div>
          <h1 className="pi-view-title">
            Prepare {episode.number} — {episode.title} for every platform at once.
          </h1>
          <p className="pi-muted" style={{ margin: "6px 0 0", maxWidth: "70ch" }}>
            Select your target platforms below to inspect required dimensions and file rules, then
            generate separate previews and spec-compliant downloads locally in your browser. Panel
            &amp; Ink does not pretend to auto-publish — upload links open each platform&apos;s
            official dashboard.
          </p>
        </div>
        <button
          type="button"
          className="pi-btn pi-btn-ghost pi-btn-sm"
          onClick={() => onOpenUpgrade("Direct Platform Auto-Publishing APIs")}
        >
          <ShareNetwork size={15} className="pi-icon" />
          Direct Auto-Publish <span className="pi-tier-badge is-planned pi-mono">PLANNED</span>
        </button>
      </div>

      {/* STEP 1: DESTINATION SELECTOR & RULES */}
      <div className="pi-module pi-crop-frame" style={{ marginBottom: 20 }}>
        <div className="pi-module-head">
          <h2 className="pi-module-title">
            <Scissors size={18} className="pi-icon" />
            1. Choose Destinations ({selectedDestinations.length} selected)
          </h2>
          <span className="pi-mono pi-muted" style={{ fontSize: 12 }}>
            PRESET: {exportPreset.name.toUpperCase()}
          </span>
        </div>

        <div className="pi-dest-grid">
          {DESTINATIONS.map((dest) => {
            const isSelected = selectedDestinations.includes(dest.id);
            return (
              <div
                key={dest.id}
                className={`pi-dest-card ${isSelected ? "is-selected" : ""}`}
                onClick={() => toggleDestination(dest.id)}
                role="checkbox"
                aria-checked={isSelected}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleDestination(dest.id);
                  }
                }}
              >
                <div className="pi-dest-card-top">
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span className={`pi-dest-checkbox ${isSelected ? "is-checked" : ""}`}>
                      {isSelected && <Check size={12} weight="bold" />}
                    </span>
                    <strong>{dest.name}</strong>
                  </div>
                  <span className="pi-mono pi-dest-cat">{dest.category}</span>
                </div>
                <div className="pi-mono pi-dest-specs">
                  {dest.aspectNote} · {dest.formatsLabel}
                </div>
                <p className="pi-muted" style={{ margin: "6px 0 8px", fontSize: 12.5 }}>
                  {dest.rulesSummary}
                </p>
                <div className="pi-dest-support pi-mono">{dest.supportStatus}</div>
              </div>
            );
          })}
        </div>

        {/* Slicing fine-tuning + Generate Button */}
        <div className="pi-generate-bar">
          <div className="pi-generate-sliders">
            <div>
              <label className="pi-label">
                <span>Vertical Slice Max Height</span>
                <span className="pi-mono">{customSliceHeight}px</span>
              </label>
              <input
                type="range"
                min={800}
                max={1600}
                step={20}
                value={customSliceHeight}
                onChange={(e) => setCustomSliceHeight(Number(e.target.value))}
                style={{ width: "100%", accentColor: "var(--accent)" }}
              />
            </div>
            <div>
              <label className="pi-label">
                <span>First Cut Boundary Shift</span>
                <span className="pi-mono">{cutOffsetPx}px</span>
              </label>
              <input
                type="range"
                min={-200}
                max={200}
                step={10}
                value={cutOffsetPx}
                onChange={(e) => setCutOffsetPx(Number(e.target.value))}
                style={{ width: "100%", accentColor: "var(--accent)" }}
              />
            </div>
          </div>

          <button
            type="button"
            className="pi-btn pi-btn-primary"
            disabled={Boolean(busyMessage) || selectedDestinations.length === 0}
            onClick={() => void handleGenerateAll()}
          >
            {exportSuccessPulse ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="pi-ink-check" aria-hidden="true">
                <path d="M4 12.5L9.5 18L20 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <Scissors size={16} className="pi-icon" />
            )}
            {busyMessage || `Generate Previews & Exports (${selectedDestinations.length})`}
          </button>
        </div>

        {statusNotice && (
          <div className="pi-notice" role="status">
            {statusNotice}
          </div>
        )}
      </div>

      {/* STEP 2: SEPARATE PREVIEWS & EXPORTS PER DESTINATION */}
      {generatedKeys.length > 0 && activeResult && (
        <div className="pi-module pi-crop-frame" style={{ marginBottom: 20 }}>
          <div className="pi-module-head">
            <h2 className="pi-module-title">
              <CheckCircle size={18} className="pi-icon" />
              2. Per-Destination Previews &amp; Downloads
            </h2>
            <div className="pi-chip-row">
              {generatedKeys.map((destId) => {
                const r = results[destId];
                return (
                  <button
                    key={destId}
                    type="button"
                    className={`pi-dest-chip ${activeResult.destination.id === destId ? "is-selected" : ""}`}
                    onClick={() => setActiveResultTab(destId)}
                  >
                    {r.destination.name} ({r.items.length})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pi-dest-result-bar">
            <div>
              <strong>{activeResult.destination.name}</strong>
              <div className="pi-mono pi-muted" style={{ fontSize: 12 }}>
                {activeResult.items.length} file{activeResult.items.length === 1 ? "" : "s"} ·{" "}
                {activeResult.totalKb} KB total · {activeResult.destination.supportStatus}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                className="pi-btn pi-btn-primary pi-btn-sm"
                onClick={() => handleDownloadDestination(activeResult)}
              >
                <DownloadSimple size={15} className="pi-icon" />
                Download {activeResult.destination.name} Package
              </button>
              {activeResult.contactSheet && (
                <button
                  type="button"
                  className="pi-btn pi-btn-secondary pi-btn-sm"
                  onClick={() =>
                    triggerDownload(
                      activeResult.contactSheet!.dataUrl,
                      activeResult.contactSheet!.filename
                    )
                  }
                >
                  Contact Sheet PNG
                </button>
              )}
              {activeResult.destination.dashboardUrl && (
                <button
                  type="button"
                  className="pi-btn pi-btn-ghost pi-btn-sm"
                  onClick={() =>
                    void handleOpenDashboard(
                      activeResult.destination.dashboardUrl!,
                      activeResult.destination.name
                    )
                  }
                >
                  <ArrowSquareOut size={15} className="pi-icon" />
                  Open {activeResult.destination.name} Upload
                </button>
              )}
            </div>
          </div>

          {activeResult.warnings.length > 0 && (
            <div className="pi-notice is-vermilion" role="alert" style={{ marginBottom: 12 }}>
              <strong style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <WarningCircle size={15} className="pi-icon" /> Export Quality Notices:
              </strong>
              <ul style={{ margin: "6px 0 0 18px", padding: 0 }}>
                {activeResult.warnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="pi-export-preview-grid">
            {activeResult.items.map((item) => (
              <div
                key={item.filename}
                className={`pi-slice-card ${item.crossesPanelNumber || item.exceedsLimit ? "is-warning" : ""}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.previewUrl} alt={item.filename} />
                <div className="pi-mono" style={{ fontSize: 11, fontWeight: 700, marginBottom: 2 }}>
                  #{String(item.index).padStart(2, "0")} · {item.width}×{item.height}px · {item.sizeKb} KB
                </div>
                <div className="pi-muted" style={{ fontSize: 11.5, marginBottom: 6, wordBreak: "break-all" }}>
                  {item.filename}
                </div>
                {item.crossesPanelNumber && (
                  <div className="pi-mono" style={{ fontSize: 10.5, color: "var(--accent)", marginBottom: 6 }}>
                    Cut crosses Page {item.crossesPanelNumber}
                  </div>
                )}
                <button
                  type="button"
                  className="pi-btn pi-btn-secondary pi-btn-sm"
                  style={{ width: "100%" }}
                  onClick={() => triggerDownload(item.dataUrl, item.filename)}
                >
                  <DownloadSimple size={14} className="pi-icon" />
                  Save File
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STEP 3: PROMO CARD GENERATOR + RELEASE CHECKLIST & SCHEDULER */}
      <div className="pi-two-col-grid">
        {/* PROMO CARD STUDIO */}
        <div className="pi-module pi-crop-frame">
          <div className="pi-module-head">
            <h2 className="pi-module-title">
              <ImageSquare size={18} className="pi-icon" />
              Promotional Card Studio
            </h2>
            <span className="pi-tier-badge is-free pi-mono">FREE</span>
          </div>

          <div className="pi-field">
            <label className="pi-label">Card Format</label>
            <div className="pi-chip-row">
              {(Object.keys(PROMO_FORMATS) as PromoFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  className={`pi-dest-chip ${promoFormat === fmt ? "is-selected" : ""}`}
                  onClick={() => setPromoFormat(fmt)}
                >
                  {PROMO_FORMATS[fmt].label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 8, marginBottom: 11, alignItems: "end" }}>
            <div>
              <label className="pi-label" htmlFor="promo-panel-select">Featured Episode Panel</label>
              <select
                id="promo-panel-select"
                className="pi-select"
                value={promoPanelId}
                onChange={(e) => setPromoPanelId(e.target.value)}
              >
                {episode.panels.map((p, i) => (
                  <option key={p.id} value={p.id}>
                    Page {String(i + 1).padStart(2, "0")} — {p.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="pi-label">Teaser Crop</label>
              <div className="pi-segmented">
                {(["top", "center", "bottom"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={promoCrop === c ? "is-active" : ""}
                    onClick={() => setPromoCrop(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pi-field">
            <label className="pi-label">Card Headline</label>
            <input
              className="pi-input"
              value={promoHeadline}
              onChange={(e) => setPromoHeadline(e.target.value)}
            />
          </div>

          <div className="pi-field">
            <label className="pi-label">Call-to-Action Line</label>
            <input
              className="pi-input"
              value={promoCta}
              onChange={(e) => setPromoCta(e.target.value)}
            />
          </div>

          {promoPreviewUrl && (
            <div className="pi-promo-preview-box">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={promoPreviewUrl} alt="Promotional card preview" />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10, gap: 8, flexWrap: "wrap" }}>
                <span className="pi-mono pi-muted" style={{ fontSize: 11.5 }}>
                  {PROMO_FORMATS[promoFormat].note} · PNG
                </span>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="pi-btn pi-btn-secondary pi-btn-sm"
                    onClick={() => {
                      const draft = {
                        id: `promo-${Date.now()}`,
                        title: promoHeadline || episode.title,
                        platform: PROMO_FORMATS[promoFormat].label,
                        caption: episode.releasePlan.caption,
                        format: promoFormat,
                        focalCrop: promoCrop,
                        panelId: promoPanelId,
                        updatedAt: new Date().toISOString(),
                      };
                      onUpdateEpisode({ promoDrafts: [draft, ...(episode.promoDrafts || [])] });
                      setStatusNotice("Saved promo draft locally for manual posting.");
                    }}
                  >
                    Save Draft
                  </button>
                  <button
                    type="button"
                    className="pi-btn pi-btn-primary pi-btn-sm"
                    onClick={() =>
                      triggerDownload(
                        promoPreviewUrl,
                        `${slugify(`${project.title}-${episode.number}`)}-promo-${promoFormat}.png`
                      )
                    }
                  >
                    <DownloadSimple size={15} className="pi-icon" />
                    Download PNG
                  </button>
                </div>
              </div>
            </div>
          )}

          {(episode.promoDrafts || []).length > 0 && (
            <div className="pi-design-group" style={{ marginTop: 12, marginBottom: 0 }}>
              <div className="pi-label">
                <span>Saved Promo Drafts ({(episode.promoDrafts || []).length})</span>
                <span className="pi-mono pi-muted">Manual posting only</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {(episode.promoDrafts || []).map((d) => (
                  <div key={d.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, fontSize: 12.5 }}>
                    <span><strong>{d.title}</strong> · {d.platform}</span>
                    <button
                      type="button"
                      className="pi-btn pi-btn-ghost pi-btn-sm"
                      onClick={() => {
                        setPromoFormat(d.format);
                        setPromoCrop(d.focalCrop);
                        setPromoPanelId(d.panelId);
                        setPromoHeadline(d.title);
                        setStatusNotice(`Loaded promo draft "${d.title}".`);
                      }}
                    >
                      Load
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RELEASE CHECKLIST & SCHEDULER */}
        <div className="pi-module pi-crop-frame">
          <div className="pi-module-head">
            <h2 className="pi-module-title">
              <ListChecks size={18} className="pi-icon" />
              Release Checklist &amp; Schedule
            </h2>
            <span className="pi-mono pi-muted" style={{ fontSize: 12 }}>
              {completedChecks}/{episode.checklist.length} DONE
            </span>
          </div>

          <div className="pi-playhead-track" style={{ marginBottom: 14 }}>
            <div
              className="pi-playhead-fill"
              style={{
                width: `${Math.round((completedChecks / Math.max(1, episode.checklist.length)) * 100)}%`,
              }}
            />
          </div>

          <div className="pi-checklist">
            {episode.checklist.map((item) => (
              <label key={item.id} className={`pi-checklist-row ${item.done ? "is-done" : ""}`}>
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() => toggleCheck(item.id)}
                />
                <span>{item.label}</span>
                <span className="pi-mono pi-check-cat">{item.category}</span>
              </label>
            ))}
          </div>

          <div style={{ display: "flex", gap: 6, margin: "12px 0 16px" }}>
            <input
              className="pi-input"
              placeholder="Add custom release step..."
              value={newCheckText}
              onChange={(e) => setNewCheckText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") addChecklistItem();
              }}
            />
            <button type="button" className="pi-btn pi-btn-secondary pi-btn-sm" onClick={addChecklistItem}>
              <Plus size={14} /> Add
            </button>
          </div>

          <div className="pi-design-group">
            <div className="pi-label">
              <span>Target Release Date &amp; Time</span>
              <span className="pi-mono pi-muted">Local reminder (.ics)</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
              <input
                type="date"
                className="pi-input pi-mono"
                value={episode.releasePlan.scheduledDate}
                onChange={(e) =>
                  onUpdateEpisode({
                    releasePlan: { ...episode.releasePlan, scheduledDate: e.target.value },
                  })
                }
              />
              <input
                type="time"
                className="pi-input pi-mono"
                value={episode.releasePlan.scheduledTime}
                onChange={(e) =>
                  onUpdateEpisode({
                    releasePlan: { ...episode.releasePlan, scheduledTime: e.target.value },
                  })
                }
              />
            </div>
            <div className="pi-countdown-pill pi-mono">{countdownText}</div>
            <button
              type="button"
              className="pi-btn pi-btn-secondary pi-btn-sm"
              style={{ width: "100%", marginTop: 8 }}
              onClick={handleDownloadIcs}
            >
              <CalendarBlank size={15} className="pi-icon" />
              Download Calendar Reminder (.ics)
            </button>
          </div>

          <div className="pi-field" style={{ marginBottom: 8 }}>
            <label className="pi-label">
              <span>Launch Caption</span>
              <span className="pi-mono pi-muted">{episode.releasePlan.caption.length} / 280</span>
            </label>
            <textarea
              className="pi-textarea"
              rows={2}
              value={episode.releasePlan.caption}
              onChange={(e) =>
                onUpdateEpisode({
                  releasePlan: { ...episode.releasePlan, caption: e.target.value },
                })
              }
            />
          </div>

          <button
            type="button"
            className="pi-btn pi-btn-secondary pi-btn-sm"
            onClick={async () => {
              await navigator.clipboard.writeText(episode.releasePlan.caption);
              setCopiedCaption(true);
              setTimeout(() => setCopiedCaption(false), 1600);
            }}
          >
            {copiedCaption ? <Check size={15} /> : <Copy size={15} />}
            {copiedCaption ? "Copied Caption" : "Copy Caption"}
          </button>
        </div>
      </div>
    </section>
  );
}
