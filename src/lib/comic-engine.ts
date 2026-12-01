import type {
  BackdropMood,
  DestinationId,
  EpisodeItem,
  ExportPreset,
  FontStyle,
  HighlightColor,
  PanelItem,
} from "./workspace-store";

export interface DestinationSpec {
  id: DestinationId;
  name: string;
  category: "Vertical Comic" | "Social Feed" | "Reader Bundle";
  width: number;
  maxHeight: number;
  mode: "vertical-slice" | "card-set" | "pdf";
  maxFileKb: number;
  maxTotalMb: number;
  maxItems?: number;
  formatsLabel: string;
  aspectNote: string;
  supportStatus: "Local Export + Dashboard Link" | "Local Export Only";
  dashboardUrl?: string;
  rulesSummary: string;
}

export const DESTINATIONS: DestinationSpec[] = [
  {
    id: "webtoon",
    name: "WEBTOON Canvas",
    category: "Vertical Comic",
    width: 800,
    maxHeight: 1280,
    mode: "vertical-slice",
    maxFileKb: 2048,
    maxTotalMb: 20,
    formatsLabel: "PNG or JPEG",
    aspectNote: "800 × 1280px max slice",
    supportStatus: "Local Export + Dashboard Link",
    dashboardUrl: "https://www.webtoons.com/en/challenge/dashboard",
    rulesSummary: "800px wide, max 1280px tall per slice, under 2 MB per file and 20 MB total.",
  },
  {
    id: "tapas",
    name: "Tapas",
    category: "Vertical Comic",
    width: 940,
    maxHeight: 1400,
    mode: "vertical-slice",
    maxFileKb: 2048,
    maxTotalMb: 40,
    formatsLabel: "PNG or JPEG",
    aspectNote: "940 × 1400px max slice",
    supportStatus: "Local Export + Dashboard Link",
    dashboardUrl: "https://tapas.io/dashboard",
    rulesSummary: "940px wide, recommended 1400px max slice height, under 2 MB per image.",
  },
  {
    id: "globalcomix",
    name: "GlobalComix",
    category: "Vertical Comic",
    width: 1200,
    maxHeight: 1800,
    mode: "vertical-slice",
    maxFileKb: 5120,
    maxTotalMb: 100,
    formatsLabel: "PNG or JPEG",
    aspectNote: "1200 × 1800px vertical",
    supportStatus: "Local Export + Dashboard Link",
    dashboardUrl: "https://globalcomix.com/publish",
    rulesSummary: "High-resolution 1200px vertical slices or pages, under 5 MB per file.",
  },
  {
    id: "instagram",
    name: "Instagram Carousel",
    category: "Social Feed",
    width: 1080,
    maxHeight: 1350,
    mode: "card-set",
    maxFileKb: 4096,
    maxTotalMb: 30,
    maxItems: 10,
    formatsLabel: "JPEG or PNG",
    aspectNote: "1080 × 1350px (4:5)",
    supportStatus: "Local Export Only",
    rulesSummary: "4:5 portrait carousel cards (up to 10 slides) ready to post from your device.",
  },
  {
    id: "social-promo",
    name: "X / Bluesky Feed",
    category: "Social Feed",
    width: 1200,
    maxHeight: 1500,
    mode: "card-set",
    maxFileKb: 4096,
    maxTotalMb: 20,
    maxItems: 4,
    formatsLabel: "PNG or JPEG",
    aspectNote: "1200 × 1500px (up to 4)",
    supportStatus: "Local Export Only",
    rulesSummary: "Up to 4 crisp teaser panels framed for social timelines without awkward cropping.",
  },
  {
    id: "pdf",
    name: "Reader / Print PDF",
    category: "Reader Bundle",
    width: 1200,
    maxHeight: 1600,
    mode: "pdf",
    maxFileKb: 25600,
    maxTotalMb: 50,
    formatsLabel: "Multi-page PDF",
    aspectNote: "1200px wide pages",
    supportStatus: "Local Export Only",
    rulesSummary: "Single offline-ready PDF bundle of every page, assembled locally in your browser.",
  },
];

export const PAGE_TEMPLATES: Array<{ label: string; desc: string; make: (idx: number, scene?: string) => PanelItem }> = [
  {
    label: "Title Cover",
    desc: "Bold episode opener with badge & subtitle",
    make: (idx, scene) => ({
      id: `page-${Date.now()}-${idx}`,
      scene: scene || `Scene ${idx + 1} — Opening`,
      beat: "Cover",
      title: `Episode Cover ${idx + 1}`,
      speaker: "Narrator",
      dialogue: "CHAPTER TITLE GOES HERE",
      subText: "A NEW ARC BEGINS",
      sfx: "",
      highlightBadge: "NEW ARC",
      notes: "",
      gutterPx: 96,
      aspectRatio: 1.22,
      pageLayout: "standard",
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
    make: (idx, scene) => ({
      id: `page-${Date.now()}-${idx}`,
      scene: scene || "Scene 1 — Dialogue",
      beat: "Dialogue",
      title: `Dialogue Page ${idx + 1}`,
      speaker: "Character",
      dialogue: "Did you really think I wouldn't notice?",
      subText: "",
      sfx: "HMM...",
      highlightBadge: "",
      notes: "",
      gutterPx: 88,
      aspectRatio: 1.15,
      pageLayout: "standard",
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
    make: (idx, scene) => ({
      id: `page-${Date.now()}-${idx}`,
      scene: scene || "Scene 2 — Action",
      beat: "Action",
      title: `Action Impact ${idx + 1}`,
      speaker: "Hero",
      dialogue: "MOVE! GET OUT OF THE WAY!",
      subText: "",
      sfx: "SLASH!!",
      highlightBadge: "ACTION PEAK",
      notes: "",
      gutterPx: 56,
      aspectRatio: 1.2,
      pageLayout: "standard",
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
    make: (idx, scene) => ({
      id: `page-${Date.now()}-${idx}`,
      scene: scene || "Scene 3 — Reveal",
      beat: "Reveal",
      title: `Quiet Reveal ${idx + 1}`,
      speaker: "Narrator",
      dialogue: "It was never about the key...",
      subText: "",
      sfx: "...",
      highlightBadge: "KEY CLUE",
      notes: "",
      gutterPx: 156,
      aspectRatio: 1.52,
      pageLayout: "tall-beat",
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
    make: (idx, scene) => ({
      id: `page-${Date.now()}-${idx}`,
      scene: scene || "Outro — Author Note",
      beat: "Author Note",
      title: `Author Note ${idx + 1}`,
      speaker: "Creator",
      dialogue: "Thanks for reading! Drop your theories below.",
      subText: "Next episode drops Friday at 6 PM",
      sfx: "HEART!",
      highlightBadge: "AUTHOR NOTE",
      notes: "",
      gutterPx: 64,
      aspectRatio: 1.0,
      pageLayout: "square-card",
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

export function drawStyledPage(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  panel: PanelItem,
  index: number,
  customImage?: HTMLImageElement | null,
  drawingImage?: HTMLImageElement | null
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

  if (panel.dialogue?.trim()) {
    const scaleRatio = width / 600;
    const fSize = Math.max(13, Math.round((panel.fontSize || 26) * scaleRatio));
    ctx.font = `800 ${fSize}px ${FONT_MAP[panel.fontStyle || "jakarta"]}`;
    const boxW = innerW * 0.82;
    const lines = wrapLines(ctx, panel.dialogue, boxW - 36);
    const lineH = Math.round(fSize * 1.28);
    const boxH = Math.max(lineH + 28, lines.length * lineH + 30);
    const boxX = pad + (innerW - boxW) / 2;
    const pos = panel.bubblePosition || (panel.source === "blank" ? "center" : "bottom");
    const boxY =
      pos === "top"
        ? pad + Math.round(innerH * 0.12)
        : pos === "center"
          ? pad + (innerH - boxH) / 2
          : pad + innerH - boxH - Math.round(innerH * 0.07);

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
        ctx.beginPath();
        const spikes = 16;
        for (let i = 0; i < spikes; i++) {
          const ang = (i / spikes) * Math.PI * 2;
          const rx = i % 2 === 0 ? boxW * 0.56 : boxW * 0.48;
          const ry = i % 2 === 0 ? boxH * 0.72 : boxH * 0.54;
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
        ctx.fillRect(boxX, boxY, boxW, boxH);
        ctx.strokeRect(boxX, boxY, boxW, boxH);
        ctx.fillStyle = "#121214";
        ctx.fillRect(boxX + 4, boxY + boxH, boxW, 4);
      }
      ctx.restore();
    }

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

      ctx.fillStyle = hlColor === "#121214" ? "#FAF9F6" : panel.textColor || "#121214";
      ctx.fillText(ln, tx, ly, boxW - 28);
    });
  }

  if (panel.subText?.trim()) {
    const sf = Math.max(11, Math.round(width * 0.025));
    ctx.font = `700 ${sf}px "JetBrains Mono", monospace`;
    ctx.fillStyle = panel.backdropMood === "midnight" ? "#FEF08A" : "#52525B";
    ctx.textAlign = "center";
    ctx.fillText(panel.subText.trim().toUpperCase(), pad + innerW / 2, pad + innerH - sf * 0.9);
  }

  ctx.restore();

  if (drawingImage) {
    ctx.drawImage(drawingImage, 0, 0, width, height);
  }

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
    ctx.bezierCurveTo(
      kx + innerW * 0.18,
      ky - innerH * 0.12,
      kx + innerW * 0.24,
      ky + innerH * 0.14,
      kx + innerW * 0.36,
      ky + innerH * 0.06
    );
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
  previewUrl: string;
  sizeKb: number;
  mimeType: string;
  crossesPanelTitle: string | null;
  crossesPanelNumber: number | null;
  exceedsLimit: boolean;
}

export interface DestinationExportResult {
  destination: DestinationSpec;
  items: ExportSlice[];
  contactSheet: ExportSlice | null;
  totalKb: number;
  warnings: string[];
  generatedAt: string;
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

export function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "episode";
}

function formatFilename(
  pattern: string,
  seriesSlug: string,
  epSlug: string,
  destId: string,
  num: number,
  ext: string
): string {
  const base = (pattern || "{series}-{ep}-{dest}-{num}")
    .replaceAll("{series}", seriesSlug)
    .replaceAll("{ep}", epSlug)
    .replaceAll("{dest}", destId)
    .replaceAll("{num}", String(num).padStart(2, "0"));
  return `${slugify(base)}.${ext}`;
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Canvas encode failed"))),
      mime,
      quality
    );
  });
}

function buildMultiPagePdfFromJpegs(
  pages: Array<{ jpegBytes: Uint8Array; width: number; height: number }>
): Blob {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let cursor = 0;

  const pushStr = (s: string) => {
    const bytes = encoder.encode(s);
    chunks.push(bytes);
    cursor += bytes.length;
  };
  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    cursor += b.length;
  };

  pushStr("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  offsets.push(cursor);
  pushStr("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  const kidsRefs = pages.map((_, idx) => `${3 + idx * 3} 0 R`).join(" ");
  offsets.push(cursor);
  pushStr(`2 0 obj\n<< /Type /Pages /Kids [${kidsRefs}] /Count ${pages.length} >>\nendobj\n`);

  pages.forEach((p, idx) => {
    const pageObjId = 3 + idx * 3;
    const imgObjId = pageObjId + 1;
    const contentObjId = pageObjId + 2;
    const pageW = 595;
    const pageH = Math.max(200, Math.round((p.height / Math.max(1, p.width)) * pageW));

    offsets.push(cursor);
    pushStr(
      `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 ${imgObjId} 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`
    );
    offsets.push(cursor);
    pushStr(
      `${imgObjId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${p.width} /Height ${p.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpegBytes.length} >>\nstream\n`
    );
    pushBytes(p.jpegBytes);
    pushStr("\nendstream\nendobj\n");
    const contentStream = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;
    offsets.push(cursor);
    pushStr(`${contentObjId} 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`);
  });

  const xrefStart = cursor;
  pushStr(`xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n`);
  offsets.forEach((off) => pushStr(`${String(off).padStart(10, "0")} 00000 n \n`));
  pushStr(`trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`);
  return new Blob(chunks as BlobPart[], { type: "application/pdf" });
}

export async function generateDestinationExport(
  dest: DestinationSpec,
  seriesTitle: string,
  episode: EpisodeItem,
  imageMap: Record<string, string>,
  preset: ExportPreset,
  options?: {
    customSliceHeight?: number;
    firstCutOffsetPx?: number;
    drawingMap?: Record<string, string>;
    onProgress?: (msg: string) => void;
  }
): Promise<DestinationExportResult> {
  const seriesSlug = slugify(seriesTitle);
  const epSlug = slugify(`${episode.number}-${episode.title}`);
  const bg =
    episode.canvasTheme === "ink"
      ? "#121214"
      : episode.canvasTheme === "white"
        ? "#FFFFFF"
        : "#FAF9F6";
  const mime = dest.id === "instagram" && preset.format === "image/webp" ? "image/jpeg" : preset.format;
  const ext = mime === "image/jpeg" ? "jpg" : mime === "image/webp" ? "webp" : "png";
  const q = mime === "image/png" ? undefined : preset.quality / 100;

  const warnings: string[] = [];
  const items: ExportSlice[] = [];

  if (dest.mode === "pdf") {
    options?.onProgress?.(`Building ${dest.name}...`);
    const pdfPages: Array<{ jpegBytes: Uint8Array; width: number; height: number }> = [];
    let firstPreview = "";
    for (let i = 0; i < episode.panels.length; i++) {
      const panel = episode.panels[i];
      const customSrc = imageMap[panel.id];
      const drawSrc = options?.drawingMap?.[panel.id];
      const img = panel.source === "local-image" && customSrc ? await loadImage(customSrc) : null;
      const drawImg = drawSrc ? await loadImage(drawSrc) : null;
      const c = document.createElement("canvas");
      c.width = dest.width;
      c.height = Math.max(300, Math.round(dest.width * panel.aspectRatio));
      const ctx = c.getContext("2d")!;
      drawStyledPage(ctx, c.width, c.height, panel, i, img, drawImg);
      if (!firstPreview) firstPreview = c.toDataURL("image/jpeg", 0.72);
      const jpgBlob = await canvasToBlob(c, "image/jpeg", 0.88);
      pdfPages.push({
        jpegBytes: new Uint8Array(await jpgBlob.arrayBuffer()),
        width: c.width,
        height: c.height,
      });
    }
    const pdfBlob = buildMultiPagePdfFromJpegs(pdfPages);
    const dataUrl = await new Promise<string>((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.readAsDataURL(pdfBlob);
    });
    const sizeKb = Math.max(1, Math.round(pdfBlob.size / 1024));
    items.push({
      index: 1,
      width: dest.width,
      height: pdfPages[0]?.height || dest.maxHeight,
      filename: `${seriesSlug}-${epSlug}-reader.pdf`,
      dataUrl,
      previewUrl: firstPreview,
      sizeKb,
      mimeType: "application/pdf",
      crossesPanelTitle: null,
      crossesPanelNumber: null,
      exceedsLimit: sizeKb > dest.maxFileKb,
    });
    return {
      destination: dest,
      items,
      contactSheet: null,
      totalKb: sizeKb,
      warnings,
      generatedAt: new Date().toISOString(),
    };
  }

  if (dest.mode === "card-set") {
    const limit = dest.maxItems || episode.panels.length;
    const panelsToExport = episode.panels.slice(0, limit);
    if (episode.panels.length > limit) {
      warnings.push(
        `${dest.name} supports up to ${limit} cards per post; exported the first ${limit} of ${episode.panels.length} pages.`
      );
    }
    for (let i = 0; i < panelsToExport.length; i++) {
      options?.onProgress?.(`Rendering ${dest.name} card ${i + 1}/${panelsToExport.length}...`);
      const panel = panelsToExport[i];
      const customSrc = imageMap[panel.id];
      const drawSrc = options?.drawingMap?.[panel.id];
      const img = panel.source === "local-image" && customSrc ? await loadImage(customSrc) : null;
      const drawImg = drawSrc ? await loadImage(drawSrc) : null;
      const c = document.createElement("canvas");
      c.width = dest.width;
      c.height = dest.maxHeight;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, c.width, c.height);

      // Fit styled page cleanly into the social card with crisp drafting margin
      const pageCanvas = document.createElement("canvas");
      pageCanvas.width = dest.width - 64;
      pageCanvas.height = Math.max(240, Math.round(pageCanvas.width * panel.aspectRatio));
      drawStyledPage(pageCanvas.getContext("2d")!, pageCanvas.width, pageCanvas.height, panel, i, img, drawImg);

      const scale = Math.min((c.width - 56) / pageCanvas.width, (c.height - 96) / pageCanvas.height);
      const dw = Math.round(pageCanvas.width * scale);
      const dh = Math.round(pageCanvas.height * scale);
      ctx.drawImage(pageCanvas, Math.round((c.width - dw) / 2), Math.round((c.height - dh - 30) / 2), dw, dh);

      // Subtle footer caption strip
      ctx.fillStyle = episode.canvasTheme === "ink" ? "rgba(250,249,246,0.72)" : "#52525B";
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText(
        `${seriesTitle.toUpperCase()} · ${episode.number} · SLIDE ${i + 1}/${panelsToExport.length}`,
        c.width / 2,
        c.height - 26
      );

      const dataUrl = c.toDataURL(mime, q);
      const sizeKb = estimateDataUrlKb(dataUrl);
      const exceeds = sizeKb > dest.maxFileKb;
      if (exceeds) warnings.push(`Card #${i + 1} (${sizeKb} KB) exceeds ${dest.name}'s ${dest.maxFileKb} KB limit.`);
      items.push({
        index: i + 1,
        width: c.width,
        height: c.height,
        filename: formatFilename(preset.filenamePattern, seriesSlug, epSlug, dest.id, i + 1, ext),
        dataUrl,
        previewUrl: dataUrl,
        sizeKb,
        mimeType: mime,
        crossesPanelTitle: null,
        crossesPanelNumber: null,
        exceedsLimit: exceeds,
      });
    }
    const totalKb = items.reduce((acc, s) => acc + s.sizeKb, 0);
    return {
      destination: dest,
      items,
      contactSheet: null,
      totalKb,
      warnings,
      generatedAt: new Date().toISOString(),
    };
  }

  // Vertical comic slicer (WEBTOON, Tapas, GlobalComix)
  const targetWidth = dest.width;
  const maxSliceHeight = Math.max(
    640,
    Math.min(dest.maxHeight, options?.customSliceHeight || dest.maxHeight)
  );
  const firstCutOffset = Math.max(-240, Math.min(240, options?.firstCutOffsetPx || 0));

  options?.onProgress?.(`Rendering ${dest.name} pages (${targetWidth}px)...`);
  const rendered: Array<{
    canvas: HTMLCanvasElement;
    topY: number;
    bottomY: number;
    title: string;
    num: number;
  }> = [];
  let layoutY = 36;

  for (let i = 0; i < episode.panels.length; i++) {
    const panel = episode.panels[i];
    const customSrc = imageMap[panel.id];
    const drawSrc = options?.drawingMap?.[panel.id];
    const img = panel.source === "local-image" && customSrc ? await loadImage(customSrc) : null;
    const drawImg = drawSrc ? await loadImage(drawSrc) : null;
    const pCanvas = document.createElement("canvas");
    pCanvas.width = targetWidth;
    pCanvas.height = Math.max(160, Math.round(targetWidth * panel.aspectRatio));
    drawStyledPage(pCanvas.getContext("2d")!, pCanvas.width, pCanvas.height, panel, i, img, drawImg);
    const gutterAfter =
      i === episode.panels.length - 1
        ? 48
        : Math.round(panel.gutterPx * episode.gutterScale * (targetWidth / 375));
    rendered.push({
      canvas: pCanvas,
      topY: layoutY,
      bottomY: layoutY + pCanvas.height,
      title: panel.title,
      num: i + 1,
    });
    layoutY += pCanvas.height + gutterAfter;
  }

  const totalHeight = Math.max(200, layoutY);
  const ranges: Array<{ start: number; end: number }> = [];
  let cursor = 0;
  while (cursor < totalHeight) {
    const rawH =
      ranges.length === 0
        ? Math.max(480, Math.min(maxSliceHeight, maxSliceHeight + firstCutOffset))
        : maxSliceHeight;
    const end = Math.min(totalHeight, cursor + rawH);
    ranges.push({ start: cursor, end });
    cursor = end;
  }

  options?.onProgress?.(`Slicing ${ranges.length} files for ${dest.name}...`);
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
    const dataUrl = sc.toDataURL(mime, q);
    const sizeKb = estimateDataUrlKb(dataUrl);
    const exceeds = sizeKb > dest.maxFileKb;
    if (exceeds) {
      warnings.push(`Slice #${s + 1} (${sizeKb} KB) exceeds ${dest.name}'s ${dest.maxFileKb} KB file limit.`);
    }
    if (crossesPanelNumber !== null) {
      warnings.push(`Slice #${s + 1} boundary crosses inside Page ${crossesPanelNumber} (${crossesPanelTitle}).`);
    }
    items.push({
      index: s + 1,
      width: targetWidth,
      height: sliceH,
      filename: formatFilename(preset.filenamePattern, seriesSlug, epSlug, dest.id, s + 1, ext),
      dataUrl,
      previewUrl: dataUrl,
      sizeKb,
      mimeType: mime,
      crossesPanelTitle,
      crossesPanelNumber,
      exceedsLimit: exceeds,
    });
  }

  const totalKb = items.reduce((acc, s) => acc + s.sizeKb, 0);
  if (totalKb > dest.maxTotalMb * 1024) {
    warnings.push(`Total episode size (${(totalKb / 1024).toFixed(1)} MB) exceeds ${dest.name}'s ${dest.maxTotalMb} MB limit.`);
  }

  const contactSheet = preset.includeContactSheet
    ? await generateContactSheet(items, `${episode.number} — ${episode.title} (${dest.name})`, `${epSlug}-${dest.id}`)
    : null;

  return {
    destination: dest,
    items,
    contactSheet,
    totalKb,
    warnings,
    generatedAt: new Date().toISOString(),
  };
}

export async function generateContactSheet(
  slices: ExportSlice[],
  episodeLabel: string,
  slug: string
): Promise<ExportSlice> {
  const cols = Math.min(3, Math.max(1, slices.length));
  const rows = Math.ceil(slices.length / cols);
  const thumbW = 260;
  const thumbH = 350;
  const gap = 24;
  const pad = 36;
  const headerH = 82;
  const width = pad * 2 + cols * thumbW + (cols - 1) * gap;
  const height = pad * 2 + headerH + rows * (thumbH + 46) + Math.max(0, rows - 1) * gap;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#FAF9F6";
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "#121214";
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, width - 24, height - 24);
  ctx.fillStyle = "#121214";
  ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`CONTACT SHEET — ${episodeLabel}`, pad, pad + 26);
  ctx.fillStyle = "#52525B";
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillText(`${slices.length} SLICES IN ORDER · PANEL & INK`, pad, pad + 50);

  for (let i = 0; i < slices.length; i++) {
    const sl = slices[i];
    const x = pad + (i % cols) * (thumbW + gap);
    const y = pad + headerH + Math.floor(i / cols) * (thumbH + 46 + gap);
    const img = await loadImage(sl.previewUrl);
    const sc = Math.min(thumbW / img.naturalWidth, thumbH / img.naturalHeight);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(x, y, thumbW, thumbH);
    ctx.drawImage(
      img,
      x + (thumbW - img.naturalWidth * sc) / 2,
      y + (thumbH - img.naturalHeight * sc) / 2,
      img.naturalWidth * sc,
      img.naturalHeight * sc
    );
    ctx.strokeStyle = sl.crossesPanelNumber ? "#E11D48" : "#121214";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, thumbW, thumbH);
    ctx.fillStyle = "#121214";
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillText(`#${String(sl.index).padStart(2, "0")} · ${sl.width}×${sl.height} · ${sl.sizeKb} KB`, x, y + thumbH + 20);
  }
  const dataUrl = canvas.toDataURL("image/png");
  return {
    index: 0,
    width,
    height,
    filename: `${slug}-contact-sheet.png`,
    dataUrl,
    previewUrl: dataUrl,
    sizeKb: estimateDataUrlKb(dataUrl),
    mimeType: "image/png",
    crossesPanelTitle: null,
    crossesPanelNumber: null,
    exceedsLimit: false,
  };
}

// --- Readability & Quality Audit ---

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return [18, 18, 20];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export interface QualityFinding {
  id: string;
  severity: "pass" | "warning" | "info";
  category: "Lettering" | "Contrast" | "Pacing" | "Export Quality";
  pageLabel: string;
  message: string;
}

export function runEpisodeQualityAudit(episode: EpisodeItem): QualityFinding[] {
  const findings: QualityFinding[] = [];

  episode.panels.forEach((p, idx) => {
    const pageLabel = `P${String(idx + 1).padStart(2, "0")} · ${p.title}`;

    // 1. Phone lettering readability
    if (p.dialogue.trim()) {
      const phonePx = Math.round((p.fontSize * 375) / 600);
      if (phonePx < 13) {
        findings.push({
          id: `font-${p.id}`,
          severity: "warning",
          category: "Lettering",
          pageLabel,
          message: `Text scales to ~${phonePx}px on a 375px phone. Raise font size to 22px+ for comfortable reading.`,
        });
      }
      if (p.dialogue.length > 68) {
        findings.push({
          id: `len-${p.id}`,
          severity: "warning",
          category: "Lettering",
          pageLabel,
          message: `${p.dialogue.length} characters in one bubble. Consider splitting across two beats for mobile scroll flow.`,
        });
      }

      // 2. Contrast ratio check
      const hlHex = HIGHLIGHT_MAP[p.highlightColor];
      const effFg = hlHex === "#121214" ? "#FAF9F6" : p.textColor;
      const effBg =
        hlHex ||
        (p.bubbleStyle !== "none" ? "#FAF9F6" : MOOD_COLORS[p.backdropMood || "bristol"][0]);
      const ratio = contrastRatio(effFg, effBg);
      if (ratio < 4.5) {
        findings.push({
          id: `contrast-${p.id}`,
          severity: "warning",
          category: "Contrast",
          pageLabel,
          message: `Text contrast is ${ratio}:1 (target ≥ 4.5:1). Pick darker ink or a lighter bubble/highlight.`,
        });
      }
    }

    // 3. Pacing gap check
    if (idx < episode.panels.length - 1) {
      const g = Math.round(p.gutterPx * episode.gutterScale);
      if (g < 40) {
        findings.push({
          id: `gap-tight-${p.id}`,
          severity: "info",
          category: "Pacing",
          pageLabel,
          message: `Tight ${g}px gap after this page — works well for rapid action cuts.`,
        });
      } else if (g > 210) {
        findings.push({
          id: `gap-wide-${p.id}`,
          severity: "info",
          category: "Pacing",
          pageLabel,
          message: `Wide ${g}px pause — great for suspense, verify it doesn't feel empty on phone scroll.`,
        });
      }
    }

    // 4. Missing panel content check
    if (p.source === "blank" && !p.dialogue.trim() && !p.sfx.trim()) {
      findings.push({
        id: `empty-${p.id}`,
        severity: "warning",
        category: "Export Quality",
        pageLabel,
        message: "Panel has no imported art, dialogue, or SFX yet. Import art, draw on it, or remove before release.",
      });
    }

    // 5. Resolution check for imported art
    if (p.source === "local-image" && p.imageWidth && p.imageWidth < 800) {
      findings.push({
        id: `res-${p.id}`,
        severity: "warning",
        category: "Export Quality",
        pageLabel,
        message: `Imported image is ${p.imageWidth}px wide — it will upscale slightly for 800px+ platforms.`,
      });
    }
  });

  // 6. Inconsistent imported image widths check
  const importedWidths = episode.panels
    .filter((p) => p.source === "local-image" && p.imageWidth)
    .map((p) => p.imageWidth as number);
  if (importedWidths.length >= 2) {
    const minW = Math.min(...importedWidths);
    const maxW = Math.max(...importedWidths);
    if (maxW - minW > 200) {
      findings.push({
        id: "inconsistent-widths",
        severity: "warning",
        category: "Export Quality",
        pageLabel: "Across imported pages",
        message: `Imported art widths vary from ${minW}px to ${maxW}px. All panels will be scaled to target width on export—verify line weights match.`,
      });
    }
  }

  if (findings.filter((f) => f.severity === "warning").length === 0) {
    findings.unshift({
      id: "audit-pass",
      severity: "pass",
      category: "Export Quality",
      pageLabel: `${episode.panels.length} pages checked`,
      message: "All pages pass phone readability, WCAG contrast (≥ 4.5:1), and resolution checks.",
    });
  }

  return findings;
}

// --- Promotional Card Generator ---

export type PromoFormat = "portrait" | "landscape" | "square";

export const PROMO_FORMATS: Record<PromoFormat, { label: string; width: number; height: number; note: string }> = {
  portrait: { label: "Instagram / TikTok (4:5)", width: 1080, height: 1350, note: "1080 × 1350px" },
  landscape: { label: "X / Bluesky / Banner (16:9)", width: 1200, height: 675, note: "1200 × 675px" },
  square: { label: "Thumbnail / Square (1:1)", width: 1080, height: 1080, note: "1080 × 1080px" },
};

export async function renderPromoCard(options: {
  format: PromoFormat;
  panel: PanelItem;
  panelIndex: number;
  customSrc?: string;
  drawingSrc?: string;
  focalCrop?: "top" | "center" | "bottom";
  seriesTitle: string;
  episodeLabel: string;
  headline: string;
  ctaLine: string;
  handle: string;
  accentHex: string;
}): Promise<string> {
  const { width, height } = PROMO_FORMATS[options.format];
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  // Cream drafting paper background + architectural grid
  ctx.fillStyle = "#FAF9F6";
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "rgba(18,18,20,0.045)";
  ctx.lineWidth = 1;
  for (let x = 0; x < width; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Outer ink border + crop ticks
  const m = 34;
  ctx.strokeStyle = "#121214";
  ctx.lineWidth = 4;
  ctx.strokeRect(m, m, width - m * 2, height - m * 2);

  // Render featured panel
  const img =
    options.panel.source === "local-image" && options.customSrc
      ? await loadImage(options.customSrc)
      : null;
  const drawImg = options.drawingSrc ? await loadImage(options.drawingSrc) : null;

  const isLandscape = options.format === "landscape";
  const artW = isLandscape ? Math.round(width * 0.44) : width - m * 2 - 72;
  const artH = isLandscape ? height - m * 2 - 72 : Math.round(height * 0.52);
  const artX = isLandscape ? m + 36 : m + 36;
  const artY = isLandscape ? m + 36 : m + 36;

  const fullH = Math.max(artH, Math.round(artW * options.panel.aspectRatio));
  const panelCanvas = document.createElement("canvas");
  panelCanvas.width = artW;
  panelCanvas.height = fullH;
  drawStyledPage(panelCanvas.getContext("2d")!, artW, fullH, options.panel, options.panelIndex, img, drawImg);

  const cropMode = options.focalCrop || "center";
  const maxSy = Math.max(0, fullH - artH);
  const sy = cropMode === "top" ? 0 : cropMode === "bottom" ? maxSy : Math.round(maxSy / 2);

  // Hard offset ink shadow
  ctx.fillStyle = "#121214";
  ctx.fillRect(artX + 10, artY + 10, artW, artH);
  ctx.drawImage(panelCanvas, 0, sy, artW, artH, artX, artY, artW, artH);

  // Copy area
  const textX = isLandscape ? artX + artW + 46 : m + 42;
  const textY = isLandscape ? m + 84 : artY + artH + 56;
  const textMaxW = isLandscape ? width - textX - m - 36 : width - m * 2 - 84;

  // Accent pill
  ctx.fillStyle = options.accentHex || "#E11D48";
  const pillText = `${options.seriesTitle.toUpperCase()} · ${options.episodeLabel.toUpperCase()}`;
  ctx.font = '700 22px "JetBrains Mono", monospace';
  const pillW = Math.min(textMaxW, ctx.measureText(pillText).width + 32);
  ctx.fillRect(textX, textY, pillW, 42);
  ctx.strokeStyle = "#121214";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(textX, textY, pillW, 42);
  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(pillText, textX + 16, textY + 21, pillW - 24);

  // Headline
  ctx.fillStyle = "#121214";
  const hSize = isLandscape ? 48 : 54;
  ctx.font = `800 ${hSize}px "Plus Jakarta Sans", sans-serif`;
  const hLines = wrapLines(ctx, options.headline || options.panel.title, textMaxW);
  let curY = textY + 86;
  hLines.slice(0, 3).forEach((ln) => {
    ctx.fillText(ln, textX, curY, textMaxW);
    curY += Math.round(hSize * 1.15);
  });

  // CTA line
  ctx.fillStyle = "#3F3F46";
  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(options.ctaLine || "Read the new episode now", textX, curY + 18, textMaxW);

  // Footer handle
  ctx.fillStyle = "#121214";
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText(options.handle || "@yourseries", textX, height - m - 42, textMaxW);

  return canvas.toDataURL("image/png");
}
