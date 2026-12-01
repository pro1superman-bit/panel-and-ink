"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowDown } from "@phosphor-icons/react";

const BEATS = [
  "SCROLL 1/6 · Stickman enters from the left corner...",
  "SCROLL 2/6 · \"Hey! Watch this—I'll lift the studio up for you!\"",
  "SCROLL 3/6 · Planting feet wide & gripping the next section...",
  "SCROLL 4/6 · \"HNNNNGH!!\" Deadlifting the entire stage upward!",
  "SCROLL 5/6 · Locking out the lift & latching onto the bottom edge!",
  "SCROLL 6/6 · Hanging off the lifted section—keep scrolling ↓",
];

export function StickmanLift() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [beat, setBeat] = useState(1);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const draw = () => {
      const track = trackRef.current;
      const canvas = canvasRef.current;
      if (!track || !canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const rect = track.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height - window.innerHeight)));
      setPct(Math.round(p * 100));
      setBeat(Math.min(6, Math.max(1, Math.floor(p * 6) + 1)));

      const seg = (a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));
      const tWalk = seg(0, 0.16);
      const tWave = seg(0.16, 0.34);
      const tGrip = seg(0.34, 0.5);
      const tLift = seg(0.5, 0.78);
      const tHang = seg(0.78, 1);

      const W = 900;
      const H = 400;
      const ground = 352;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#FAF9F6";
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "#121214";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(24, ground);
      ctx.lineTo(W - 24, ground);
      ctx.stroke();

      const easeLift = tLift * tLift * (3 - 2 * tLift);
      const slabBot = 348 - easeLift * 204;
      const slabTop = slabBot - 116;

      ctx.fillStyle = "rgba(18,18,20,0.14)";
      ctx.fillRect(212, slabTop + 7, 480, 116);
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#121214";
      ctx.lineWidth = 3;
      ctx.fillRect(206, slabTop, 480, 116);
      ctx.strokeRect(206, slabTop, 480, 116);
      ctx.fillStyle = "#E11D48";
      ctx.fillRect(206, slabTop, 480, 10);
      ctx.fillStyle = "#121214";
      ctx.fillRect(398, slabBot - 6, 24, 10);
      ctx.fillRect(478, slabBot - 6, 24, 10);

      ctx.textAlign = "center";
      ctx.fillStyle = "#E11D48";
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.fillText("NEXT STAGE · INTERACTIVE WALKTHROUGH", 446, slabTop + 42);
      ctx.fillStyle = "#121214";
      ctx.font = '800 23px "Plus Jakarta Sans", sans-serif';
      ctx.fillText("PANEL & INK LIVE PAGE STUDIO", 446, slabTop + 74);
      ctx.fillStyle = "#52525B";
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText("TEXT & HIGHLIGHTS · 375px PHONE · SLICER · PDF", 446, slabTop + 98);

      const x = p < 0.16 ? 28 + tWalk * 192 : p < 0.34 ? 220 : p < 0.5 ? 220 + tGrip * 230 : 450;
      const isHang = p >= 0.78;
      const crouch = p >= 0.34 && p < 0.5 ? tGrip * 42 : p >= 0.5 && p < 0.78 ? (1 - easeLift) * 42 : 0;
      const sway = isHang ? Math.sin(tHang * Math.PI * 3.5) * 18 : 0;
      const lean = p < 0.16 ? 10 : p >= 0.34 && p < 0.78 ? (1 - easeLift) * 14 : sway * 0.35;

      let hipY = ground - 52 + crouch * 0.7;
      let shY = hipY - 46 + crouch * 0.2;
      let headY = shY - 24;
      let footY = ground;
      let lFoot = [x - 20, ground];
      let rFoot = [x + 20, ground];
      let lKnee = [x - 16, ground - 26 + crouch * 0.25];
      let rKnee = [x + 16, ground - 26 + crouch * 0.25];
      let lHand = [x - 26, shY + 34];
      let rHand = [x + 26, shY + 34];

      if (p < 0.16) {
        const st = Math.sin(tWalk * Math.PI * 5);
        lFoot = [x - st * 22, ground - Math.max(0, -st) * 10];
        rFoot = [x + st * 22, ground - Math.max(0, st) * 10];
        lKnee = [(x + lFoot[0]) / 2 + 8, ground - 26];
        rKnee = [(x + rFoot[0]) / 2 + 8, ground - 26];
        lHand = [x + st * 20, shY + 30];
        rHand = [x - st * 20, shY + 30];
      } else if (p < 0.34) {
        const w = Math.sin(tWave * Math.PI * 6) * 24;
        rHand = [x + 42 + w * 0.6, shY - 40 + Math.abs(w) * 0.2];
        lHand = [x - 24, shY + 36];
      } else if (p < 0.5) {
        lFoot = [x - 32, ground];
        rFoot = [x + 32, ground];
        lKnee = [x - 36, ground - 22];
        rKnee = [x + 36, ground - 22];
        lHand = [x - 42, shY + 28 + tGrip * 40];
        rHand = [x + 42, shY + 28 + tGrip * 40];
      } else if (p < 0.78) {
        const gripY = Math.min(ground - 8, slabBot + 4);
        headY = Math.max(slabBot + 26, shY - 24);
        shY = headY + 24;
        hipY = shY + 46;
        lFoot = [x - 32, ground];
        rFoot = [x + 32, ground];
        lKnee = [x - 34 + easeLift * 12, ground - 24];
        rKnee = [x + 34 - easeLift * 12, ground - 24];
        lHand = [x - 44, gripY];
        rHand = [x + 44, gripY];
      } else {
        const gripY = slabBot + 2;
        lHand = [x - 38, gripY];
        rHand = [x + 38, gripY];
        headY = gripY + 36;
        shY = gripY + 58;
        hipY = shY + 46;
        footY = hipY + 56;
        lKnee = [x - 14 + sway * 0.8, hipY + 28];
        rKnee = [x + 14 + sway * 0.8, hipY + 26];
        lFoot = [x - 12 + sway * 1.4, footY];
        rFoot = [x + 18 + sway * 1.4, footY - 4];
      }

      if (p < 0.16 || (p >= 0.48 && p < 0.78)) {
        ctx.fillStyle = "rgba(18,18,20,0.16)";
        [-38, 38].forEach((dx) => {
          ctx.beginPath();
          ctx.arc(x + dx, ground - 6, 8 + (p >= 0.48 ? easeLift * 6 : 0), 0, Math.PI * 2);
          ctx.fill();
        });
      }
      if (p >= 0.48 && p < 0.78) {
        ctx.strokeStyle = "#E11D48";
        ctx.lineWidth = 2.5;
        [-1, 1].forEach((s) => {
          ctx.beginPath();
          ctx.moveTo(x + s * 36, headY - 10);
          ctx.lineTo(x + s * 56, headY - 24);
          ctx.moveTo(x + s * 44, headY + 6);
          ctx.lineTo(x + s * 64, headY + 4);
          ctx.stroke();
        });
      }

      const hx = x + lean;
      ctx.strokeStyle = "#121214";
      ctx.lineWidth = 4.6;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(x + sway * 0.4, hipY);
      ctx.lineTo(lKnee[0], lKnee[1]);
      ctx.lineTo(lFoot[0], lFoot[1]);
      ctx.moveTo(x + sway * 0.4, hipY);
      ctx.lineTo(rKnee[0], rKnee[1]);
      ctx.lineTo(rFoot[0], rFoot[1]);
      ctx.moveTo(hx, shY);
      ctx.lineTo(x + sway * 0.4, hipY);
      ctx.moveTo(hx, shY + 4);
      ctx.quadraticCurveTo((hx + lHand[0]) / 2 - 12, (shY + lHand[1]) / 2 + 8, lHand[0], lHand[1]);
      ctx.moveTo(hx, shY + 4);
      ctx.quadraticCurveTo((hx + rHand[0]) / 2 + 12, (shY + rHand[1]) / 2 + 8, rHand[0], rHand[1]);
      ctx.stroke();

      ctx.fillStyle = "#FAF9F6";
      ctx.beginPath();
      ctx.arc(hx, headY, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#E11D48";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(hx - 16, headY - 7);
      ctx.lineTo(hx + 16, headY - 7);
      ctx.quadraticCurveTo(hx - 28, headY - 12 - sway * 0.3, hx - 38, headY - 2);
      ctx.stroke();
      ctx.fillStyle = "#121214";
      ctx.beginPath();
      ctx.arc(hx - 5, headY + 1, 2.2, 0, Math.PI * 2);
      ctx.arc(hx + 6, headY + 1, 2.2, 0, Math.PI * 2);
      ctx.fill();
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section id="stickman-stage" ref={trackRef} className="pi-stickman-track">
      <div className="pi-stickman-sticky">
        <div className="pi-stickman-frame pi-crop-frame">
          <div className="pi-stage-header pi-mono">
            <span>{BEATS[beat - 1]}</span>
            <span style={{ color: "var(--vermilion)" }}>SCROLL {beat} / 6 ({pct}%)</span>
          </div>
          <div className="pi-stickman-viewport">
            <canvas ref={canvasRef} width={900} height={400} className="pi-stickman-svg" />
          </div>
          <div className="pi-stickman-footer">
            <strong>{BEATS[beat - 1]}</strong>
            <div className="pi-stickman-dots" aria-hidden="true">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <span key={n} className={`pi-stickman-dot ${beat >= n ? "is-lit" : ""}`} />
              ))}
              <ArrowDown size={15} className="pi-icon" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
