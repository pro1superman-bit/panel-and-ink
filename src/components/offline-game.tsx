"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { GameController, WifiSlash, X } from "@phosphor-icons/react";

interface OfflineGameProps {
  forceOpen: boolean;
  onClose: () => void;
}

const HIGH_SCORE_KEY = "panel_and_ink_runner_high_v1";

export function OfflineGame({ forceOpen, onClose }: OfflineGameProps) {
  const [isOffline, setIsOffline] = useState(false);
  const [dismissedOffline, setDismissedOffline] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    running: false,
    catY: 168,
    catVy: 0,
    grounded: true,
    speed: 4.4,
    score: 0,
    frame: 0,
    obstacles: [] as Array<{ x: number; w: number; h: number }>,
    drops: [] as Array<{ x: number; y: number; taken: boolean }>,
  });

  const isVisible = forceOpen || (isOffline && !dismissedOffline);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsOffline(!window.navigator.onLine);
    const saved = Number(window.localStorage.getItem(HIGH_SCORE_KEY) || "0");
    if (!Number.isNaN(saved)) setHighScore(saved);

    const handleOffline = () => {
      setIsOffline(true);
      setDismissedOffline(false);
    };
    const handleOnline = () => {
      setIsOffline(false);
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  const resetGame = useCallback(() => {
    stateRef.current = {
      running: true,
      catY: 168,
      catVy: 0,
      grounded: true,
      speed: 4.4,
      score: 0,
      frame: 0,
      obstacles: [{ x: 560, w: 26, h: 34 }],
      drops: [{ x: 390, y: 122, taken: false }],
    };
    setScore(0);
    setGameOver(false);
  }, []);

  const jump = useCallback(() => {
    const s = stateRef.current;
    if (!s.running) {
      resetGame();
      return;
    }
    if (s.grounded) {
      s.catVy = -11.4;
      s.grounded = false;
    }
  }, [resetGame]);

  useEffect(() => {
    if (!isVisible) return;
    resetGame();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    let rafId = 0;
    const loop = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const s = stateRef.current;
      const W = canvas.width;
      const H = canvas.height;
      const groundY = 198;

      if (s.running) {
        s.frame += 1;
        s.speed = Math.min(8.5, 4.4 + s.frame * 0.0012);

        // Physics
        s.catVy += 0.62;
        s.catY += s.catVy;
        if (s.catY >= groundY - 30) {
          s.catY = groundY - 30;
          s.catVy = 0;
          s.grounded = true;
        }

        // Spawn obstacles
        if (s.frame % 78 === 0) {
          const h = 26 + Math.floor(Math.random() * 20);
          s.obstacles.push({ x: W + 30, w: 24 + (s.frame % 10), h });
        }

        // Spawn Copic Vermilion ink drops
        if (s.frame % 54 === 0) {
          s.drops.push({ x: W + 20, y: 105 + Math.random() * 52, taken: false });
        }

        // Move obstacles & check collision
        const catBox = { x: 64, y: s.catY + 4, w: 30, h: 24 };
        for (const ob of s.obstacles) {
          ob.x -= s.speed;
          const obY = groundY - ob.h;
          if (
            catBox.x < ob.x + ob.w - 4 &&
            catBox.x + catBox.w > ob.x + 4 &&
            catBox.y + catBox.h > obY + 4
          ) {
            s.running = false;
            setGameOver(true);
            setHighScore((prev) => {
              const best = Math.max(prev, Math.floor(s.score));
              try {
                window.localStorage.setItem(HIGH_SCORE_KEY, String(best));
              } catch {
                // ignore
              }
              return best;
            });
          }
        }
        s.obstacles = s.obstacles.filter((ob) => ob.x + ob.w > -20);

        // Collect drops
        for (const d of s.drops) {
          d.x -= s.speed;
          if (
            !d.taken &&
            Math.abs(catBox.x + 15 - d.x) < 22 &&
            Math.abs(catBox.y + 12 - d.y) < 22
          ) {
            d.taken = true;
            s.score += 25;
          }
        }
        s.drops = s.drops.filter((d) => !d.taken && d.x > -20);

        s.score += 0.15;
        if (s.frame % 4 === 0) {
          setScore(Math.floor(s.score));
        }
      }

      // Draw Bristol sketchbook background
      ctx.fillStyle = "#FAF9F6";
      ctx.fillRect(0, 0, W, H);

      // Subtle ruled notebook lines
      ctx.strokeStyle = "rgba(18, 18, 20, 0.07)";
      ctx.lineWidth = 1;
      for (let y = 32; y < groundY; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      // Ground ink line
      ctx.strokeStyle = "#121214";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(W, groundY);
      ctx.stroke();

      // Scrolling hash ticks along ground
      const tickOffset = (s.frame * s.speed) % 36;
      ctx.lineWidth = 1.5;
      for (let x = -tickOffset; x < W; x += 36) {
        ctx.beginPath();
        ctx.moveTo(x, groundY);
        ctx.lineTo(x - 6, groundY + 7);
        ctx.stroke();
      }

      // Draw Vermilion ink drops
      for (const d of s.drops) {
        ctx.fillStyle = "#E11D48";
        ctx.beginPath();
        ctx.arc(d.x, d.y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#121214";
        ctx.lineWidth = 1.75;
        ctx.stroke();
      }

      // Draw ink-blot obstacles
      for (const ob of s.obstacles) {
        const y = groundY - ob.h;
        ctx.fillStyle = "#121214";
        ctx.fillRect(ob.x, y, ob.w, ob.h);
        ctx.fillStyle = "#FAF9F6";
        ctx.fillRect(ob.x + 5, y + 6, 4, 4);
      }

      // Draw Inky the Studio Cat
      const cx = 62;
      const cy = s.catY;
      ctx.fillStyle = "#121214";
      // Body
      ctx.fillRect(cx + 4, cy + 12, 26, 16);
      // Head
      ctx.fillRect(cx + 14, cy + 2, 18, 15);
      // Ears
      ctx.beginPath();
      ctx.moveTo(cx + 15, cy + 2);
      ctx.lineTo(cx + 18, cy - 5);
      ctx.lineTo(cx + 22, cy + 2);
      ctx.moveTo(cx + 24, cy + 2);
      ctx.lineTo(cx + 28, cy - 5);
      ctx.lineTo(cx + 31, cy + 2);
      ctx.fill();
      // Vermilion collar
      ctx.fillStyle = "#E11D48";
      ctx.fillRect(cx + 14, cy + 15, 16, 3);
      // Cute eyes
      ctx.fillStyle = "#FAF9F6";
      ctx.fillRect(cx + 20, cy + 7, 3, 3);
      ctx.fillRect(cx + 27, cy + 7, 3, 3);
      // Animated tail
      ctx.strokeStyle = "#121214";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx + 4, cy + 15);
      ctx.quadraticCurveTo(
        cx - 8,
        cy + 8 + Math.sin(s.frame * 0.25) * 4,
        cx - 4,
        cy + 2
      );
      ctx.stroke();

      if (!s.running) {
        ctx.fillStyle = "rgba(250, 249, 246, 0.88)";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#121214";
        ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("INK SPILL! TAP OR PRESS SPACE TO RETRY", W / 2, H / 2 - 6);
        ctx.fillStyle = "#E11D48";
        ctx.font = '700 14px "JetBrains Mono", monospace';
        ctx.fillText(`SCORE ${Math.floor(s.score)} · BEST ${highScore}`, W / 2, H / 2 + 22);
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isVisible, jump, resetGame, highScore]);

  if (!isVisible) return null;

  return (
    <div className="pi-game-overlay" role="dialog" aria-modal="true" aria-label="Offline Ink Runner mini game">
      <div className="pi-game-modal pi-crop-frame">
        <div className="pi-game-head">
          <div>
            <div className="pi-kicker pi-mono" style={{ marginBottom: 4 }}>
              {isOffline ? (
                <>
                  <WifiSlash size={15} className="pi-icon" />
                  YOU&apos;RE OFFLINE · DRAFTS ARE SAFE LOCALLY
                </>
              ) : (
                <>
                  <GameController size={15} className="pi-icon" />
                  OFFLINE ARCADE · BREAK MODE
                </>
              )}
            </div>
            <h3 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>
              Ink Runner: Deadline Dash
            </h3>
          </div>
          <button
            type="button"
            className="pi-icon-btn"
            aria-label="Close mini game"
            onClick={() => {
              setDismissedOffline(true);
              onClose();
            }}
          >
            <X size={16} className="pi-icon" />
          </button>
        </div>

        <div className="pi-game-stats pi-mono">
          <span>SCORE: {score}</span>
          <span>BEST: {highScore}</span>
          <span style={{ color: "var(--vermilion)" }}>TAP OR SPACE TO JUMP</span>
        </div>

        <canvas
          ref={canvasRef}
          width={620}
          height={230}
          className="pi-game-canvas"
          onClick={jump}
          onTouchStart={(e) => {
            e.preventDefault();
            jump();
          }}
        />

        <div className="pi-game-footer">
          <span className="pi-muted">
            Jump over ink blots &amp; collect Copic Vermilion drops. Auto-opens whenever your
            internet disconnects.
          </span>
          {gameOver && (
            <button type="button" className="pi-btn pi-btn-primary pi-btn-sm" onClick={resetGame}>
              Play Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
