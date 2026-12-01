"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowDown, DeviceMobile, Export, FileArrowUp, Scissors, ShieldCheck, UploadSimple } from "@phosphor-icons/react";

interface ScrollShowcaseProps {
  panelCount: number;
  onImportClick: () => void;
  onJumpToStudio: () => void;
}

const CHAPTERS = [
  { id: "01", kicker: "CHAPTER 01 · BUILD & IMPORT", title: "Drop real art or start with 1-click styled pages.", body: "Import PNG, JPEG, or WebP panels straight in your browser—or click Title Cover, Dialogue, Action Impact, and Author Note templates to create fast.", badge: "Browser-Only · Originals Untouched" },
  { id: "02", kicker: "CHAPTER 02 · STYLE & HIGHLIGHT", title: "Fonts, speech bubbles, highlighters & SFX live.", body: "Switch between 5 fonts, 5 speech bubbles, 6 highlighter markers, callout badges, and 6 page moods while watching your 375px phone scroll respond live.", badge: "Live Text, Bubble & Highlight Studio" },
  { id: "03", kicker: "CHAPTER 03 · SLICE ONCE", title: "Trustworthy WEBTOON & Tapas slices + Contact Sheet.", body: "Shift slice boundaries away from key art with live crossing warnings, then download numbered PNGs, an ordered Contact Sheet, and settings JSON.", badge: "800×1280 · 940px · Contact Sheet" },
  { id: "04", kicker: "CHAPTER 04 · SCHEDULE & SHIP", title: "Compress files, bundle PDFs, schedule & upload.", body: "Shrink heavy files to WebP/JPEG/PDF locally, set your release countdown + .ics calendar reminder, and jump straight to WEBTOON Canvas or Tapas.", badge: "PDF Bundler · .ics Scheduler" },
];

export function ScrollShowcase({ panelCount, onImportClick, onJumpToStudio }: ScrollShowcaseProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setProgress(Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height - window.innerHeight))));
    };
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const active = Math.min(3, Math.floor(progress * 4));
  const local = (progress * 4) % 1;
  const current = CHAPTERS[active];
  const phoneScrollY = -(progress * 170);
  const spread = active >= 2 ? Math.min(1, (progress - 0.45) * 3.2) : 0;

  return (
    <section id="showcase" ref={trackRef} className="pi-apple-track" aria-label="Scroll walkthrough">
      <div className="pi-apple-sticky">
        <div className="pi-apple-inner">
          <div>
            <div className="pi-kicker pi-mono"><ShieldCheck size={16} className="pi-icon" />{current.kicker}</div>
            <h2 className="pi-apple-heading">{current.title}</h2>
            <p className="pi-apple-body">{current.body}</p>
            <div className="pi-apple-badge-row">
              <span className="pi-mono pi-badge-ink">{current.badge}</span>
              <span className="pi-mono pi-muted">{panelCount} pages loaded</span>
            </div>
            <div className="pi-hero-cta" style={{ marginTop: 20 }}>
              <button type="button" className="pi-btn pi-btn-primary" onClick={onImportClick}><UploadSimple size={17} /> Import Panels</button>
              <button type="button" className="pi-btn pi-btn-secondary" onClick={onJumpToStudio}>Open Page Studio <ArrowDown size={15} /></button>
            </div>
            <div className="pi-chapter-rail">
              {CHAPTERS.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  className={`pi-chapter-dot ${idx === active ? "is-active" : ""}`}
                  onClick={() => {
                    const el = trackRef.current;
                    if (!el) return;
                    window.scrollTo({ top: el.offsetTop + (idx / 4 + 0.04) * Math.max(1, el.offsetHeight - window.innerHeight), behavior: "smooth" });
                  }}
                >
                  <span className="pi-mono">{ch.id}</span>
                  <span className="pi-chapter-bar">
                    <span className="pi-chapter-fill" style={{ width: idx < active ? "100%" : idx === active ? `${Math.max(12, Math.round(local * 100))}%` : "0%" }} />
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="pi-apple-stage pi-crop-frame">
            <div className="pi-stage-header pi-mono">
              <span>WALKTHROUGH · {current.id} / 04</span>
              <span style={{ color: "var(--vermilion)" }}>SCROLL {Math.round(progress * 100)}%</span>
            </div>
            <div className="pi-stage-canvas">
              <div className="pi-stage-phone" style={{ transform: `translate3d(${active >= 2 ? "-54px" : "0px"}, 0, 0)` }}>
                <div className="pi-stage-phone-top"><span className="pi-mono" style={{ fontSize: 10 }}>375px LIVE</span><span className="pi-stage-playhead-dot" /></div>
                <div className="pi-stage-phone-viewport">
                  <div className="pi-stage-comic-strip" style={{ transform: `translate3d(0, ${phoneScrollY.toFixed(1)}px, 0)` }}>
                    <svg viewBox="0 0 220 148" className="pi-stage-panel-art" aria-hidden="true">
                      <rect width="220" height="148" fill="#141418" />
                      <line x1="98" y1="84" x2="36" y2="148" stroke="#E11D48" strokeWidth="4" />
                      <rect x="18" y="102" width="184" height="28" fill="#FEF08A" stroke="#121214" strokeWidth="2" />
                      <text x="110" y="120" textAnchor="middle" fill="#121214" fontSize="10" fontWeight="800">11:42 PM · PLATFORM 9</text>
                    </svg>
                    <div className="pi-stage-gutter-pill pi-mono">+110px PAUSE</div>
                    <svg viewBox="0 0 220 148" className="pi-stage-panel-art" aria-hidden="true">
                      <rect width="220" height="148" fill="#F2EFE8" />
                      <path d="M55 76 A60 56 0 0 1 175 76 Z" fill="#E11D48" stroke="#121214" strokeWidth="2.5" />
                      <path d="M90 148 L98 92 Q115 80 132 92 L140 148 Z" fill="#121214" />
                    </svg>
                    <div className="pi-stage-gutter-pill pi-mono">+145px REVEAL</div>
                    <svg viewBox="0 0 220 148" className="pi-stage-panel-art" aria-hidden="true">
                      <rect width="220" height="148" fill="#121214" />
                      <circle cx="110" cy="72" r="44" fill="#FAF9F6" />
                      <text x="110" y="77" textAnchor="middle" fill="#E11D48" fontSize="14" fontWeight="900">KRA-KOOM!</text>
                    </svg>
                  </div>
                </div>
              </div>
              <div className="pi-stage-float-stack" style={{ opacity: 0.35 + spread * 0.65, transform: `translate3d(${(1 - spread) * 26}px, 0, 0)` }}>
                <div className="pi-stage-mini-card"><div className="pi-mono" style={{ fontSize: 10, color: "var(--vermilion)" }}><Scissors size={12} /> WEBTOON</div><strong>800 × 1280px</strong></div>
                <div className="pi-stage-mini-card"><div className="pi-mono" style={{ fontSize: 10 }}><DeviceMobile size={12} /> TAPAS</div><strong>940 × 1400px</strong></div>
                <div className="pi-stage-mini-card"><div className="pi-mono" style={{ fontSize: 10 }}><FileArrowUp size={12} /> CONVERTER</div><strong>WebP · JPG · PDF</strong></div>
                <div className="pi-stage-mini-card"><div className="pi-mono" style={{ fontSize: 10 }}><Export size={12} /> RELEASE KIT</div><strong>Slices + Sheet</strong></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
