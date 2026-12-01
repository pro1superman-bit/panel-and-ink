"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  CheckCircle,
  Eraser,
  Lamp,
  Moon,
  PenNib,
  Scissors,
  ShieldCheck,
  Sparkle,
  Sun,
  SunHorizon,
} from "@phosphor-icons/react";
import type { UiStrings } from "@/lib/i18n";
import type { LightingMode } from "@/lib/workspace-store";

interface HomePageProps {
  t: UiStrings;
  lightingMode: LightingMode;
  onChangeLighting: (mode: LightingMode) => void;
  onOpenStudio: () => void;
  onOpenDrawing: () => void;
  onOpenPublish: () => void;
  onOpenCustomize: () => void;
  onOpenPricing: () => void;
  onOpenGuide: () => void;
}

const DEST_PREVIEWS = [
  { id: "webtoon", name: "WEBTOON", dim: "800 × 1280px", ratio: "Vertical Slices", slices: 3 },
  { id: "tapas", name: "Tapas", dim: "940 × 1400px", ratio: "Vertical Slices", slices: 3 },
  { id: "globalcomix", name: "GlobalComix", dim: "1200 × 1800px", ratio: "HD Vertical", slices: 2 },
  { id: "instagram", name: "Instagram", dim: "1080 × 1350px", ratio: "4:5 Carousel", slices: 4 },
  { id: "social", name: "X / Bluesky", dim: "1200 × 1500px", ratio: "Teaser Cards", slices: 4 },
  { id: "pdf", name: "Reader PDF", dim: "1200px Wide", ratio: "Multi-Page PDF", slices: 1 },
];

const CHAPTERS = [
  {
    id: "ch-draw",
    num: "01",
    kicker: "STYLUS & HAND DRAWING",
    title: "Draw right on the page—try a stroke now.",
    body: "Sketch rough layouts in blue pencil, then ink with pressure-sensitive G-Pen, Marker, Ruler, and Speech Oval tools using an Apple Pencil, stylus, mouse, or finger.",
    cta: "Open Full Ink Canvas",
  },
  {
    id: "ch-pace",
    num: "02",
    kicker: "LIVE PHONE PACING",
    title: "Feel every dramatic pause on a real phone.",
    body: "Slide panel gaps in real time, flip between Left-to-Right and Right-to-Left (Manga), and catch tiny lettering before your readers ever scroll.",
    cta: "Open Phone Stage",
  },
  {
    id: "ch-ship",
    num: "03",
    kicker: "ONE EPISODE · 6 DESTINATIONS",
    title: "Slice and format for every platform at once.",
    body: "Pick WEBTOON, Tapas, GlobalComix, Instagram Carousels, X/Bluesky, or Reader PDF. Preview every cut boundary and download clean packages locally.",
    cta: "Open Publish Hub",
  },
  {
    id: "ch-light",
    num: "04",
    kicker: "YOUR DESK, YOUR LIGHTING",
    title: "Switch studio lighting for late-night inking.",
    body: "Work under bright Daylight, a Warm Desk Lamp, Studio Dim, or Midnight Ink—and customize any accent color, paper tint, or language.",
    cta: "Customize Workspace",
  },
  {
    id: "ch-private",
    num: "05",
    kicker: "PRIVATE · LOCAL · FREE",
    title: "Your art stays on your device. Start free today.",
    body: "Everything runs inside your browser with untouched originals, instant Undo, Version History, and portable .json backups. No account or credit card required.",
    cta: "Start Creating Free",
  },
];

export function HomePage({
  t,
  lightingMode,
  onChangeLighting,
  onOpenStudio,
  onOpenDrawing,
  onOpenPublish,
  onOpenCustomize,
  onOpenPricing,
  onOpenGuide,
}: HomePageProps) {
  const [activeChapter, setActiveChapter] = useState(0);
  const chapterRefs = useRef<Array<HTMLElement | null>>([]);

  // Interactive Chapter 1: Mini live ink pad
  const miniCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [strokeColor, setStrokeColor] = useState("#121214");
  const [hasDrawn, setHasDrawn] = useState(false);

  // Interactive Chapter 2: Live phone gap & RTL
  const [demoGap, setDemoGap] = useState(44);
  const [demoRtl, setDemoRtl] = useState(false);

  // Interactive Chapter 3: Destination picker
  const [demoDest, setDemoDest] = useState(DEST_PREVIEWS[0]);

  // Scroll-driven active chapter detection
  useEffect(() => {
    const nodes = chapterRefs.current.filter(Boolean) as HTMLElement[];
    if (nodes.length === 0 || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-chapter-idx"));
            if (!Number.isNaN(idx)) setActiveChapter(idx);
          }
        });
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.05 }
    );

    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, []);

  // Mini interactive scratchpad handlers
  const getMiniPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * 420,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * 280,
    };
  };

  const onMiniDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    lastPtRef.current = getMiniPt(e);
    setHasDrawn(true);
  };

  const onMiniMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = miniCanvasRef.current?.getContext("2d");
    if (!ctx) return;
    const pt = getMiniPt(e);
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = Math.max(2, (e.pressure || 0.5) * 6);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPtRef.current = pt;
  };

  const clearMiniCanvas = () => {
    const c = miniCanvasRef.current;
    c?.getContext("2d")?.clearRect(0, 0, c.width, c.height);
    setHasDrawn(false);
  };

  const scrollToChapter = (idx: number) => {
    setActiveChapter(idx);
    chapterRefs.current[idx]?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const runChapterCta = (idx: number) => {
    if (idx === 0) onOpenDrawing();
    else if (idx === 1) onOpenStudio();
    else if (idx === 2) onOpenPublish();
    else if (idx === 3) onOpenCustomize();
    else onOpenStudio();
  };

  return (
    <div className="pi-story-page pi-view-enter">
      {/* CLEAN, BREATHING HERO */}
      <section className="pi-story-hero pi-crop-frame">
        <div className="pi-kicker pi-mono">
          <Sparkle size={14} className="pi-icon" />
          {t.heroKicker}
        </div>
        <h1 className="pi-story-hero-title">{t.heroTitle}</h1>
        <p className="pi-story-hero-sub">{t.heroSub}</p>

        <div className="pi-home-ctas" style={{ justifyContent: "center" }}>
          <button type="button" className="pi-btn pi-btn-primary" onClick={onOpenStudio}>
            {t.heroCtaStudio}
            <ArrowRight size={16} className="pi-icon" />
          </button>
          <button type="button" className="pi-btn pi-btn-secondary" onClick={onOpenDrawing}>
            <PenNib size={16} className="pi-icon" />
            {t.heroCtaDraw}
          </button>
          <button type="button" className="pi-btn pi-btn-ghost" onClick={onOpenGuide}>
            <BookOpen size={16} className="pi-icon" />
            {t.btnGuide}
          </button>
        </div>

        <button
          type="button"
          className="pi-scroll-cue pi-mono"
          onClick={() => scrollToChapter(0)}
        >
          <span>Scroll to try the interactive studio</span>
          <ArrowDown size={14} />
        </button>
      </section>

      {/* STICKY SCROLL-DRIVEN INTERACTIVE SHOWCASE */}
      <section className="pi-scrolly-grid" aria-label="Interactive product walkthrough">
        {/* LEFT COLUMN: 5 SCROLLABLE CHAPTERS */}
        <div className="pi-scrolly-steps">
          {CHAPTERS.map((ch, idx) => (
            <article
              key={ch.id}
              data-chapter-idx={idx}
              ref={(el) => {
                chapterRefs.current[idx] = el;
              }}
              className={`pi-scrolly-step pi-crop-frame ${activeChapter === idx ? "is-active" : ""}`}
              onClick={() => setActiveChapter(idx)}
            >
              <div className="pi-scrolly-step-top pi-mono">
                <span className="pi-scrolly-num">{ch.num} / 05</span>
                <span>{ch.kicker}</span>
              </div>
              <h2 className="pi-scrolly-title">{ch.title}</h2>
              <p className="pi-muted" style={{ margin: "0 0 14px", fontSize: 14.5 }}>
                {ch.body}
              </p>
              <button
                type="button"
                className={`pi-btn pi-btn-sm ${activeChapter === idx ? "pi-btn-primary" : "pi-btn-secondary"}`}
                onClick={(e) => {
                  e.stopPropagation();
                  runChapterCta(idx);
                }}
              >
                {ch.cta}
                <ArrowRight size={14} />
              </button>
            </article>
          ))}
        </div>

        {/* RIGHT COLUMN: STICKY INTERACTIVE PLAYGROUND THAT TRANSFORMS AS YOU SCROLL */}
        <div className="pi-scrolly-stage-col">
          <div className="pi-scrolly-stage pi-crop-frame">
            {/* Chapter Progress Dots */}
            <div className="pi-scrolly-stage-bar">
              <span className="pi-mono" style={{ fontSize: 11, fontWeight: 700 }}>
                {CHAPTERS[activeChapter].num} · {CHAPTERS[activeChapter].kicker}
              </span>
              <div className="pi-scrolly-dots" role="tablist" aria-label="Walkthrough chapters">
                {CHAPTERS.map((c, i) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-label={`Jump to ${c.title}`}
                    className={`pi-scrolly-dot ${activeChapter === i ? "is-active" : ""}`}
                    onClick={() => scrollToChapter(i)}
                  />
                ))}
              </div>
            </div>

            {/* STAGE 0: LIVE MINI STYLUS CANVAS */}
            {activeChapter === 0 && (
              <div className="pi-stage-scene pi-view-enter">
                <div className="pi-stage-controls">
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    {["#121214", "#E11D48", "#1D4ED8", "#047857"].map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={`pi-swatch ${strokeColor === c ? "is-active" : ""}`}
                        style={{ background: c, width: 22, height: 22 }}
                        aria-label={`Ink color ${c}`}
                        onClick={() => setStrokeColor(c)}
                      />
                    ))}
                  </div>
                  <button type="button" className="pi-btn pi-btn-ghost pi-btn-sm" onClick={clearMiniCanvas}>
                    <Eraser size={14} /> Clear
                  </button>
                </div>
                <div className="pi-mini-pad-wrap">
                  <canvas
                    ref={miniCanvasRef}
                    width={420}
                    height={280}
                    className="pi-mini-pad"
                    onPointerDown={onMiniDown}
                    onPointerMove={onMiniMove}
                    onPointerUp={() => {
                      drawingRef.current = false;
                    }}
                    onPointerCancel={() => {
                      drawingRef.current = false;
                    }}
                  />
                  {!hasDrawn && (
                    <div className="pi-mini-pad-hint pi-mono">
                      <PenNib size={16} /> Draw here with stylus, mouse, or finger
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STAGE 1: LIVE PHONE GAP & RTL SIMULATOR */}
            {activeChapter === 1 && (
              <div className="pi-stage-scene pi-view-enter">
                <div className="pi-stage-controls">
                  <label className="pi-mono" style={{ fontSize: 11.5, display: "flex", alignItems: "center", gap: 8 }}>
                    GAP {demoGap}px
                    <input
                      type="range"
                      min={12}
                      max={84}
                      value={demoGap}
                      onChange={(e) => setDemoGap(Number(e.target.value))}
                      style={{ width: 110, accentColor: "var(--accent)" }}
                    />
                  </label>
                  <div className="pi-segmented">
                    <button type="button" className={!demoRtl ? "is-active" : ""} onClick={() => setDemoRtl(false)}>
                      LTR
                    </button>
                    <button type="button" className={demoRtl ? "is-active" : ""} onClick={() => setDemoRtl(true)}>
                      RTL
                    </button>
                  </div>
                </div>
                <div className="pi-demo-phone" dir={demoRtl ? "rtl" : "ltr"}>
                  <div className="pi-mini-comic-frame is-dark" style={{ minHeight: 96 }}>
                    <span className="pi-mini-badge pi-mono">EP. 14</span>
                    <div className="pi-mini-caption">11:42 PM. Platform 9.</div>
                  </div>
                  <div className="pi-demo-gutter pi-mono" style={{ height: demoGap }}>
                    <span>{demoGap}px pacing gap</span>
                  </div>
                  <div className="pi-mini-comic-frame is-cream" style={{ minHeight: 92 }}>
                    <div className="pi-mini-oval">
                      {demoRtl ? "← Right-to-Left Manga Flow" : "Wait—that's not the 11:45 train!"}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STAGE 2: LIVE MULTI-DESTINATION SLICER PREVIEW */}
            {activeChapter === 2 && (
              <div className="pi-stage-scene pi-view-enter">
                <div className="pi-chip-row" style={{ marginBottom: 12 }}>
                  {DEST_PREVIEWS.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      className={`pi-dest-chip ${demoDest.id === d.id ? "is-selected" : ""}`}
                      onClick={() => setDemoDest(d)}
                    >
                      {d.name}
                    </button>
                  ))}
                </div>
                <div className="pi-demo-export-card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                    <strong>{demoDest.name}</strong>
                    <span className="pi-tier-badge is-free pi-mono">{demoDest.dim}</span>
                  </div>
                  <div className="pi-demo-slices-row">
                    {Array.from({ length: demoDest.slices }).map((_, idx) => (
                      <div key={idx} className="pi-demo-slice-tile pi-mono">
                        <Scissors size={14} />
                        <span>#{String(idx + 1).padStart(2, "0")}</span>
                      </div>
                    ))}
                  </div>
                  <div className="pi-mono pi-muted" style={{ fontSize: 11.5, marginTop: 10 }}>
                    {demoDest.ratio} · Generated locally in your browser
                  </div>
                </div>
              </div>
            )}

            {/* STAGE 3: LIVE STUDIO LIGHTING SWITCHER */}
            {activeChapter === 3 && (
              <div className="pi-stage-scene pi-view-enter">
                <p className="pi-muted" style={{ margin: "0 0 12px", fontSize: 13 }}>
                  Click any lighting mode below to change the live studio right now:
                </p>
                <div className="pi-lighting-grid">
                  {(
                    [
                      ["daylight", "Daylight", "Crisp Bristol paper", Sun],
                      ["desk-lamp", "Warm Desk Lamp", "Golden evening glow", Lamp],
                      ["studio-dim", "Studio Dim", "Low-glare warm slate", SunHorizon],
                      ["midnight", "Midnight Ink", "Deep dark mode", Moon],
                    ] as const
                  ).map(([id, label, desc, Icon]) => (
                    <button
                      key={id}
                      type="button"
                      className={`pi-lighting-card ${lightingMode === id ? "is-selected" : ""}`}
                      onClick={() => onChangeLighting(id)}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 800 }}>
                        <Icon size={16} /> {label}
                      </div>
                      <span className="pi-muted" style={{ fontSize: 12 }}>{desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STAGE 4: PRIVACY & START CREATING */}
            {activeChapter === 4 && (
              <div className="pi-stage-scene pi-view-enter">
                <div className="pi-demo-trust-list">
                  <div className="pi-demo-trust-item">
                    <ShieldCheck size={18} className="pi-icon" style={{ color: "#047857" }} />
                    <div>
                      <strong>100% Local Processing</strong>
                      <div className="pi-muted">Art, ink, slices &amp; PDFs stay on your device.</div>
                    </div>
                  </div>
                  <div className="pi-demo-trust-item">
                    <CheckCircle size={18} className="pi-icon" style={{ color: "#047857" }} />
                    <div>
                      <strong>Genuinely Free Core Studio</strong>
                      <div className="pi-muted">No credit card or sign-in required to create.</div>
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16 }}>
                  <button type="button" className="pi-btn pi-btn-primary" style={{ flex: 1 }} onClick={onOpenStudio}>
                    Open Studio Now <ArrowRight size={15} />
                  </button>
                  <button type="button" className="pi-btn pi-btn-secondary" onClick={onOpenPricing}>
                    Compare Plans
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* COMPACT EXPANDABLE FAQ (ZERO INFO-DUMP CLUTTER) */}
      <details className="pi-compact-faq pi-crop-frame">
        <summary className="pi-mono">Quick Specs, Storage &amp; Plan Details (Click to expand)</summary>
        <div className="pi-compact-faq-body">
          <span><strong>Files:</strong> PNG, JPEG, WebP up to 12 MB in Studio (20 MB in Converter).</span>
          <span><strong>Storage:</strong> Saved privately in your browser (export `.json` backups in Tools anytime).</span>
          <span><strong>Publishing:</strong> Generates local spec-compliant files + opens official upload dashboards.</span>
          <span><strong>Plans:</strong> Drafting Table is Free forever; Creator Plus, Studio Pro &amp; Publisher are Planned.</span>
        </div>
      </details>
    </div>
  );
}
