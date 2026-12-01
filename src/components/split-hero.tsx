"use client";

import React, { useEffect, useState } from "react";
import { ArrowDown, PenNib, Scissors, SpeakerHigh, SpeakerSlash, UploadSimple } from "@phosphor-icons/react";

interface SplitHeroProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onImportClick: () => void;
  onScrollToNext: () => void;
}

const STRUGGLE_LINES = [
  "2:14 AM. Episode is finally inked...",
  "Cropping 800×1280px slices by hand—cut straight through a face.",
  "Dialogue looked fine on laptop. Unreadable on a phone.",
  "18 MB PNG rejected. Re-exporting every single page again...",
];

const SOLUTION_LINES = [
  "Build pages with 5 fonts, speech bubbles, highlighters, badges & SFX stamps.",
  "Scroll inside a live 375px phone with Small-Text & Gap Flow checks.",
  "Shift slice cuts away from key art & download numbered PNGs + Contact Sheet.",
  "Compress to WebP/JPEG/PDF, schedule launch time, jump straight to WEBTOON & Tapas.",
];

export function SplitHero({ soundEnabled, onToggleSound, onImportClick, onScrollToNext }: SplitHeroProps) {
  const [typedChars, setTypedChars] = useState(0);
  const totalLen = STRUGGLE_LINES.join(" ").length;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTypedChars(totalLen);
      return;
    }
    let current = 0;
    let timer = 0;
    const tick = () => {
      current += 2;
      setTypedChars(Math.min(totalLen, current));
      if (current < totalLen) {
        timer = window.setTimeout(tick, current % 46 < 2 ? 200 : 26);
      }
    };
    timer = window.setTimeout(tick, 220);
    return () => window.clearTimeout(timer);
  }, [totalLen]);

  const ratio = Math.min(1, typedChars / Math.max(1, totalLen));
  let consumed = 0;
  const rendered = STRUGGLE_LINES.map((line) => {
    const count = Math.max(0, Math.min(line.length, typedChars - consumed));
    consumed += line.length + 1;
    return { text: line.slice(0, count), done: count >= line.length, active: count > 0 && count < line.length };
  });

  return (
    <section className="pi-split-hero" aria-label="The artist struggle and what Panel & Ink does">
      <div className="pi-split-left">
        <div className="pi-split-bg-pattern-dark" aria-hidden="true" />
        <div className="pi-split-content">
          <div className="pi-split-kicker-dark pi-mono">
            <PenNib size={16} className="pi-icon" />
            THE INDIE WEBTOON STRUGGLE · 2:14 AM
          </div>
          <h1 className="pi-split-title-dark">
            Drawing the chapter took 30 hours. Packaging it shouldn&apos;t break you.
          </h1>
          <div className="pi-stylus-sheet" aria-live="polite">
            {rendered.map((item, idx) => (
              <div key={STRUGGLE_LINES[idx]} className={`pi-stylus-line ${item.done ? "is-crossed" : ""}`}>
                <span className="pi-mono pi-stylus-num">0{idx + 1}</span>
                <span>
                  {item.text}
                  {item.active && <span className="pi-stylus-nib"><PenNib size={15} weight="fill" /></span>}
                </span>
              </div>
            ))}
          </div>
          <div className="pi-split-left-footer pi-mono">
            <span>STYLUS LOG · BEFORE PANEL &amp; INK</span>
            <button type="button" className="pi-btn-sound-dark" onClick={onToggleSound}>
              {soundEnabled ? <SpeakerHigh size={15} /> : <SpeakerSlash size={15} />}
              {soundEnabled ? "Katana Audio: ON" : "Enable Katana Audio"}
            </button>
          </div>
        </div>
      </div>

      <div className="pi-split-right">
        <div className="pi-split-bg-pattern-light" aria-hidden="true" />
        <div className="pi-split-content">
          <div className="pi-kicker pi-mono">
            <Scissors size={16} className="pi-icon" />
            WHAT PANEL &amp; INK DOES INSTEAD
          </div>
          <h2 className="pi-split-title-light">
            One drafting table from raw panels to WEBTOON &amp; Tapas launch.
          </h2>
          <div className="pi-solution-list">
            {SOLUTION_LINES.map((line, idx) => (
              <div key={line} className={`pi-solution-card ${ratio >= idx * 0.22 ? "is-revealed" : ""}`}>
                <span className="pi-mono pi-solution-index">0{idx + 1}</span>
                <span>{line}</span>
              </div>
            ))}
          </div>
          <div className="pi-hero-cta" style={{ marginTop: 24 }}>
            <button type="button" className="pi-btn pi-btn-primary" onClick={onImportClick}>
              <UploadSimple size={17} className="pi-icon" />
              Import Your Panels
            </button>
            <button type="button" className="pi-btn pi-btn-secondary" onClick={onScrollToNext}>
              Scroll Walkthrough <ArrowDown size={15} className="pi-icon" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
