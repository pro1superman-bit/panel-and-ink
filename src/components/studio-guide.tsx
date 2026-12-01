"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  MagnifyingGlass,
  X,
} from "@phosphor-icons/react";
import type { UiStrings } from "@/lib/i18n";

export interface GuideAction {
  tab: "home" | "studio" | "publish" | "tools" | "customize" | "pricing";
  stageMode?: "phone" | "single" | "draw" | "script";
  inspectorTab?: "design" | "styles" | "quality";
}

interface GuideEntry {
  id: string;
  category: "Drawing" | "Studio" | "Publishing" | "Customize" | "Tools & Privacy";
  title: string;
  steps: string[];
  tip: string;
  actionLabel: string;
  action: GuideAction;
}

const GUIDE_ENTRIES: GuideEntry[] = [
  {
    id: "g-must-know",
    category: "Tools & Privacy",
    title: "Essential Things Every Creator Should Know",
    steps: [
      "100% Local Processing: Your art, stylus ink, slices, promo cards, and PDFs are processed in your browser—originals on your computer are never overwritten or uploaded.",
      "Back Up Regularly: Browser storage (localStorage/IndexedDB) is private to this device and clears if you wipe browser data. Export a portable .json backup in Tools anytime.",
      "Honest Status Labels: Every active tool in the workspace is Free with no card or sign-in required. Cloud sync, live team review links, and direct partner auto-publishing are clearly labeled Planned.",
      "File Limits & Compatibility: Accepts PNG/JPEG/WebP (12 MB studio, 20 MB converter), supports Apple Pencil/stylus pressure, LTR & RTL Manga reading, 4 Lighting modes, 6 Languages, and works in Safari, Chrome, Edge, and Firefox.",
    ],
    tip: "Click Tools anytime to export a .json backup, check offline status, or inspect the redacted operational log.",
    actionLabel: "Open Tools & Backups",
    action: { tab: "tools" },
  },
  {
    id: "g-stylus",
    category: "Drawing",
    title: "Draw & Ink with Stylus, Mouse, or Touch",
    steps: [
      "Open Studio and switch the center Live Stage to Draw / Ink.",
      "Select the Sketch Layer with the Pencil tool to rough out poses in non-exporting blue pencil.",
      "Switch to the Ink Layer and pick G-Pen, Marker, Shade, Ruler, Box, or Speech Oval.",
      "Enable Stylus Pressure for Apple Pencil or Wacom tablets, and click Save Ink Layer—your strokes appear live on Phone Scroll, Slices, and PDFs.",
    ],
    tip: "Toggle the Eye icon anytime to hide your blue sketch layer while checking clean inks.",
    actionLabel: "Open Draw / Ink Studio",
    action: { tab: "studio", stageMode: "draw" },
  },
  {
    id: "g-organize",
    category: "Studio",
    title: "Organize Projects, Episodes, Scenes & Script",
    steps: [
      "Use the top Project & Episode bar to switch series or click + to create a new project or episode.",
      "Assign Scene names to pages in the Style inspector, then filter your page list by scene.",
      "Switch the Live Stage to Script & Notes to edit dialogue, speakers, and director notes across the whole episode at once.",
    ],
    tip: "Press Cmd+Z (Mac) or Ctrl+Z (Windows) anytime to undo panel ordering or spacing edits.",
    actionLabel: "Open Script & Notes",
    action: { tab: "studio", stageMode: "script" },
  },
  {
    id: "g-quality",
    category: "Studio",
    title: "Check Phone Readability & WCAG Contrast",
    steps: [
      "Toggle Small-text guide and Gap rhythm guide above the 375px phone preview for gentle inline hints.",
      "Open the Check tab in the right inspector for a live audit of rendered phone font size, WCAG contrast ratios, and imported artwork resolution.",
    ],
    tip: "Suggestions never auto-edit your art—you stay in complete control of every tweak.",
    actionLabel: "Open Quality Check",
    action: { tab: "studio", stageMode: "phone", inspectorTab: "quality" },
  },
  {
    id: "g-publish",
    category: "Publishing",
    title: "Publish to Multiple Destinations & Build Promo Cards",
    steps: [
      "Open Publish and check any combination of WEBTOON, Tapas, GlobalComix, Instagram 4:5, X/Bluesky, and Reader PDF.",
      "Review each platform's required dimensions and file limits, then click Generate Previews & Exports.",
      "Inspect separate preview tabs per platform, download your packages, generate a 4:5 / 16:9 / 1:1 Promo Card, and check off your Release Checklist.",
    ],
    tip: "Platform upload buttons copy your launch caption first and open the official dashboard cleanly.",
    actionLabel: "Open Publish Hub",
    action: { tab: "publish" },
  },
  {
    id: "g-custom",
    category: "Customize",
    title: "Customize Colors, Studio Lighting, Language & Styles",
    steps: [
      "Open Customize to switch Studio Lighting (Daylight, Warm Desk Lamp, Studio Dim, Midnight Ink).",
      "Use the custom hex color pickers to choose any accent, paper surface, or ink color with live WCAG contrast feedback.",
      "Switch between 6 languages in the top bar or Customize, and save reusable Page Style Presets to apply across an entire episode.",
    ],
    tip: "Hit Reset All Customizations anytime to return to the classic Bristol drafting table.",
    actionLabel: "Open Customize",
    action: { tab: "customize" },
  },
  {
    id: "g-tools",
    category: "Tools & Privacy",
    title: "Compress Images, Bundle PDFs & Back Up Projects",
    steps: [
      "Open Tools to convert PNG, JPEG, or WebP files by quality % or Target KB, or bundle pages into a multi-page PDF.",
      "Export a full .json Project Backup to archive all projects, scripts, checklists, and styles safely.",
      "Review the Security & Privacy card to see how magic-byte validation and local IndexedDB storage protect your originals.",
    ],
    tip: "Click Clear & Revoke Links in the converter when done to free temporary browser memory.",
    actionLabel: "Open Tools & Backup",
    action: { tab: "tools" },
  },
];

export function StudioGuide({
  open,
  onClose,
  onNavigate,
  t,
}: {
  open: boolean;
  onClose: () => void;
  onNavigate: (action: GuideAction) => void;
  t: UiStrings;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GUIDE_ENTRIES.filter((entry) => {
      if (category !== "All" && entry.category !== category) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q) ||
        entry.tip.toLowerCase().includes(q) ||
        entry.steps.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [query, category]);

  if (!open) return null;

  return (
    <div className="pi-drawer-overlay" role="dialog" aria-modal="true" aria-label={t.guideTitle}>
      <div className="pi-drawer-panel pi-crop-frame">
        <div className="pi-drawer-head">
          <div>
            <div className="pi-kicker pi-mono" style={{ marginBottom: 2 }}>
              <BookOpen size={14} className="pi-icon" />
              INTERACTIVE MANUAL &amp; SHORTCUTS
            </div>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>{t.guideTitle}</h2>
          </div>
          <button type="button" className="pi-icon-btn" aria-label="Close guide" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="pi-guide-search">
          <MagnifyingGlass size={16} className="pi-icon" />
          <input
            className="pi-input"
            placeholder={t.guideSearchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </div>

        <div className="pi-chip-row" style={{ marginBottom: 14 }}>
          {["All", "Drawing", "Studio", "Publishing", "Customize", "Tools & Privacy"].map((cat) => (
            <button
              key={cat}
              type="button"
              className={`pi-dest-chip ${category === cat ? "is-selected" : ""}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="pi-drawer-body">
          {filtered.length === 0 ? (
            <div className="pi-notice">No guide topics matched &ldquo;{query}&rdquo;. Try searching for stylus, contrast, or PDF.</div>
          ) : (
            filtered.map((entry) => (
              <div key={entry.id} className="pi-guide-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <strong style={{ fontSize: 15 }}>{entry.title}</strong>
                  <span className="pi-mono pi-dest-cat">{entry.category}</span>
                </div>
                <ol className="pi-guide-steps">
                  {entry.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
                <div className="pi-gentle-tip" style={{ marginTop: 8 }}>
                  <strong>Pro tip:</strong> {entry.tip}
                </div>
                <button
                  type="button"
                  className="pi-btn pi-btn-secondary pi-btn-sm"
                  style={{ marginTop: 10 }}
                  onClick={() => {
                    onNavigate(entry.action);
                    onClose();
                  }}
                >
                  {entry.actionLabel}
                  <ArrowRight size={14} />
                </button>
              </div>
            ))
          )}

          {/* Quick Shortcuts Box */}
          <div className="pi-design-group" style={{ marginTop: 14 }}>
            <div className="pi-label">Keyboard &amp; Stylus Shortcuts</div>
            <div className="pi-shortcut-grid pi-mono">
              <span>Cmd / Ctrl + Z</span><span>Undo page order / spacing</span>
              <span>Stylus Pen</span><span>Auto pressure-sensitive ink</span>
              <span>Two-finger / Scroll</span><span>Navigate phone preview</span>
              <span>Escape</span><span>Close active modal or guide</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
