"use client";

import React, { useState } from "react";
import {
  ArrowCounterClockwise,
  Check,
  Globe,
  Lamp,
  Moon,
  PaintBrush,
  Play,
  Plus,
  SlidersHorizontal,
  Sun,
  SunHorizon,
  Swatches,
  Trash,
} from "@phosphor-icons/react";
import { contrastRatio } from "@/lib/comic-engine";
import { LANGUAGES, type LanguageCode, type UiStrings } from "@/lib/i18n";
import {
  DEFAULT_APPEARANCE,
  DEFAULT_EXPORT_PRESETS,
  type AccentTheme,
  type ExportPreset,
  type FontScale,
  type GridStyle,
  type LightingMode,
  type PanelItem,
  type PaperTint,
  type SavedStylePreset,
  type UiDensity,
  type WorkspaceAppearance,
} from "@/lib/workspace-store";

interface CustomizePanelProps {
  t: UiStrings;
  appearance: WorkspaceAppearance;
  onChangeAppearance: (next: WorkspaceAppearance) => void;
  savedStyles: SavedStylePreset[];
  selectedPanel: PanelItem | undefined;
  onSaveStyleFromCurrent: (name: string, description: string) => void;
  onApplyStyleToPage: (style: SavedStylePreset) => void;
  onApplyStyleToEpisode: (style: SavedStylePreset) => void;
  onDeleteStyle: (id: string) => void;
  exportPresets: ExportPreset[];
  activeExportPresetId: string;
  onSelectExportPreset: (id: string) => void;
  onUpdateExportPreset: (id: string, patch: Partial<ExportPreset>) => void;
  onResetAllCustomizations: () => void;
  onReplayIntro: () => void;
  onOpenUpgrade: (feature?: string) => void;
}

const PAPER_TINTS: Array<{ value: PaperTint; label: string; swatch: string }> = [
  { value: "bristol", label: "Bristol Cream", swatch: "#FAF9F6" },
  { value: "white", label: "Studio White", swatch: "#FFFFFF" },
  { value: "newsprint", label: "Warm Newsprint", swatch: "#F5F0E4" },
  { value: "slate", label: "Cool Drafting", swatch: "#F1F5F9" },
  { value: "custom", label: "Custom Hex", swatch: "conic-gradient(#E11D48, #F59E0B, #10B981, #3B82F6, #E11D48)" },
];

const ACCENT_THEMES: Array<{ value: AccentTheme; label: string; swatch: string }> = [
  { value: "vermilion", label: "Copic Vermilion", swatch: "#E11D48" },
  { value: "cobalt", label: "Cobalt Ink", swatch: "#1D4ED8" },
  { value: "forest", label: "Forest Ink", swatch: "#047857" },
  { value: "ochre", label: "Drafting Ochre", swatch: "#B45309" },
  { value: "custom", label: "Custom Hex", swatch: "conic-gradient(#E11D48, #8B5CF6, #0EA5E9, #E11D48)" },
];

const LIGHTING_MODES: Array<{
  id: LightingMode;
  label: string;
  desc: string;
  icon: React.ReactNode;
}> = [
  { id: "daylight", label: "Daylight", desc: "Crisp bright studio", icon: <Sun size={16} /> },
  { id: "desk-lamp", label: "Warm Desk Lamp", desc: "Golden evening glow", icon: <Lamp size={16} /> },
  { id: "studio-dim", label: "Studio Dim", desc: "Low-glare warm slate", icon: <SunHorizon size={16} /> },
  { id: "midnight", label: "Midnight Ink", desc: "Deep dark drafting mode", icon: <Moon size={16} /> },
];

export function CustomizePanel({
  t,
  appearance,
  onChangeAppearance,
  savedStyles,
  selectedPanel,
  onSaveStyleFromCurrent,
  onApplyStyleToPage,
  onApplyStyleToEpisode,
  onDeleteStyle,
  exportPresets,
  activeExportPresetId,
  onSelectExportPreset,
  onUpdateExportPreset,
  onResetAllCustomizations,
  onReplayIntro,
  onOpenUpgrade,
}: CustomizePanelProps) {
  const [newStyleName, setNewStyleName] = useState("");
  const [newStyleDesc, setNewStyleDesc] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const activeExportPreset =
    exportPresets.find((p) => p.id === activeExportPresetId) || exportPresets[0];

  const customContrast = contrastRatio(
    appearance.customInkHex || "#121214",
    appearance.customPaperHex || "#FAF9F6"
  );

  const handleSaveStyle = () => {
    const trimmed = newStyleName.trim();
    if (!trimmed) return;
    onSaveStyleFromCurrent(
      trimmed,
      newStyleDesc.trim() || `Saved from "${selectedPanel?.title || "current page"}"`
    );
    setNewStyleName("");
    setNewStyleDesc("");
    setNotice(`Saved reusable style "${trimmed}".`);
  };

  return (
    <section className="pi-view-section">
      <div className="pi-view-header">
        <div>
          <div className="pi-kicker pi-mono">
            WORKSPACE CUSTOMIZATION · <span className="pi-tier-badge is-free">FREE</span>
          </div>
          <h1 className="pi-view-title">{t.customizeTitle}</h1>
          <p className="pi-muted" style={{ margin: "6px 0 0", maxWidth: "68ch" }}>
            Choose your studio lighting, pick any custom interface colors with live contrast checks, switch website language, and manage reusable page styles.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" className="pi-btn pi-btn-ghost pi-btn-sm" onClick={onReplayIntro}>
            <Play size={14} className="pi-icon" />
            Replay Intro
          </button>
          <button
            type="button"
            className="pi-btn pi-btn-secondary pi-btn-sm"
            onClick={() => {
              onResetAllCustomizations();
              setNotice("Workspace lighting, custom colors, language defaults, and export presets reset.");
            }}
          >
            <ArrowCounterClockwise size={14} className="pi-icon" />
            Reset All Customizations
          </button>
        </div>
      </div>

      {notice && (
        <div className="pi-notice" role="status" style={{ marginBottom: 18 }}>
          {notice}
        </div>
      )}

      {/* LIGHTING & LANGUAGE ROW */}
      <div className="pi-two-col-grid" style={{ marginBottom: 20 }}>
        {/* STUDIO LIGHTING */}
        <div className="pi-module pi-crop-frame">
          <div className="pi-module-head">
            <h2 className="pi-module-title">
              <Lamp size={18} className="pi-icon" />
              {t.lightingTitle}
            </h2>
            <span className="pi-tier-badge is-free pi-mono">4 MODES</span>
          </div>

          <div className="pi-lighting-grid">
            {LIGHTING_MODES.map((lm) => (
              <button
                key={lm.id}
                type="button"
                className={`pi-lighting-card ${appearance.lightingMode === lm.id ? "is-selected" : ""}`}
                onClick={() => onChangeAppearance({ ...appearance, lightingMode: lm.id })}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 800 }}>
                  {lm.icon}
                  {lm.label}
                </div>
                <span className="pi-muted" style={{ fontSize: 12 }}>{lm.desc}</span>
              </button>
            ))}
          </div>

          <div className="pi-design-group" style={{ marginTop: 12, marginBottom: 0 }}>
            <label className="pi-label">
              <span>Ambient Desk Lamp Glow</span>
              <span className="pi-mono">{appearance.lampGlow}%</span>
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={appearance.lampGlow}
              onChange={(e) =>
                onChangeAppearance({ ...appearance, lampGlow: Number(e.target.value) })
              }
              style={{ width: "100%", accentColor: "var(--accent)" }}
            />
          </div>
        </div>

        {/* LANGUAGE & INTERFACE DENSITY */}
        <div className="pi-module pi-crop-frame">
          <div className="pi-module-head">
            <h2 className="pi-module-title">
              <Globe size={18} className="pi-icon" />
              {t.languageLabel} &amp; Layout
            </h2>
            <span className="pi-tier-badge is-free pi-mono">6 LANGUAGES</span>
          </div>

          <div className="pi-design-group">
            <div className="pi-label">Interface Language</div>
            <div className="pi-chip-row">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  className={`pi-dest-chip ${appearance.language === lang.code ? "is-selected" : ""}`}
                  onClick={() =>
                    onChangeAppearance({ ...appearance, language: lang.code as LanguageCode })
                  }
                >
                  {lang.nativeName}
                </button>
              ))}
            </div>
          </div>

          <div className="pi-design-group" style={{ marginBottom: 0 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span className="pi-muted" style={{ fontSize: 13 }}>Background Grid</span>
                <div className="pi-segmented">
                  {(["subtle", "architectural", "none"] as GridStyle[]).map((g) => (
                    <button
                      key={g}
                      type="button"
                      className={appearance.gridStyle === g ? "is-active" : ""}
                      onClick={() => onChangeAppearance({ ...appearance, gridStyle: g })}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span className="pi-muted" style={{ fontSize: 13 }}>Interface Density</span>
                <div className="pi-segmented">
                  {(["comfortable", "compact"] as UiDensity[]).map((d) => (
                    <button
                      key={d}
                      type="button"
                      className={appearance.density === d ? "is-active" : ""}
                      onClick={() => onChangeAppearance({ ...appearance, density: d })}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span className="pi-muted" style={{ fontSize: 13 }}>Workspace Font Scale</span>
                <div className="pi-segmented">
                  {([
                    ["sm", "Small"],
                    ["md", "Default"],
                    ["lg", "Large"],
                  ] as Array<[FontScale, string]>).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      className={appearance.fontScale === val ? "is-active" : ""}
                      onClick={() => onChangeAppearance({ ...appearance, fontScale: val })}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CUSTOM COLORS & EXPORT PRESETS ROW */}
      <div className="pi-two-col-grid">
        {/* CUSTOM INTERFACE COLORS */}
        <div className="pi-module pi-crop-frame">
          <div className="pi-module-head">
            <h2 className="pi-module-title">
              <PaintBrush size={18} className="pi-icon" />
              {t.customColorsTitle}
            </h2>
            <button
              type="button"
              className="pi-btn pi-btn-ghost pi-btn-sm"
              onClick={() => onChangeAppearance({ ...DEFAULT_APPEARANCE, language: appearance.language })}
            >
              Reset Colors
            </button>
          </div>

          <div className="pi-design-group">
            <div className="pi-label">Accent Control Color</div>
            <div className="pi-chip-row" style={{ marginBottom: 10 }}>
              {ACCENT_THEMES.map((ac) => (
                <button
                  key={ac.value}
                  type="button"
                  className={`pi-dest-chip ${appearance.accentTheme === ac.value ? "is-selected" : ""}`}
                  onClick={() => onChangeAppearance({ ...appearance, accentTheme: ac.value })}
                >
                  <span className="pi-inline-dot" style={{ background: ac.swatch }} />
                  {ac.label}
                </button>
              ))}
            </div>
            <div className="pi-color-row">
              <label className="pi-color-field">
                <span className="pi-mono" style={{ fontSize: 11.5 }}>Custom Accent</span>
                <input
                  type="color"
                  value={appearance.customAccentHex}
                  onChange={(e) =>
                    onChangeAppearance({
                      ...appearance,
                      accentTheme: "custom",
                      customAccentHex: e.target.value,
                    })
                  }
                />
                <span className="pi-mono pi-muted">{appearance.customAccentHex.toUpperCase()}</span>
              </label>
            </div>
          </div>

          <div className="pi-design-group">
            <div className="pi-label">
              <span>Paper Surface &amp; Ink Color</span>
              <span className="pi-mono" style={{ fontSize: 11, color: customContrast >= 4.5 ? "#047857" : "var(--accent)" }}>
                Contrast {customContrast}:1 {customContrast >= 4.5 ? "✓ AA" : "⚠ Low"}
              </span>
            </div>
            <div className="pi-chip-row" style={{ marginBottom: 10 }}>
              {PAPER_TINTS.map((pt) => (
                <button
                  key={pt.value}
                  type="button"
                  className={`pi-dest-chip ${appearance.paperTint === pt.value ? "is-selected" : ""}`}
                  onClick={() =>
                    onChangeAppearance({
                      ...appearance,
                      paperTint: pt.value,
                      lightingMode: pt.value === "custom" ? "daylight" : appearance.lightingMode,
                    })
                  }
                >
                  <span className="pi-inline-dot" style={{ background: pt.swatch }} />
                  {pt.label}
                </button>
              ))}
            </div>
            <div className="pi-color-row">
              <label className="pi-color-field">
                <span className="pi-mono" style={{ fontSize: 11.5 }}>Surface</span>
                <input
                  type="color"
                  value={appearance.customPaperHex}
                  onChange={(e) =>
                    onChangeAppearance({
                      ...appearance,
                      paperTint: "custom",
                      lightingMode: "daylight",
                      customPaperHex: e.target.value,
                    })
                  }
                />
                <span className="pi-mono pi-muted">{appearance.customPaperHex.toUpperCase()}</span>
              </label>
              <label className="pi-color-field">
                <span className="pi-mono" style={{ fontSize: 11.5 }}>Ink Text</span>
                <input
                  type="color"
                  value={appearance.customInkHex}
                  onChange={(e) =>
                    onChangeAppearance({
                      ...appearance,
                      paperTint: "custom",
                      lightingMode: "daylight",
                      customInkHex: e.target.value,
                    })
                  }
                />
                <span className="pi-mono pi-muted">{appearance.customInkHex.toUpperCase()}</span>
              </label>
            </div>
          </div>

          <div className="pi-design-group" style={{ marginBottom: 0 }}>
            <label className="pi-label">
              <span>Default Gutter for New Pages</span>
              <span className="pi-mono">{appearance.defaultGutterPx}px</span>
            </label>
            <input
              type="range"
              min={32}
              max={180}
              step={8}
              value={appearance.defaultGutterPx}
              onChange={(e) =>
                onChangeAppearance({ ...appearance, defaultGutterPx: Number(e.target.value) })
              }
              style={{ width: "100%", accentColor: "var(--accent)" }}
            />
          </div>
        </div>

        {/* EXPORT PRESETS */}
        <div className="pi-module pi-crop-frame">
          <div className="pi-module-head">
            <h2 className="pi-module-title">
              <SlidersHorizontal size={18} className="pi-icon" />
              Export Presets
            </h2>
            <span className="pi-tier-badge is-free pi-mono">FREE</span>
          </div>

          <div className="pi-chip-row" style={{ marginBottom: 14 }}>
            {exportPresets.map((ep) => (
              <button
                key={ep.id}
                type="button"
                className={`pi-dest-chip ${ep.id === activeExportPreset.id ? "is-selected" : ""}`}
                onClick={() => onSelectExportPreset(ep.id)}
              >
                {ep.id === activeExportPreset.id && <Check size={13} />}
                {ep.name}
              </button>
            ))}
          </div>

          {activeExportPreset && (
            <div className="pi-design-group">
              <div className="pi-field">
                <label className="pi-label">Default Output Format</label>
                <div className="pi-segmented" style={{ width: "100%" }}>
                  {([
                    ["image/png", "PNG"],
                    ["image/jpeg", "JPEG"],
                    ["image/webp", "WebP"],
                  ] as const).map(([fmt, lbl]) => (
                    <button
                      key={fmt}
                      type="button"
                      style={{ flex: 1 }}
                      className={activeExportPreset.format === fmt ? "is-active" : ""}
                      onClick={() => onUpdateExportPreset(activeExportPreset.id, { format: fmt })}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              {activeExportPreset.format !== "image/png" && (
                <div className="pi-field">
                  <label className="pi-label">
                    <span>Compression Quality</span>
                    <span className="pi-mono">{activeExportPreset.quality}%</span>
                  </label>
                  <input
                    type="range"
                    min={60}
                    max={100}
                    value={activeExportPreset.quality}
                    onChange={(e) =>
                      onUpdateExportPreset(activeExportPreset.id, { quality: Number(e.target.value) })
                    }
                    style={{ width: "100%", accentColor: "var(--accent)" }}
                  />
                </div>
              )}

              <div className="pi-field">
                <label className="pi-label">
                  <span>Filename Pattern</span>
                  <span className="pi-mono pi-muted">{"{series} {ep} {dest} {num}"}</span>
                </label>
                <input
                  className="pi-input pi-mono"
                  value={activeExportPreset.filenamePattern}
                  onChange={(e) =>
                    onUpdateExportPreset(activeExportPreset.id, { filenamePattern: e.target.value })
                  }
                />
              </div>

              <div className="pi-guide-toggles" style={{ marginBottom: 0 }}>
                <label className="pi-check-chip">
                  <input
                    type="checkbox"
                    checked={activeExportPreset.includeContactSheet}
                    onChange={(e) =>
                      onUpdateExportPreset(activeExportPreset.id, {
                        includeContactSheet: e.target.checked,
                      })
                    }
                  />
                  Include Contact Sheet PNG
                </label>
                <label className="pi-check-chip">
                  <input
                    type="checkbox"
                    checked={activeExportPreset.includeSettingsJson}
                    onChange={(e) =>
                      onUpdateExportPreset(activeExportPreset.id, {
                        includeSettingsJson: e.target.checked,
                      })
                    }
                  />
                  Include Episode Settings JSON
                </label>
              </div>
            </div>
          )}

          <div className="pi-notice" style={{ marginTop: 12 }}>
            <strong>Custom TTF/OTF Font Library Sync:</strong>{" "}
            <span className="pi-tier-badge is-planned pi-mono">CREATOR PLUS · PLANNED</span>{" "}
            <button
              type="button"
              className="pi-link-btn"
              onClick={() => onOpenUpgrade("Custom TTF/OTF Font Library Sync")}
            >
              Preview plans
            </button>
          </div>
        </div>
      </div>

      {/* REUSABLE STYLE PRESETS */}
      <div className="pi-module pi-crop-frame" style={{ marginTop: 20 }}>
        <div className="pi-module-head">
          <h2 className="pi-module-title">
            <Swatches size={18} className="pi-icon" />
            Saved Reusable Styles ({savedStyles.length})
          </h2>
          <span className="pi-tier-badge is-free pi-mono">FREE · APPLY TO PAGE OR EPISODE</span>
        </div>

        <div className="pi-save-style-bar">
          <input
            className="pi-input"
            placeholder="New style name (e.g. Flashback Sepia)"
            value={newStyleName}
            onChange={(e) => setNewStyleName(e.target.value)}
          />
          <input
            className="pi-input"
            placeholder="Short note (optional)"
            value={newStyleDesc}
            onChange={(e) => setNewStyleDesc(e.target.value)}
          />
          <button
            type="button"
            className="pi-btn pi-btn-primary pi-btn-sm"
            disabled={!newStyleName.trim() || !selectedPanel}
            onClick={handleSaveStyle}
          >
            <Plus size={15} className="pi-icon" />
            Save Current Page Style
          </button>
        </div>

        <div className="pi-style-cards-grid">
          {savedStyles.map((st) => (
            <div key={st.id} className="pi-style-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                <div>
                  <strong style={{ fontSize: 15 }}>{st.name}</strong>
                  <div className="pi-muted" style={{ fontSize: 12.5 }}>{st.description}</div>
                </div>
                {!st.builtIn && (
                  <button
                    type="button"
                    className="pi-icon-btn"
                    title="Delete custom style"
                    onClick={() => onDeleteStyle(st.id)}
                  >
                    <Trash size={13} />
                  </button>
                )}
              </div>
              <div className="pi-mono pi-muted" style={{ fontSize: 11, margin: "8px 0" }}>
                {st.fontStyle} · {st.fontSize}px · {st.bubbleStyle} · {st.frameStyle} · {st.gutterPx}px gap
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="pi-btn pi-btn-secondary pi-btn-sm"
                  onClick={() => {
                    onApplyStyleToPage(st);
                    setNotice(`Applied "${st.name}" to the current page.`);
                  }}
                >
                  Apply to Page
                </button>
                <button
                  type="button"
                  className="pi-btn pi-btn-ghost pi-btn-sm"
                  onClick={() => {
                    onApplyStyleToEpisode(st);
                    setNotice(`Applied "${st.name}" across every page in the current episode.`);
                  }}
                >
                  Apply to Episode
                </button>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 12, fontSize: 12.5 }} className="pi-muted">
          Tip: You can also restore{" "}
          <button
            type="button"
            className="pi-link-btn"
            onClick={() => {
              DEFAULT_EXPORT_PRESETS.forEach((p) => onUpdateExportPreset(p.id, p));
              setNotice("Export presets restored to factory settings.");
            }}
          >
            default export settings
          </button>
          .
        </div>
      </div>
    </section>
  );
}
