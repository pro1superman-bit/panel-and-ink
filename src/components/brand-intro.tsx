"use client";

import React, { useEffect, useState } from "react";
import { getIntroSeen, setIntroSeen } from "@/lib/workspace-store";

interface BrandIntroProps {
  forcePlay?: boolean;
  onFinished?: () => void;
}

export function BrandIntro({ forcePlay = false, onFinished }: BrandIntroProps) {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced && !forcePlay) {
      setIntroSeen(true);
      onFinished?.();
      return;
    }
    if (!forcePlay && getIntroSeen()) {
      return;
    }

    setVisible(true);
    setExiting(false);

    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, 1450);

    const doneTimer = window.setTimeout(() => {
      setIntroSeen(true);
      setVisible(false);
      setExiting(false);
      onFinished?.();
    }, 1800);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [forcePlay, onFinished]);

  const handleSkip = () => {
    setIntroSeen(true);
    setVisible(false);
    setExiting(false);
    onFinished?.();
  };

  if (!visible) return null;

  return (
    <div
      className={`pi-brand-intro ${exiting ? "is-exiting" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Panel and Ink workspace intro"
    >
      <div className="pi-intro-card pi-crop-frame">
        <svg
          width="68"
          height="68"
          viewBox="0 0 68 68"
          fill="none"
          className="pi-intro-svg"
          aria-hidden="true"
        >
          <rect x="4" y="4" width="60" height="60" stroke="#121214" strokeWidth="2.5" fill="#FAF9F6" className="pi-intro-stroke" />
          <rect x="12" y="12" width="26" height="20" stroke="#121214" strokeWidth="2.2" fill="#FFFFFF" className="pi-intro-stroke pi-intro-delay-1" />
          <rect x="44" y="12" width="12" height="20" stroke="#E11D48" strokeWidth="2.2" fill="#E11D48" className="pi-intro-accent" />
          <rect x="12" y="38" width="44" height="18" stroke="#121214" strokeWidth="2.2" fill="#F2EFE8" className="pi-intro-stroke pi-intro-delay-2" />
        </svg>

        <div className="pi-intro-wordmark">Panel &amp; Ink</div>
        <div className="pi-intro-tagline pi-mono">DIGITAL DRAFTING TABLE · COMIC PRODUCTION</div>

        <button type="button" className="pi-btn pi-btn-secondary pi-btn-sm pi-intro-skip" onClick={handleSkip}>
          Skip intro
        </button>
      </div>
    </div>
  );
}
