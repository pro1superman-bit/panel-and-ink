"use client";

import React, { useState } from "react";
import { Lightbulb, X } from "@phosphor-icons/react";

export interface CatGuideTarget {
  label: string;
  targetId: string;
  tip: string;
  action?: () => void;
}

interface CatGuideProps {
  targets: CatGuideTarget[];
}

function CuteStudioCatSvg() {
  return (
    <svg
      width="56"
      height="56"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="pi-cat-svg pi-wireframe-svg"
      aria-hidden="true"
    >
      {/* Cute pointed ears */}
      <path
        d="M15 26L11 10L25 18Z"
        fill="#FAF9F6"
        stroke="#121214"
        strokeLinejoin="round"
      />
      <path
        d="M49 26L53 10L39 18Z"
        fill="#FAF9F6"
        stroke="#121214"
        strokeLinejoin="round"
      />
      {/* Inner ears */}
      <path d="M16 22L14 14L21 19Z" fill="#E11D48" stroke="none" />
      <path d="M48 22L50 14L43 19Z" fill="#E11D48" stroke="none" />
      {/* Head */}
      <ellipse cx="32" cy="34" rx="20" ry="17" fill="#FAF9F6" stroke="#121214" />
      {/* Calm eyes (no continuous idle animation) */}
      <circle cx="24" cy="33" r="2.7" fill="#121214" />
      <circle cx="40" cy="33" r="2.7" fill="#121214" />
      {/* Little nose & happy cat mouth */}
      <path d="M30 37H34L32 39.5Z" fill="#E11D48" stroke="none" />
      <path
        d="M27 41.5Q30 44 32 41Q34 44 37 41.5"
        stroke="#121214"
        strokeLinecap="round"
        fill="none"
      />
      {/* Whiskers */}
      <line x1="9" y1="34" x2="18" y2="35" stroke="#121214" />
      <line x1="10" y1="39" x2="18" y2="38" stroke="#121214" />
      <line x1="55" y1="34" x2="46" y2="35" stroke="#121214" />
      <line x1="54" y1="39" x2="46" y2="38" stroke="#121214" />
      {/* Copic Vermilion collar & bell */}
      <path d="M18 49Q32 54 46 49" stroke="#E11D48" strokeWidth="4" strokeLinecap="round" />
      <circle cx="32" cy="53" r="3" fill="#FAF9F6" stroke="#121214" />
    </svg>
  );
}

export function CatGuide({ targets }: CatGuideProps) {
  const [open, setOpen] = useState(false);
  const [activeTip, setActiveTip] = useState<string>(
    "Hi! I'm Inky. Tap anything you're unsure about and I'll walk you right to it."
  );

  const navigateTo = (item: CatGuideTarget) => {
    setActiveTip(item.tip);
    if (item.action) {
      item.action();
    }
    window.setTimeout(() => {
      const el = document.getElementById(item.targetId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.classList.remove("pi-cat-spotlight");
        void el.offsetWidth;
        el.classList.add("pi-cat-spotlight");
        window.setTimeout(() => {
          el.classList.remove("pi-cat-spotlight");
        }, 2200);
      }
    }, 60);
  };

  return (
    <div className="pi-cat-widget">
      {open && (
        <div className="pi-cat-popover pi-crop-frame" role="dialog" aria-label="Inky the Cat Guide">
          <div className="pi-cat-header">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <CuteStudioCatSvg />
              <div>
                <div className="pi-mono" style={{ fontSize: 11, color: "var(--vermilion)", fontWeight: 700 }}>
                  STUDIO HELPER
                </div>
                <strong style={{ fontSize: 16 }}>Inky the Drafting Cat</strong>
              </div>
            </div>
            <button
              type="button"
              className="pi-icon-btn"
              aria-label="Close cat helper"
              onClick={() => setOpen(false)}
            >
              <X size={15} className="pi-icon" />
            </button>
          </div>

          <p className="pi-cat-bubble">{activeTip}</p>

          <div className="pi-cat-actions">
            {targets.map((item) => (
              <button
                key={item.label}
                type="button"
                className="pi-cat-option"
                onClick={() => navigateTo(item)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        className={`pi-bulb-fab ${open ? "is-open" : ""}`}
        aria-label="Need help? Summon Inky the Studio Cat"
        title="Confused? Click for Inky the Cat Guide"
        onClick={() => setOpen((prev) => !prev)}
      >
        <Lightbulb size={22} weight={open ? "fill" : "regular"} className="pi-icon" />
        <span className="pi-bulb-label">Guide</span>
      </button>
    </div>
  );
}
