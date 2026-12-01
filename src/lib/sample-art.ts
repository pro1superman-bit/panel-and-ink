import type { BackdropMood, FontStyle, HighlightColor, PanelItem } from "./local-store";

export const DEFAULT_PANELS: PanelItem[] = [
  {
    id: "page-01",
    beat: "Cover",
    title: "Rain on Platform 9",
    dialogue: "11:42 PM. The last express never stops here.",
    subText: "EPISODE 14 · SEASON 1",
    sfx: "SHHHHH...",
    highlightBadge: "NEW EPISODE",
    gutterPx: 72,
    aspectRatio: 1.15,
    source: "sample",
    sampleVariant: 0,
    bubbleStyle: "caption",
    fontStyle: "jakarta",
    fontSize: 28,
    textColor: "#121214",
    textAlign: "center",
    highlightColor: "yellow",
    frameStyle: "classic",
    backdropMood: "midnight",
  },
  {
    id: "page-02",
    beat: "Dialogue",
    title: "Red Umbrella",
    dialogue: "You promised you wouldn't wait in the storm.",
    subText: "",
    sfx: "TAP · TAP",
    highlightBadge: "",
    gutterPx: 108,
    aspectRatio: 1.2,
    source: "sample",
    sampleVariant: 1,
    bubbleStyle: "speech",
    fontStyle: "comic",
    fontSize: 27,
    textColor: "#121214",
    textAlign: "center",
    highlightColor: "none",
    frameStyle: "double",
    backdropMood: "bristol",
  },
  {
    id: "page-03",
    beat: "Reveal",
    title: "Headlight Burst",
    dialogue: "WAIT—THAT'S NOT THE 11:45 TRAIN!",
    subText: "",
    sfx: "KRA-KOOM!",
    highlightBadge: "PLOT TWIST",
    gutterPx: 136,
    aspectRatio: 1.18,
    source: "sample",
    sampleVariant: 2,
    bubbleStyle: "shout",
    fontStyle: "impact",
    fontSize: 30,
    textColor: "#121214",
    textAlign: "center",
    highlightColor: "vermilion",
    frameStyle: "vermilion",
    backdropMood: "midnight",
  },
  {
    id: "page-04",
    beat: "Cliffhanger",
    title: "Dropped Brass Key",
    dialogue: "TO BE CONTINUED NEXT FRIDAY...",
    subText: "Tap heart & subscribe for Ep. 15",
    sfx: "CLINK.",
    highlightBadge: "CLIFFHANGER",
    gutterPx: 80,
    aspectRatio: 1.1,
    source: "sample",
    sampleVariant: 3,
    bubbleStyle: "caption",
    fontStyle: "mono",
    fontSize: 24,
    textColor: "#121214",
    textAlign: "center",
    highlightColor: "mint",
    frameStyle: "polaroid",
    backdropMood: "gold",
  },
];

export const PAGE_TEMPLATES: Array<{ label: string; desc: string; make: (idx: number) => PanelItem }> = [
  {
    label: "Title Cover",
    desc: "Bold episode opener with badge & subtitle",
    make: (idx) => ({
      id: `page-${Date.now()}-${idx}`,
      beat: "Cover",
      title: `Episode Cover ${idx + 1}`,
      dialogue: "CHAPTER TITLE GOES HERE",
      subText: "A NEW ARC BEGINS",
      sfx: "",
      highlightBadge: "NEW ARC",
      gutterPx: 96,
      aspectRatio: 1.22,
      source: "blank",
      bubbleStyle: "caption",
      fontStyle: "impact",
      fontSize: 34,
      textColor: "#121214",
      textAlign: "center",
      highlightColor: "yellow",
      frameStyle: "double",
      backdropMood: "sunset",
    }),
  },
  {
    label: "Dialogue Beat",
    desc: "Clean comic speech bubble on warm paper",
    make: (idx) => ({
      id: `page-${Date.now()}-${idx}`,
      beat: "Dialogue",
      title: `Dialogue Page ${idx + 1}`,
      dialogue: "Did you really think I wouldn't notice?",
      subText: "",
      sfx: "HMM...",
      highlightBadge: "",
      gutterPx: 88,
      aspectRatio: 1.15,
      source: "blank",
      bubbleStyle: "speech",
      fontStyle: "comic",
      fontSize: 27,
      textColor: "#121214",
      textAlign: "center",
      highlightColor: "none",
      frameStyle: "classic",
      backdropMood: "bristol",
    }),
  },
  {
    label: "Action Impact",
    desc: "Jagged shout bubble + vermilion frame + SFX",
    make: (idx) => ({
      id: `page-${Date.now()}-${idx}`,
      beat: "Action",
      title: `Action Impact ${idx + 1}`,
      dialogue: "MOVE! GET OUT OF THE WAY!",
      subText: "",
      sfx: "SLASH!!",
      highlightBadge: "ACTION PEAK",
      gutterPx: 56,
      aspectRatio: 1.2,
      source: "blank",
      bubbleStyle: "shout",
      fontStyle: "impact",
      fontSize: 32,
      textColor: "#121214",
      textAlign: "center",
      highlightColor: "vermilion",
      frameStyle: "vermilion",
      backdropMood: "midnight",
    }),
  },
  {
    label: "Quiet Reveal",
    desc: "Whisper bubble + generous dramatic pause",
    make: (idx) => ({
      id: `page-${Date.now()}-${idx}`,
      beat: "Reveal",
      title: `Quiet Reveal ${idx + 1}`,
      dialogue: "It was never about the key...",
      subText: "",
      sfx: "...",
      highlightBadge: "KEY CLUE",
      gutterPx: 156,
      aspectRatio: 1.18,
      source: "blank",
      bubbleStyle: "whisper",
      fontStyle: "serif",
      fontSize: 26,
      textColor: "#121214",
      textAlign: "center",
      highlightColor: "sky",
      frameStyle: "polaroid",
      backdropMood: "slate",
    }),
  },
  {
    label: "Author End Card",
    desc: "Thank readers, tease next drop & callout",
    make: (idx) => ({
      id: `page-${Date.now()}-${idx}`,
      beat: "Author Note",
      title: `Author Note ${idx + 1}`,
      dialogue: "Thanks for reading! Drop your theories below.",
      subText: "Next episode drops Friday at 6 PM",
      sfx: "HEART!",
      highlightBadge: "AUTHOR NOTE",
      gutterPx: 64,
      aspectRatio: 1.0,
      source: "blank",
      bubbleStyle: "caption",
      fontStyle: "jakarta",
      fontSize: 26,
      textColor: "#121214",
      textAlign: "center",
      highlightColor: "mint",
      frameStyle: "double",
      backdropMood: "gold",
    }),
  },
];

const FONT_MAP: Record<FontStyle, string> = {
  jakarta: '"Plus Jakarta Sans", sans-serif',
  comic: '"Comic Sans MS", "Chalkboard SE", "Plus Jakarta Sans", sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
  mono: '"JetBrains Mono", ui-monospace, monospace',
  impact: 'Impact, "Arial Black", "Plus Jakarta Sans", sans-serif',
};

const HIGHLIGHT_MAP: Record<HighlightColor, string | null> = {
  none: null,
  yellow: "#FEF08A",
  vermilion: "#FECDD3",
  mint: "#BBF7D0",
  sky: "#BAE6FD",
  ink: "#121214",
};

const MOOD_COLORS: Record<BackdropMood, [string, string]> = {
  bristol: ["#FAF9F6", "#F0ECE2"],
  white: ["#FFFFFF", "#F8FAFC"],
  midnight: ["#141418", "#23232B"],
  sunset: ["#FFF1E6", "#FDE2CF"],
  slate: ["#E2E8F0", "#CBD5E1"],
  gold: ["#FEF9E7", "#FDE68A"],
};

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 4);
}

/**
 * Renders any page (imported real image, built-in train art, or styled blank/template page)
 * WITH all live text styles, bubbles, highlight markers, badges, SFX stamps, and borders!
 */
export function drawStyledPage(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  panel: PanelItem,
  index: number,
  customImage?: HTMLImageElement | null
) {
  ctx.save();
  const [c1, c2] = MOOD_COLORS[panel.backdropMood || "bristol"];
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, c1);
  bgGrad.addColorStop(1, c2);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  const isFull = panel.frameStyle === "fullbleed";
  const pad = isFull ? 0 : Math.round(width * 0.048);
  const innerW = width - pad * 2;
  const bottomExtra = panel.frameStyle === "polaroid" ? Math.round(height * 0.08) : 0;
  const innerH = height - pad * 2 - bottomExtra;

  // Clip inner artwork area
  ctx.save();
  ctx.beginPath();
  ctx.rect(pad, pad, innerW, innerH);
  ctx.clip();

  if (customImage) {
    const scale = Math.max(innerW / customImage.naturalWidth, innerH / customImage.naturalHeight);
    const dw = customImage.naturalWidth * scale;
    const dh = customImage.naturalHeight * scale;
    ctx.drawImage(customImage, pad + (innerW - dw) / 2, pad + (innerH - dh) / 2, dw, dh);
  } else if (panel.source === "sample") {
    drawSampleArtworkOnly(ctx, pad, pad, innerW, innerH, panel.sampleVariant ?? index % 4, width);
  } else {
    // Clean drafting paper lines for template/blank pages
    ctx.strokeStyle = panel.backdropMood === "midnight" ? "rgba(250,249,246,0.08)" : "rgba(18,18,20,0.06)";
    ctx.lineWidth = 1;
    const step = Math.max(24, Math.round(width * 0.06));
    for (let x = pad; x < pad + innerW; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, pad);
      ctx.lineTo(x, pad + innerH);
      ctx.stroke();
    }
    for (let y = pad; y < pad + innerH; y += step) {
      ctx.beginPath();
      ctx.moveTo(pad, y);
      ctx.lineTo(pad + innerW, y);
      ctx.stroke();
    }
  }

  // Highlight Callout Badge (top-left pill)
  if (panel.highlightBadge?.trim()) {
    const bFont = Math.max(11, Math.round(width * 0.028));
    ctx.font = `800 ${bFont}px "JetBrains Mono", monospace`;
    const label = panel.highlightBadge.trim().toUpperCase();
    const tw = ctx.measureText(label).width;
    const bx = pad + Math.round(width * 0.04);
    const by = pad + Math.round(width * 0.04);
    const bw = tw + 22;
    const bh = bFont + 14;
    ctx.fillStyle = "#E11D48";
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = "#121214";
    ctx.lineWidth = Math.max(2, width * 0.004);
    ctx.strokeRect(bx, by, bw, bh);
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(label, bx + 11, by + bh / 2);
  }

  // Manga SFX Stamp (top-right tilted)
  if (panel.sfx?.trim()) {
    ctx.save();
    ctx.translate(pad + innerW * 0.74, pad + innerH * 0.19);
    ctx.rotate(-0.12);
    ctx.font = `900 ${Math.round(width * 0.056)}px ${FONT_MAP.impact}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = Math.max(5, width * 0.013);
    ctx.strokeStyle = "#FAF9F6";
    ctx.strokeText(panel.sfx.toUpperCase(), 0, 0);
    ctx.fillStyle = "#E11D48";
    ctx.fillText(panel.sfx.toUpperCase(), 0, 0);
    ctx.restore();
  }

  // Rich Styled Dialogue / Highlighted Text Box
  if (panel.dialogue?.trim()) {
    const scaleRatio = width / 600;
    const fSize = Math.max(13, Math.round((panel.fontSize || 26) * scaleRatio));
    ctx.font = `800 ${fSize}px ${FONT_MAP[panel.fontStyle || "jakarta"]}`;
    const boxW = innerW * 0.82;
    const lines = wrapLines(ctx, panel.dialogue, boxW - 36);
    const lineH = Math.round(fSize * 1.28);
    const boxH = Math.max(lineH + 28, lines.length * lineH + 30);
    const boxX = pad + (innerW - boxW) / 2;
    const boxY =
      panel.source === "blank"
        ? pad + (innerH - boxH) / 2
        : pad + innerH - boxH - Math.round(innerH * 0.07);

    // Bubble container
    if (panel.bubbleStyle !== "none") {
      ctx.save();
      ctx.fillStyle = "#FAF9F6";
      ctx.strokeStyle = "#121214";
      ctx.lineWidth = Math.max(2.5, width * 0.006);

      if (panel.bubbleStyle === "speech") {
        const r = Math.min(26, boxH / 2);
        ctx.beginPath();
        ctx.roundRect(boxX, boxY, boxW, boxH, r);
        ctx.fill();
        ctx.stroke();
      } else if (panel.bubbleStyle === "shout") {
        // Jagged manga shout starburst
        ctx.beginPath();
        const spikes = 16;
        for (let i = 0; i < spikes; i++) {
          const ang = (i / spikes) * Math.PI * 2;
          const rx = (i % 2 === 0 ? boxW * 0.56 : boxW * 0.48);
          const ry = (i % 2 === 0 ? boxH * 0.72 : boxH * 0.54);
          const px = boxX + boxW / 2 + Math.cos(ang) * rx;
          const py = boxY + boxH / 2 + Math.sin(ang) * ry;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (panel.bubbleStyle === "whisper") {
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.roundRect(boxX, boxY, boxW, boxH, 16);
        ctx.fill();
        ctx.stroke();
      } else {
        // Classic caption box with hard ink offset
        ctx.fillRect(boxX, boxY, boxW, boxH);
        ctx.strokeRect(boxX, boxY, boxW, boxH);
        ctx.fillStyle = "#121214";
        ctx.fillRect(boxX + 4, boxY + boxH, boxW, 4);
      }
      ctx.restore();
    }

    // Draw each line + optional Highlighter Marker Bar behind text!
    const hlColor = HIGHLIGHT_MAP[panel.highlightColor || "none"];
    ctx.textAlign = panel.textAlign || "center";
    ctx.textBaseline = "middle";
    const startY = boxY + boxH / 2 - ((lines.length - 1) * lineH) / 2;

    lines.forEach((ln, idx) => {
      const ly = startY + idx * lineH;
      const tw = ctx.measureText(ln).width;
      const tx =
        panel.textAlign === "left"
          ? boxX + 20
          : panel.textAlign === "right"
            ? boxX + boxW - 20
            : boxX + boxW / 2;

      if (hlColor) {
        const hx =
          panel.textAlign === "left"
            ? tx - 6
            : panel.textAlign === "right"
              ? tx - tw - 6
              : tx - tw / 2 - 6;
        ctx.fillStyle = hlColor;
        ctx.fillRect(hx, ly - fSize * 0.56, tw + 12, fSize * 1.12);
      }

      ctx.fillStyle =
        hlColor === "#121214" ? "#FAF9F6" : panel.textColor || "#121214";
      ctx.fillText(ln, tx, ly, boxW - 28);
    });
  }

  // Optional Subtitle / Caption strip
  if (panel.subText?.trim()) {
    const sf = Math.max(11, Math.round(width * 0.025));
    ctx.font = `700 ${sf}px "JetBrains Mono", monospace`;
    ctx.fillStyle = panel.backdropMood === "midnight" ? "#FEF08A" : "#52525B";
    ctx.textAlign = "center";
    ctx.fillText(panel.subText.trim().toUpperCase(), pad + innerW / 2, pad + innerH - sf * 0.9);
  }

  ctx.restore();

  // Outer Frame Border Styles
  if (!isFull) {
    ctx.strokeStyle = panel.frameStyle === "vermilion" ? "#E11D48" : "#121214";
    ctx.lineWidth = Math.max(3, width * (panel.frameStyle === "vermilion" ? 0.011 : 0.0075));
    ctx.strokeRect(pad, pad, innerW, innerH);

    if (panel.frameStyle === "double") {
      ctx.strokeStyle = "#121214";
      ctx.lineWidth = Math.max(1.5, width * 0.003);
      ctx.strokeRect(pad + 6, pad + 6, innerW - 12, innerH - 12);
    }

    if (panel.frameStyle === "polaroid") {
      ctx.fillStyle = "#121214";
      ctx.font = `700 ${Math.max(11, Math.round(width * 0.026))}px "JetBrains Mono", monospace`;
      ctx.textAlign = "center";
      ctx.fillText(
        `PAGE ${String(index + 1).padStart(2, "0")} · ${panel.title.toUpperCase()}`,
        width / 2,
        pad + innerH + bottomExtra * 0.62
      );
    }
  }

  ctx.restore();
}

function drawSampleArtworkOnly(
  ctx: CanvasRenderingContext2D,
  padX: number,
  padY: number,
  innerW: number,
  innerH: number,
  variant: number,
  width: number
) {
  if (variant === 0) {
    const sky = ctx.createLinearGradient(0, padY, 0, padY + innerH);
    sky.addColorStop(0, "#141418");
    sky.addColorStop(0.6, "#26262E");
    sky.addColorStop(1, "#111114");
    ctx.fillStyle = sky;
    ctx.fillRect(padX, padY, innerW, innerH);
    const hy = padY + innerH * 0.58;
    const vx = padX + innerW * 0.52;
    for (let i = 0; i < 3; i++) {
      const lx = padX + innerW * (0.22 + i * 0.28);
      const ly = padY + innerH * 0.24;
      const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, innerW * 0.16);
      g.addColorStop(0, "rgba(250,249,246,0.92)");
      g.addColorStop(1, "rgba(244,214,168,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, ly, innerW * 0.16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "#E11D48";
    ctx.lineWidth = Math.max(3, width * 0.009);
    ctx.beginPath();
    ctx.moveTo(vx - innerW * 0.06, hy);
    ctx.lineTo(padX + innerW * 0.12, padY + innerH);
    ctx.stroke();
  } else if (variant === 1) {
    ctx.fillStyle = "#F2EFE8";
    ctx.fillRect(padX, padY, innerW, innerH);
    const cx = padX + innerW * 0.54;
    const cy = padY + innerH * 0.44;
    const r = innerW * 0.42;
    ctx.fillStyle = "#E11D48";
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#121214";
    ctx.lineWidth = Math.max(3, width * 0.008);
    ctx.stroke();
    ctx.fillStyle = "#121214";
    ctx.beginPath();
    ctx.moveTo(cx - innerW * 0.17, padY + innerH);
    ctx.lineTo(cx - innerW * 0.11, cy + innerH * 0.08);
    ctx.quadraticCurveTo(cx, cy - innerH * 0.01, cx + innerW * 0.12, cy + innerH * 0.08);
    ctx.lineTo(cx + innerW * 0.2, padY + innerH);
    ctx.closePath();
    ctx.fill();
  } else if (variant === 2) {
    ctx.fillStyle = "#121214";
    ctx.fillRect(padX, padY, innerW, innerH);
    const cx = padX + innerW * 0.5;
    const cy = padY + innerH * 0.44;
    for (let i = 0; i < 56; i++) {
      const a = (Math.PI * 2 * i) / 56;
      ctx.strokeStyle = i % 5 === 0 ? "#E11D48" : "rgba(250,249,246,0.72)";
      ctx.lineWidth = Math.max(1.5, width * 0.004);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * innerW * 0.15, cy + Math.sin(a) * innerW * 0.15);
      ctx.lineTo(cx + Math.cos(a) * innerW * 0.85, cy + Math.sin(a) * innerW * 0.85);
      ctx.stroke();
    }
    const b = ctx.createRadialGradient(cx, cy, 4, cx, cy, innerW * 0.34);
    b.addColorStop(0, "#FFFFFF");
    b.addColorStop(1, "rgba(18,18,20,0)");
    ctx.fillStyle = b;
    ctx.beginPath();
    ctx.arc(cx, cy, innerW * 0.34, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = "#EAE6DC";
    ctx.fillRect(padX, padY, innerW, innerH);
    const kx = padX + innerW * 0.5;
    const ky = padY + innerH * 0.48;
    ctx.strokeStyle = "#E11D48";
    ctx.lineWidth = Math.max(6, width * 0.018);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(kx - innerW * 0.04, ky);
    ctx.bezierCurveTo(kx + innerW * 0.18, ky - innerH * 0.12, kx + innerW * 0.24, ky + innerH * 0.14, kx + innerW * 0.36, ky + innerH * 0.06);
    ctx.stroke();
    ctx.strokeStyle = "#121214";
    ctx.lineWidth = Math.max(4, width * 0.011);
    ctx.beginPath();
    ctx.arc(kx - innerW * 0.11, ky, innerW * 0.065, 0, Math.PI * 2);
    ctx.moveTo(kx - innerW * 0.045, ky);
    ctx.lineTo(kx + innerW * 0.14, ky);
    ctx.stroke();
  }
}

export interface ExportSlice {
  index: number;
  width: number;
  height: number;
  filename: string;
  dataUrl: string;
  sizeKb: number;
  startY: number;
  endY: number;
  crossesPanelTitle: string | null;
  crossesPanelNumber: number | null;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function estimateDataUrlKb(dataUrl: string): number {
  const base64 = dataUrl.split(",")[1] || "";
  return Math.max(1, Math.round((base64.length * 3) / 4 / 1024));
}

export async function generatePlatformSlices(
  panels: PanelItem[],
  imageMap: Record<string, string>,
  options: {
    platform: "webtoon" | "tapas";
    episodeSlug: string;
    gutterScale: number;
    canvasTheme: "bristol" | "white" | "ink";
    customSliceHeight?: number;
    firstCutOffsetPx?: number;
    onProgress?: (step: string) => void;
  }
): Promise<ExportSlice[]> {
  const targetWidth = options.platform === "webtoon" ? 800 : 940;
  const maxSliceHeight = Math.max(640, Math.min(1800, options.customSliceHeight || (options.platform === "webtoon" ? 1280 : 1400)));
  const firstCutOffset = Math.max(-240, Math.min(240, options.firstCutOffsetPx || 0));
  const bg = options.canvasTheme === "ink" ? "#121214" : options.canvasTheme === "white" ? "#FFFFFF" : "#FAF9F6";

  options.onProgress?.("Rendering styled pages in browser...");
  const rendered: Array<{ canvas: HTMLCanvasElement; gutterAfter: number; topY: number; bottomY: number; title: string; num: number }> = [];
  let layoutY = 36;

  for (let i = 0; i < panels.length; i++) {
    const panel = panels[i];
    const customSrc = imageMap[panel.id];
    const img = panel.source === "local-image" && customSrc ? await loadImage(customSrc) : null;
    const pCanvas = document.createElement("canvas");
    pCanvas.width = targetWidth;
    pCanvas.height = Math.max(160, Math.round(targetWidth * panel.aspectRatio));
    const pCtx = pCanvas.getContext("2d");
    if (pCtx) drawStyledPage(pCtx, pCanvas.width, pCanvas.height, panel, i, img);

    const gutterAfter = i === panels.length - 1 ? 48 : Math.round(panel.gutterPx * options.gutterScale * (targetWidth / 375));
    rendered.push({ canvas: pCanvas, gutterAfter, topY: layoutY, bottomY: layoutY + pCanvas.height, title: panel.title, num: i + 1 });
    layoutY += pCanvas.height + gutterAfter;
  }

  const totalHeight = Math.max(200, layoutY);
  options.onProgress?.("Checking slice boundaries...");
  const ranges: Array<{ start: number; end: number }> = [];
  let cursor = 0;
  while (cursor < totalHeight) {
    const rawH = ranges.length === 0 ? Math.max(480, Math.min(maxSliceHeight, maxSliceHeight + firstCutOffset)) : maxSliceHeight;
    const end = Math.min(totalHeight, cursor + rawH);
    ranges.push({ start: cursor, end });
    cursor = end;
  }

  options.onProgress?.(`Building ${ranges.length} numbered PNGs...`);
  const slices: ExportSlice[] = [];
  for (let s = 0; s < ranges.length; s++) {
    const { start, end } = ranges[s];
    const sliceH = Math.max(1, end - start);
    const sc = document.createElement("canvas");
    sc.width = targetWidth;
    sc.height = sliceH;
    const sCtx = sc.getContext("2d")!;
    sCtx.fillStyle = bg;
    sCtx.fillRect(0, 0, targetWidth, sliceH);
    for (const item of rendered) {
      if (item.bottomY > start && item.topY < end) {
        sCtx.drawImage(item.canvas, 0, item.topY - start);
      }
    }
    let crossesPanelTitle: string | null = null;
    let crossesPanelNumber: number | null = null;
    if (s < ranges.length - 1) {
      const hit = rendered.find((it) => end > it.topY + 18 && end < it.bottomY - 18);
      if (hit) {
        crossesPanelTitle = hit.title;
        crossesPanelNumber = hit.num;
      }
    }
    const dataUrl = sc.toDataURL("image/png");
    slices.push({
      index: s + 1,
      width: targetWidth,
      height: sliceH,
      filename: `${options.episodeSlug}-${options.platform}-slice-${String(s + 1).padStart(2, "0")}.png`,
      dataUrl,
      sizeKb: estimateDataUrlKb(dataUrl),
      startY: start,
      endY: end,
      crossesPanelTitle,
      crossesPanelNumber,
    });
  }
  return slices;
}

export async function generateContactSheet(slices: ExportSlice[], episodeLabel: string, episodeSlug: string): Promise<ExportSlice> {
  const cols = Math.min(3, Math.max(1, slices.length));
  const rows = Math.ceil(slices.length / cols);
  const thumbW = 280;
  const thumbH = 380;
  const gap = 28;
  const pad = 40;
  const headerH = 88;
  const width = pad * 2 + cols * thumbW + (cols - 1) * gap;
  const height = pad * 2 + headerH + rows * (thumbH + 50) + Math.max(0, rows - 1) * gap;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#FAF9F6";
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "#121214";
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, width - 28, height - 28);
  ctx.fillStyle = "#121214";
  ctx.font = '800 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`CONTACT SHEET — ${episodeLabel}`, pad, pad + 30);
  ctx.fillStyle = "#52525B";
  ctx.font = '600 14px "JetBrains Mono", monospace';
  ctx.fillText(`${slices.length} SLICES IN ORDER · PANEL & INK`, pad, pad + 56);

  for (let i = 0; i < slices.length; i++) {
    const sl = slices[i];
    const x = pad + (i % cols) * (thumbW + gap);
    const y = pad + headerH + Math.floor(i / cols) * (thumbH + 50 + gap);
    const img = await loadImage(sl.dataUrl);
    const sc = Math.min(thumbW / img.naturalWidth, thumbH / img.naturalHeight);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(x, y, thumbW, thumbH);
    ctx.drawImage(img, x + (thumbW - img.naturalWidth * sc) / 2, y + (thumbH - img.naturalHeight * sc) / 2, img.naturalWidth * sc, img.naturalHeight * sc);
    ctx.strokeStyle = sl.crossesPanelNumber ? "#E11D48" : "#121214";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, thumbW, thumbH);
    ctx.fillStyle = "#121214";
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText(`#${String(sl.index).padStart(2, "0")} · ${sl.width}×${sl.height} · ${sl.sizeKb} KB`, x, y + thumbH + 22);
  }
  const dataUrl = canvas.toDataURL("image/png");
  return {
    index: 0,
    width,
    height,
    filename: `${episodeSlug}-contact-sheet.png`,
    dataUrl,
    sizeKb: estimateDataUrlKb(dataUrl),
    startY: 0,
    endY: height,
    crossesPanelTitle: null,
    crossesPanelNumber: null,
  };
}
