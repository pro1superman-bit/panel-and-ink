"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowCounterClockwise,
  ArrowClockwise,
  Check,
  Circle,
  Eraser,
  Eye,
  EyeSlash,
  GridFour,
  HighlighterCircle,
  LineSegment,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
  PenNib,
  PencilSimple,
  SprayBottle,
  Square,
  Trash,
} from "@phosphor-icons/react";
import { drawStyledPage } from "@/lib/comic-engine";
import type { PanelItem } from "@/lib/workspace-store";

export type DrawTool =
  | "gpen"
  | "pencil"
  | "marker"
  | "airbrush"
  | "line"
  | "rect"
  | "oval"
  | "eraser";

interface DrawingCanvasProps {
  panel: PanelItem;
  panelIndex: number;
  customSrc?: string;
  savedDrawingSrc?: string;
  onSaveDrawing: (panelId: string, dataUrl: string | null) => void;
}

const INK_SWATCHES = [
  "#121214",
  "#E11D48",
  "#1D4ED8",
  "#047857",
  "#D97706",
  "#7C3AED",
  "#FFFFFF",
  "#38BDF8",
];

const CANVAS_W = 600;

export function DrawingCanvas({
  panel,
  panelIndex,
  customSrc,
  savedDrawingSrc,
  onSaveDrawing,
}: DrawingCanvasProps) {
  const canvasH = Math.max(360, Math.round(CANVAS_W * panel.aspectRatio));

  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sketchCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const inkCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [tool, setTool] = useState<DrawTool>("gpen");
  const [activeLayer, setActiveLayer] = useState<"ink" | "sketch">("ink");
  const [showSketch, setShowSketch] = useState(true);
  const [showGrid, setShowGrid] = useState(false);
  const [brushSize, setBrushSize] = useState(5);
  const [opacity, setOpacity] = useState(100);
  const [color, setColor] = useState("#121214");
  const [zoom, setZoom] = useState(100);
  const [pressureEnabled, setPressureEnabled] = useState(true);
  const [pointerModeLabel, setPointerModeLabel] = useState("Ready for stylus, mouse, or touch");
  const [savedPulse, setSavedPulse] = useState(false);

  // Stroke undo/redo stack for the active ink layer
  const [undoCount, setUndoCount] = useState(0);
  const [redoCount, setRedoCount] = useState(0);
  const undoStackRef = useRef<ImageData[]>([]);
  const redoStackRef = useRef<ImageData[]>([]);

  // Drawing pointer tracking
  const drawingRef = useRef(false);
  const startPtRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lastPtRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Render base page artwork onto background canvas
  useEffect(() => {
    const bg = bgCanvasRef.current;
    if (!bg) return;
    bg.width = CANVAS_W;
    bg.height = canvasH;
    const ctx = bg.getContext("2d");
    if (!ctx) return;

    if (panel.source === "local-image" && customSrc) {
      const img = new Image();
      img.onload = () => drawStyledPage(ctx, CANVAS_W, canvasH, panel, panelIndex, img, null);
      img.src = customSrc;
    } else {
      drawStyledPage(ctx, CANVAS_W, canvasH, panel, panelIndex, null, null);
    }
  }, [panel, panelIndex, customSrc, canvasH]);

  // Initialize sketch, ink, and preview canvases when panel changes
  useEffect(() => {
    const sketch = sketchCanvasRef.current;
    const ink = inkCanvasRef.current;
    const prev = previewCanvasRef.current;
    if (!sketch || !ink || !prev) return;

    sketch.width = CANVAS_W;
    sketch.height = canvasH;
    ink.width = CANVAS_W;
    ink.height = canvasH;
    prev.width = CANVAS_W;
    prev.height = canvasH;

    const inkCtx = ink.getContext("2d");
    if (inkCtx) {
      inkCtx.clearRect(0, 0, CANVAS_W, canvasH);
      if (savedDrawingSrc) {
        const img = new Image();
        img.onload = () => {
          inkCtx.drawImage(img, 0, 0, CANVAS_W, canvasH);
        };
        img.src = savedDrawingSrc;
      }
    }
    sketch.getContext("2d")?.clearRect(0, 0, CANVAS_W, canvasH);
    prev.getContext("2d")?.clearRect(0, 0, CANVAS_W, canvasH);
    undoStackRef.current = [];
    redoStackRef.current = [];
    setUndoCount(0);
    setRedoCount(0);
  }, [panel.id, canvasH, savedDrawingSrc]);

  const getTargetCanvas = () =>
    activeLayer === "sketch" ? sketchCanvasRef.current : inkCanvasRef.current;

  const pushStrokeSnapshot = () => {
    const c = getTargetCanvas();
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    undoStackRef.current = [
      ...undoStackRef.current.slice(-19),
      ctx.getImageData(0, 0, c.width, c.height),
    ];
    redoStackRef.current = [];
    setUndoCount(undoStackRef.current.length);
    setRedoCount(0);
  };

  const commitInkToPanel = useCallback(() => {
    const ink = inkCanvasRef.current;
    if (!ink) return;
    const dataUrl = ink.toDataURL("image/png");
    onSaveDrawing(panel.id, dataUrl);
    setSavedPulse(true);
    window.setTimeout(() => setSavedPulse(false), 1200);
  }, [onSaveDrawing, panel.id]);

  const handleStrokeUndo = () => {
    const c = getTargetCanvas();
    const ctx = c?.getContext("2d");
    if (!c || !ctx || undoStackRef.current.length === 0) return;
    const prev = undoStackRef.current.pop()!;
    redoStackRef.current.push(ctx.getImageData(0, 0, c.width, c.height));
    ctx.putImageData(prev, 0, 0);
    setUndoCount(undoStackRef.current.length);
    setRedoCount(redoStackRef.current.length);
    if (activeLayer === "ink") commitInkToPanel();
  };

  const handleStrokeRedo = () => {
    const c = getTargetCanvas();
    const ctx = c?.getContext("2d");
    if (!c || !ctx || redoStackRef.current.length === 0) return;
    const next = redoStackRef.current.pop()!;
    undoStackRef.current.push(ctx.getImageData(0, 0, c.width, c.height));
    ctx.putImageData(next, 0, 0);
    setUndoCount(undoStackRef.current.length);
    setRedoCount(redoStackRef.current.length);
    if (activeLayer === "ink") commitInkToPanel();
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * CANVAS_W,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * canvasH,
    };
  };

  const applyStrokeStyle = (ctx: CanvasRenderingContext2D, pressure: number) => {
    const pFactor = pressureEnabled && pressure > 0 ? 0.42 + pressure * 1.18 : 1;
    const effectiveColor = activeLayer === "sketch" && tool === "pencil" ? "#2563EB" : color;

    ctx.lineCap = tool === "marker" ? "square" : "round";
    ctx.lineJoin = "round";
    ctx.shadowBlur = 0;

    if (tool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = 1;
      ctx.lineWidth = Math.max(4, brushSize * 2.2 * pFactor);
      ctx.strokeStyle = "rgba(0,0,0,1)";
    } else if (tool === "marker") {
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = Math.min(0.45, opacity / 100);
      ctx.lineWidth = Math.max(8, brushSize * 2.4);
      ctx.strokeStyle = effectiveColor;
    } else if (tool === "airbrush") {
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = Math.min(0.35, opacity / 100);
      ctx.lineWidth = Math.max(6, brushSize * 1.8 * pFactor);
      ctx.strokeStyle = effectiveColor;
      ctx.shadowColor = effectiveColor;
      ctx.shadowBlur = Math.max(6, brushSize * 1.4);
    } else if (tool === "pencil") {
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = Math.min(0.65, opacity / 100);
      ctx.lineWidth = Math.max(1.2, brushSize * 0.75 * pFactor);
      ctx.strokeStyle = effectiveColor;
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = opacity / 100;
      ctx.lineWidth = Math.max(1.2, brushSize * pFactor);
      ctx.strokeStyle = effectiveColor;
    }
  };

  const drawShape = (
    ctx: CanvasRenderingContext2D,
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ) => {
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = opacity / 100;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.5, brushSize);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (tool === "line") {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    } else if (tool === "rect") {
      ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
    } else if (tool === "oval") {
      const cx = (x1 + x2) / 2;
      const cy = (y1 + y2) / 2;
      const rx = Math.abs(x2 - x1) / 2;
      const ry = Math.abs(y2 - y1) / 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.max(2, rx), Math.max(2, ry), 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(250, 249, 246, 0.92)";
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    drawingRef.current = true;
    startPtRef.current = pt;
    lastPtRef.current = pt;

    const pType =
      e.pointerType === "pen"
        ? `Stylus detected (pressure ${Math.round((e.pressure || 0.5) * 100)}%)`
        : e.pointerType === "touch"
          ? "Touch drawing active"
          : "Mouse / Trackpad drawing active";
    setPointerModeLabel(pType);

    pushStrokeSnapshot();

    if (tool !== "line" && tool !== "rect" && tool !== "oval") {
      const target = getTargetCanvas();
      const ctx = target?.getContext("2d");
      if (ctx) {
        ctx.save();
        applyStrokeStyle(ctx, e.pressure || 0.5);
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y);
        ctx.lineTo(pt.x + 0.2, pt.y + 0.2);
        ctx.stroke();
        ctx.restore();
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const pt = getCanvasPoint(e);

    if (tool === "line" || tool === "rect" || tool === "oval") {
      const prev = previewCanvasRef.current;
      const pCtx = prev?.getContext("2d");
      if (prev && pCtx) {
        pCtx.clearRect(0, 0, prev.width, prev.height);
        drawShape(pCtx, startPtRef.current.x, startPtRef.current.y, pt.x, pt.y);
      }
      return;
    }

    const target = getTargetCanvas();
    const ctx = target?.getContext("2d");
    if (!ctx) return;
    ctx.save();
    applyStrokeStyle(ctx, e.pressure || 0.5);
    ctx.beginPath();
    ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    const midX = (lastPtRef.current.x + pt.x) / 2;
    const midY = (lastPtRef.current.y + pt.y) / 2;
    ctx.quadraticCurveTo(lastPtRef.current.x, lastPtRef.current.y, midX, midY);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.restore();
    lastPtRef.current = pt;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const pt = getCanvasPoint(e);

    if (tool === "line" || tool === "rect" || tool === "oval") {
      const prev = previewCanvasRef.current;
      prev?.getContext("2d")?.clearRect(0, 0, CANVAS_W, canvasH);
      const target = getTargetCanvas();
      const ctx = target?.getContext("2d");
      if (ctx) drawShape(ctx, startPtRef.current.x, startPtRef.current.y, pt.x, pt.y);
    }

    if (activeLayer === "ink") {
      commitInkToPanel();
    }
  };

  const handleClearLayer = () => {
    const target = getTargetCanvas();
    const ctx = target?.getContext("2d");
    if (!target || !ctx) return;
    pushStrokeSnapshot();
    ctx.clearRect(0, 0, target.width, target.height);
    if (activeLayer === "ink") {
      onSaveDrawing(panel.id, null);
    }
  };

  const TOOL_LIST: Array<{ id: DrawTool; label: string; icon: React.ReactNode }> = [
    { id: "gpen", label: "G-Pen", icon: <PenNib size={15} /> },
    { id: "pencil", label: "Pencil", icon: <PencilSimple size={15} /> },
    { id: "marker", label: "Marker", icon: <HighlighterCircle size={15} /> },
    { id: "airbrush", label: "Shade", icon: <SprayBottle size={15} /> },
    { id: "line", label: "Ruler", icon: <LineSegment size={15} /> },
    { id: "rect", label: "Box", icon: <Square size={15} /> },
    { id: "oval", label: "Bubble", icon: <Circle size={15} /> },
    { id: "eraser", label: "Eraser", icon: <Eraser size={15} /> },
  ];

  return (
    <div className="pi-draw-studio">
      {/* Tool Palette Row */}
      <div className="pi-draw-toolbar">
        <div className="pi-chip-row">
          {TOOL_LIST.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`pi-dest-chip ${tool === t.id ? "is-selected" : ""}`}
              onClick={() => setTool(t.id)}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
          <div className="pi-segmented" role="group" aria-label="Active drawing layer">
            <button
              type="button"
              className={activeLayer === "ink" ? "is-active" : ""}
              onClick={() => setActiveLayer("ink")}
            >
              Ink Layer
            </button>
            <button
              type="button"
              className={activeLayer === "sketch" ? "is-active" : ""}
              onClick={() => setActiveLayer("sketch")}
            >
              Sketch Layer
            </button>
          </div>
          <button
            type="button"
            className="pi-icon-btn"
            title={showSketch ? "Hide blue sketch layer" : "Show blue sketch layer"}
            onClick={() => setShowSketch((s) => !s)}
          >
            {showSketch ? <Eye size={14} /> : <EyeSlash size={14} />}
          </button>
          <button
            type="button"
            className={`pi-icon-btn ${showGrid ? "is-active-icon" : ""}`}
            title="Toggle perspective / drafting grid"
            onClick={() => setShowGrid((g) => !g)}
          >
            <GridFour size={14} />
          </button>
        </div>
      </div>

      {/* Brush Size, Opacity, Color & Zoom Row */}
      <div className="pi-draw-controls">
        <div className="pi-draw-slider-box">
          <span className="pi-mono" style={{ fontSize: 11 }}>SIZE {brushSize}px</span>
          <input
            type="range"
            min={1}
            max={40}
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            style={{ width: 92, accentColor: "var(--accent)" }}
          />
        </div>

        <div className="pi-draw-slider-box">
          <span className="pi-mono" style={{ fontSize: 11 }}>OPACITY {opacity}%</span>
          <input
            type="range"
            min={15}
            max={100}
            value={opacity}
            onChange={(e) => setOpacity(Number(e.target.value))}
            style={{ width: 84, accentColor: "var(--accent)" }}
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 5, flexWrap: "wrap" }}>
          {INK_SWATCHES.map((c) => (
            <button
              key={c}
              type="button"
              className={`pi-swatch ${color === c ? "is-active" : ""}`}
              style={{ background: c, width: 20, height: 20 }}
              title={`Ink color ${c}`}
              onClick={() => setColor(c)}
            />
          ))}
          <label className="pi-color-picker-chip" title="Pick any custom ink color">
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              aria-label="Custom ink color"
            />
            <span className="pi-mono" style={{ fontSize: 10.5 }}>HEX</span>
          </label>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 4, marginLeft: "auto" }}>
          <button
            type="button"
            className="pi-icon-btn"
            title="Undo stroke"
            disabled={undoCount === 0}
            onClick={handleStrokeUndo}
          >
            <ArrowCounterClockwise size={14} />
          </button>
          <button
            type="button"
            className="pi-icon-btn"
            title="Redo stroke"
            disabled={redoCount === 0}
            onClick={handleStrokeRedo}
          >
            <ArrowClockwise size={14} />
          </button>
          <button
            type="button"
            className="pi-icon-btn"
            title="Zoom out"
            onClick={() => setZoom((z) => Math.max(70, z - 15))}
          >
            <MagnifyingGlassMinus size={14} />
          </button>
          <span className="pi-mono" style={{ fontSize: 11, minWidth: 36, textAlign: "center" }}>
            {zoom}%
          </span>
          <button
            type="button"
            className="pi-icon-btn"
            title="Zoom in"
            onClick={() => setZoom((z) => Math.min(150, z + 15))}
          >
            <MagnifyingGlassPlus size={14} />
          </button>
          <button
            type="button"
            className="pi-icon-btn"
            title={`Clear ${activeLayer} layer`}
            onClick={handleClearLayer}
          >
            <Trash size={14} />
          </button>
        </div>
      </div>

      {/* Interactive Layered Canvas Stage */}
      <div className="pi-draw-viewport">
        <div
          className={`pi-draw-stack ${showGrid ? "has-grid" : ""}`}
          style={{ width: `${zoom}%`, maxWidth: zoom > 100 ? "none" : "100%" }}
        >
          <canvas ref={bgCanvasRef} className="pi-draw-layer pi-draw-bg" />
          <canvas
            ref={sketchCanvasRef}
            className="pi-draw-layer pi-draw-sketch"
            style={{ opacity: showSketch ? 0.65 : 0 }}
          />
          <canvas ref={inkCanvasRef} className="pi-draw-layer pi-draw-ink" />
          <canvas
            ref={previewCanvasRef}
            className="pi-draw-layer pi-draw-interactive"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          />
        </div>
      </div>

      {/* Status Footer */}
      <div className="pi-draw-footer">
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span className="pi-mono pi-muted" style={{ fontSize: 11 }}>
            {pointerModeLabel} · Layer: <strong>{activeLayer.toUpperCase()}</strong>
          </span>
          <label className="pi-check-chip" style={{ padding: "2px 7px", fontSize: 11 }}>
            <input
              type="checkbox"
              checked={pressureEnabled}
              onChange={(e) => setPressureEnabled(e.target.checked)}
            />
            Stylus Pressure
          </label>
        </div>
        <button
          type="button"
          className="pi-btn pi-btn-primary pi-btn-sm"
          onClick={commitInkToPanel}
        >
          <Check size={14} />
          {savedPulse ? "Ink Saved to Page" : "Save Ink Layer"}
        </button>
      </div>
    </div>
  );
}
