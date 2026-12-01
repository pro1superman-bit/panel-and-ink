import type { LanguageCode } from "./i18n";

export type BeatType =
  | "Cover"
  | "Hook"
  | "Dialogue"
  | "Action"
  | "Reveal"
  | "Cliffhanger"
  | "Author Note";

export type BubbleStyle = "caption" | "speech" | "shout" | "whisper" | "none";
export type BubblePosition = "top" | "center" | "bottom";
export type ReadingDirection = "ltr" | "rtl";
export type FontStyle = "jakarta" | "comic" | "serif" | "mono" | "impact";
export type FrameStyle = "classic" | "double" | "vermilion" | "polaroid" | "fullbleed";
export type BackdropMood = "bristol" | "white" | "midnight" | "sunset" | "slate" | "gold";
export type HighlightColor = "none" | "yellow" | "vermilion" | "mint" | "sky" | "ink";
export type PageLayoutType = "standard" | "wide-splash" | "tall-beat" | "square-card";

export type PaperTint = "bristol" | "white" | "newsprint" | "slate" | "custom";
export type AccentTheme = "vermilion" | "cobalt" | "forest" | "ochre" | "custom";
export type LightingMode = "daylight" | "desk-lamp" | "studio-dim" | "midnight";
export type GridStyle = "subtle" | "architectural" | "none";
export type UiDensity = "comfortable" | "compact";
export type FontScale = "sm" | "md" | "lg";

export type DestinationId =
  | "webtoon"
  | "tapas"
  | "globalcomix"
  | "instagram"
  | "social-promo"
  | "pdf";

export interface PanelItem {
  id: string;
  scene: string;
  beat: BeatType;
  title: string;
  outline?: string;
  speaker: string;
  dialogue: string;
  subText: string;
  sfx: string;
  highlightBadge: string;
  notes: string;
  gutterPx: number;
  aspectRatio: number;
  pageLayout: PageLayoutType;
  source: "sample" | "local-image" | "blank";
  sampleVariant?: number;
  imageName?: string;
  imageWidth?: number;
  imageHeight?: number;
  bubbleStyle: BubbleStyle;
  bubblePosition?: BubblePosition;
  fontStyle: FontStyle;
  fontSize: number;
  textColor: string;
  textAlign: "left" | "center" | "right";
  highlightColor: HighlightColor;
  frameStyle: FrameStyle;
  backdropMood: BackdropMood;
}

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
  category: "art" | "lettering" | "export" | "publish";
}

export interface ReleasePlan {
  destinations: DestinationId[];
  creatorHandle: string;
  caption: string;
  scheduledDate: string;
  scheduledTime: string;
}

export interface CharacterProfile {
  id: string;
  name: string;
  role: string;
  visualNotes: string;
  letteringCue: string;
  accentColor: string;
}

export interface PageComment {
  id: string;
  panelId: string;
  author: string;
  text: string;
  resolved: boolean;
  createdAt: string;
}

export interface EpisodeSnapshot {
  id: string;
  label: string;
  createdAt: string;
  panelCount: number;
  panels: PanelItem[];
  synopsis: string;
  gutterScale: number;
}

export interface PromoDraft {
  id: string;
  title: string;
  platform: string;
  caption: string;
  format: "portrait" | "landscape" | "square";
  focalCrop: "top" | "center" | "bottom";
  panelId: string;
  updatedAt: string;
}

export interface EpisodeApprovals {
  storyApproved: boolean;
  artApproved: boolean;
  letteringApproved: boolean;
  exportVerified: boolean;
}

export interface ReadershipEntry {
  id: string;
  episodeId: string;
  date: string;
  platform: string;
  views: number;
  subscribers: number;
  likes: number;
}

export interface LedgerEntry {
  id: string;
  date: string;
  type: "income" | "expense";
  category: string;
  description: string;
  amount: number;
}

export interface SupportLinkItem {
  id: string;
  label: string;
  url: string;
  kind: "Commission" | "Tip Jar" | "Shop" | "Portfolio";
}

export interface AssetLicenseItem {
  id: string;
  assetName: string;
  creatorOrSource: string;
  licenseType: string;
  creditRequired: boolean;
  notes: string;
}

export interface EpisodeItem {
  id: string;
  number: string;
  title: string;
  status: "Draft" | "Lettering" | "Ready" | "Published";
  readingDirection?: ReadingDirection;
  synopsis: string;
  episodeDescription?: string;
  credits?: string;
  contentNotes?: string;
  episodeNotes: string;
  gutterScale: number;
  canvasTheme: "bristol" | "white" | "ink";
  panels: PanelItem[];
  releasePlan: ReleasePlan;
  checklist: ChecklistItem[];
  comments?: PageComment[];
  snapshots?: EpisodeSnapshot[];
  approvals?: EpisodeApprovals;
  promoDrafts?: PromoDraft[];
  updatedAt: string;
}

export interface ComicProject {
  id: string;
  title: string;
  genre: string;
  creatorHandle: string;
  description: string;
  characters?: CharacterProfile[];
  episodes: EpisodeItem[];
  activeEpisodeId: string;
  updatedAt: string;
}

export interface SavedStylePreset {
  id: string;
  name: string;
  description: string;
  builtIn?: boolean;
  fontStyle: FontStyle;
  fontSize: number;
  textColor: string;
  textAlign: "left" | "center" | "right";
  bubbleStyle: BubbleStyle;
  highlightColor: HighlightColor;
  frameStyle: FrameStyle;
  backdropMood: BackdropMood;
  gutterPx: number;
  pageLayout: PageLayoutType;
}

export interface ExportPreset {
  id: string;
  name: string;
  format: "image/png" | "image/jpeg" | "image/webp";
  quality: number;
  filenamePattern: string;
  includeContactSheet: boolean;
  includeSettingsJson: boolean;
}

export interface WorkspaceAppearance {
  paperTint: PaperTint;
  accentTheme: AccentTheme;
  lightingMode: LightingMode;
  customAccentHex: string;
  customPaperHex: string;
  customInkHex: string;
  lampGlow: number; // 0..100
  language: LanguageCode;
  gridStyle: GridStyle;
  density: UiDensity;
  fontScale: FontScale;
  defaultGutterPx: number;
  defaultCanvasTheme: "bristol" | "white" | "ink";
  showBeginnerWalkthrough?: boolean;
}

export interface WorkspaceState {
  version: number;
  projects: ComicProject[];
  activeProjectId: string;
  appearance: WorkspaceAppearance;
  savedStyles: SavedStylePreset[];
  exportPresets: ExportPreset[];
  activeExportPresetId: string;
  readershipLog?: ReadershipEntry[];
  ledger?: LedgerEntry[];
  supportLinks?: SupportLinkItem[];
  assetLicenses?: AssetLicenseItem[];
  updatedAt: string;
}

export const LAYOUT_ASPECT_RATIOS: Record<PageLayoutType, number> = {
  standard: 1.18,
  "wide-splash": 0.78,
  "tall-beat": 1.52,
  "square-card": 1.0,
};

export const DEFAULT_APPEARANCE: WorkspaceAppearance = {
  paperTint: "bristol",
  accentTheme: "vermilion",
  lightingMode: "daylight",
  customAccentHex: "#E11D48",
  customPaperHex: "#FAF9F6",
  customInkHex: "#121214",
  lampGlow: 35,
  language: "en",
  gridStyle: "subtle",
  density: "comfortable",
  fontScale: "md",
  defaultGutterPx: 88,
  defaultCanvasTheme: "bristol",
};

export const DEFAULT_STYLE_PRESETS: SavedStylePreset[] = [
  {
    id: "style-editorial-bristol",
    name: "Editorial Bristol",
    description: "Warm cream paper, classic ink border, clean caption box.",
    builtIn: true,
    fontStyle: "jakarta",
    fontSize: 27,
    textColor: "#121214",
    textAlign: "center",
    bubbleStyle: "caption",
    highlightColor: "yellow",
    frameStyle: "classic",
    backdropMood: "bristol",
    gutterPx: 88,
    pageLayout: "standard",
  },
  {
    id: "style-noir-impact",
    name: "Noir Action Impact",
    description: "Midnight backdrop, shout starburst, vermilion border.",
    builtIn: true,
    fontStyle: "impact",
    fontSize: 31,
    textColor: "#121214",
    textAlign: "center",
    bubbleStyle: "shout",
    highlightColor: "vermilion",
    frameStyle: "vermilion",
    backdropMood: "midnight",
    gutterPx: 64,
    pageLayout: "standard",
  },
  {
    id: "style-soft-dialogue",
    name: "Soft Dialogue Beat",
    description: "Comic lettering in a clean oval bubble with generous pacing.",
    builtIn: true,
    fontStyle: "comic",
    fontSize: 26,
    textColor: "#121214",
    textAlign: "center",
    bubbleStyle: "speech",
    highlightColor: "none",
    frameStyle: "double",
    backdropMood: "bristol",
    gutterPx: 108,
    pageLayout: "standard",
  },
  {
    id: "style-quiet-cliffhanger",
    name: "Quiet Cliffhanger",
    description: "Monospace teaser on warm gold Polaroid frame.",
    builtIn: true,
    fontStyle: "mono",
    fontSize: 24,
    textColor: "#121214",
    textAlign: "center",
    bubbleStyle: "caption",
    highlightColor: "mint",
    frameStyle: "polaroid",
    backdropMood: "gold",
    gutterPx: 136,
    pageLayout: "tall-beat",
  },
];

export const DEFAULT_EXPORT_PRESETS: ExportPreset[] = [
  {
    id: "exp-crisp-png",
    name: "Crisp PNG (Lossless)",
    format: "image/png",
    quality: 100,
    filenamePattern: "{series}-{ep}-{dest}-{num}",
    includeContactSheet: true,
    includeSettingsJson: true,
  },
  {
    id: "exp-fast-jpeg",
    name: "Platform JPEG (90%)",
    format: "image/jpeg",
    quality: 90,
    filenamePattern: "{series}-{ep}-{dest}-{num}",
    includeContactSheet: true,
    includeSettingsJson: false,
  },
  {
    id: "exp-compact-webp",
    name: "Compact WebP (84%)",
    format: "image/webp",
    quality: 84,
    filenamePattern: "{series}-{ep}-{dest}-{num}",
    includeContactSheet: false,
    includeSettingsJson: false,
  },
];

function getDefaultFutureDate(daysAhead = 3): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

export function createDefaultChecklist(): ChecklistItem[] {
  return [
    { id: "chk-art", label: "Original high-res artwork verified & untouched", done: true, category: "art" },
    { id: "chk-letter", label: "Phone lettering readability & contrast checked", done: false, category: "lettering" },
    { id: "chk-slice", label: "Destination slices previewed with zero cut warnings", done: false, category: "export" },
    { id: "chk-promo", label: "Episode promo card exported for social feeds", done: false, category: "publish" },
    { id: "chk-caption", label: "Launch caption & content advisory reviewed", done: false, category: "publish" },
    { id: "chk-backup", label: "Local project backup (.json) archived", done: false, category: "export" },
  ];
}

export const SAMPLE_EP14_PANELS: PanelItem[] = [
  {
    id: "page-01",
    scene: "Scene 1 — Platform 9",
    beat: "Cover",
    title: "Rain on Platform 9",
    speaker: "Narrator",
    dialogue: "11:42 PM. The last express never stops here.",
    subText: "EPISODE 14 · SEASON 1",
    sfx: "SHHHHH...",
    highlightBadge: "NEW EPISODE",
    notes: "Establish cold station lighting; keep vermilion rail accent sharp.",
    gutterPx: 80,
    aspectRatio: 1.15,
    pageLayout: "standard",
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
    scene: "Scene 1 — Platform 9",
    beat: "Dialogue",
    title: "Red Umbrella",
    speaker: "Hana",
    dialogue: "You promised you wouldn't wait in the storm.",
    subText: "",
    sfx: "TAP · TAP",
    highlightBadge: "",
    notes: "Soft pacing beat before the train horn enters.",
    gutterPx: 112,
    aspectRatio: 1.2,
    pageLayout: "standard",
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
    scene: "Scene 2 — The Arrival",
    beat: "Reveal",
    title: "Headlight Burst",
    speaker: "Kenji",
    dialogue: "WAIT—THAT'S NOT THE 11:45 TRAIN!",
    subText: "",
    sfx: "KRA-KOOM!",
    highlightBadge: "PLOT TWIST",
    notes: "High-impact radial lines; check shout bubble legibility at 375px.",
    gutterPx: 136,
    aspectRatio: 1.18,
    pageLayout: "standard",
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
    scene: "Scene 3 — Cliffhanger",
    beat: "Cliffhanger",
    title: "Dropped Brass Key",
    speaker: "Narrator",
    dialogue: "TO BE CONTINUED NEXT FRIDAY...",
    subText: "Tap heart & subscribe for Ep. 15",
    sfx: "CLINK.",
    highlightBadge: "CLIFFHANGER",
    notes: "Hold extra vertical breathing room before end card.",
    gutterPx: 88,
    aspectRatio: 1.1,
    pageLayout: "standard",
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

export const SAMPLE_EP15_PANELS: PanelItem[] = [
  {
    id: "ep15-01",
    scene: "Scene 1 — Signal Box",
    beat: "Cover",
    title: "Signal Box 4",
    speaker: "Narrator",
    dialogue: "EPISODE 15 — THE SWITCHMAN'S LEDGER",
    subText: "ROUGH STORYBOARD DRAFT",
    sfx: "CLICK...",
    highlightBadge: "NEXT EPISODE",
    notes: "Open with a quiet wide beat showing the brass key on the workbench.",
    gutterPx: 96,
    aspectRatio: 0.78,
    pageLayout: "wide-splash",
    source: "blank",
    bubbleStyle: "caption",
    fontStyle: "serif",
    fontSize: 28,
    textColor: "#121214",
    textAlign: "center",
    highlightColor: "yellow",
    frameStyle: "double",
    backdropMood: "sunset",
  },
  {
    id: "ep15-02",
    scene: "Scene 1 — Signal Box",
    beat: "Dialogue",
    title: "The Ledger Entry",
    speaker: "Hana",
    dialogue: "Every train on this page was retired twenty years ago.",
    subText: "",
    sfx: "FLIP",
    highlightBadge: "KEY CLUE",
    notes: "Close-up on dated railway timetable.",
    gutterPx: 104,
    aspectRatio: 1.18,
    pageLayout: "standard",
    source: "blank",
    bubbleStyle: "speech",
    fontStyle: "comic",
    fontSize: 26,
    textColor: "#121214",
    textAlign: "center",
    highlightColor: "sky",
    frameStyle: "classic",
    backdropMood: "bristol",
  },
];

export function createInitialWorkspaceState(): WorkspaceState {
  const now = new Date().toISOString();
  const sampleProject: ComicProject = {
    id: "proj-midnight-express",
    title: "Midnight Express",
    genre: "Mystery · Vertical Comic",
    creatorHandle: "@midnightexpresscomic",
    description: "An indie vertical-scroll mystery series following two commuters caught on a ghost railway line.",
    activeEpisodeId: "ep-14",
    updatedAt: now,
    episodes: [
      {
        id: "ep-14",
        number: "EP. 14",
        title: "Rain on Platform 9",
        status: "Ready",
        synopsis: "Hana waits at Platform 9 as an unscheduled train cuts through the storm, leaving behind a brass key.",
        episodeNotes: "Remember to export both WEBTOON (800px) and Tapas (940px) plus an Instagram 4:5 teaser card.",
        gutterScale: 1,
        canvasTheme: "bristol",
        panels: SAMPLE_EP14_PANELS,
        releasePlan: {
          destinations: ["webtoon", "tapas", "instagram"],
          creatorHandle: "@midnightexpresscomic",
          caption: "EP. 14 — Rain on Platform 9 is live! Read the full vertical scroll now. #webcomic #indiecomics",
          scheduledDate: getDefaultFutureDate(3),
          scheduledTime: "18:00",
        },
        checklist: createDefaultChecklist(),
        updatedAt: now,
      },
      {
        id: "ep-15",
        number: "EP. 15",
        title: "Signal Box 4",
        status: "Draft",
        synopsis: "Hana and Kenji trace the brass key to an abandoned switchman's signal box.",
        episodeNotes: "Thumbnailing dialogue pacing before final ink import.",
        gutterScale: 1,
        canvasTheme: "bristol",
        panels: SAMPLE_EP15_PANELS,
        releasePlan: {
          destinations: ["webtoon", "tapas"],
          creatorHandle: "@midnightexpresscomic",
          caption: "EP. 15 — Signal Box 4 drops next Friday.",
          scheduledDate: getDefaultFutureDate(10),
          scheduledTime: "18:00",
        },
        checklist: createDefaultChecklist(),
        updatedAt: now,
      },
    ],
  };

  return {
    version: 5,
    projects: [sampleProject],
    activeProjectId: sampleProject.id,
    appearance: { ...DEFAULT_APPEARANCE },
    savedStyles: [...DEFAULT_STYLE_PRESETS],
    exportPresets: [...DEFAULT_EXPORT_PRESETS],
    activeExportPresetId: DEFAULT_EXPORT_PRESETS[0].id,
    updatedAt: now,
  };
}

const WORKSPACE_KEY = "panel_and_ink_workspace_v4";
const INTRO_SEEN_KEY = "panel_and_ink_intro_seen_v1";
const DB_NAME = "panel_and_ink_assets_v2";
const STORE_IMAGES = "panel_images";
const STORE_DRAWINGS = "panel_drawings";

export function loadWorkspaceState(): WorkspaceState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(WORKSPACE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WorkspaceState;
    if (!parsed || !Array.isArray(parsed.projects) || parsed.projects.length === 0) return null;
    return {
      ...parsed,
      appearance: { ...DEFAULT_APPEARANCE, ...(parsed.appearance || {}) },
    };
  } catch {
    return null;
  }
}

export function saveWorkspaceState(state: WorkspaceState): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(WORKSPACE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearWorkspaceStorage(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(WORKSPACE_KEY);
  } catch {
    // ignore
  }
}

export function getIntroSeen(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(INTRO_SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

export function setIntroSeen(seen: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (seen) window.localStorage.setItem(INTRO_SEEN_KEY, "1");
    else window.localStorage.removeItem(INTRO_SEEN_KEY);
  } catch {
    // ignore
  }
}

export function validateWorkspaceBackup(raw: unknown): WorkspaceState | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as Partial<WorkspaceState>;
  if (!Array.isArray(candidate.projects) || candidate.projects.length === 0) return null;
  const firstProj = candidate.projects[0];
  if (!firstProj || typeof firstProj.id !== "string" || !Array.isArray(firstProj.episodes) || firstProj.episodes.length === 0) {
    return null;
  }
  return {
    version: 5,
    projects: candidate.projects,
    activeProjectId:
      typeof candidate.activeProjectId === "string" &&
      candidate.projects.some((p) => p.id === candidate.activeProjectId)
        ? candidate.activeProjectId
        : firstProj.id,
    appearance: { ...DEFAULT_APPEARANCE, ...(candidate.appearance || {}) },
    savedStyles:
      Array.isArray(candidate.savedStyles) && candidate.savedStyles.length > 0
        ? candidate.savedStyles
        : [...DEFAULT_STYLE_PRESETS],
    exportPresets:
      Array.isArray(candidate.exportPresets) && candidate.exportPresets.length > 0
        ? candidate.exportPresets
        : [...DEFAULT_EXPORT_PRESETS],
    activeExportPresetId:
      typeof candidate.activeExportPresetId === "string"
        ? candidate.activeExportPresetId
        : DEFAULT_EXPORT_PRESETS[0].id,
    updatedAt: new Date().toISOString(),
  };
}

export async function hasValidImageSignature(file: File): Promise<boolean> {
  try {
    const slice = await file.slice(0, 12).arrayBuffer();
    const b = new Uint8Array(slice);
    if (b.length < 12) return false;
    const isPng = b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
    const isJpeg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
    const isWebp =
      b[0] === 0x52 &&
      b[1] === 0x49 &&
      b[2] === 0x46 &&
      b[3] === 0x46 &&
      b[8] === 0x57 &&
      b[9] === 0x45 &&
      b[10] === 0x42 &&
      b[11] === 0x50;
    return isPng || isJpeg || isWebp;
  } catch {
    return false;
  }
}

function openAssetsDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_IMAGES)) {
        db.createObjectStore(STORE_IMAGES);
      }
      if (!db.objectStoreNames.contains(STORE_DRAWINGS)) {
        db.createObjectStore(STORE_DRAWINGS);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function putInStore(storeName: string, id: string, dataUrl: string): Promise<void> {
  try {
    const db = await openAssetsDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, "readwrite");
      tx.objectStore(storeName).put(dataUrl, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Fallback to in-memory
  }
}

async function loadAllFromStore(storeName: string): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  try {
    const db = await openAssetsDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, "readonly");
      const req = tx.objectStore(storeName).openCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (cursor) {
          if (typeof cursor.key === "string" && typeof cursor.value === "string") {
            result[cursor.key] = cursor.value;
          }
          cursor.continue();
        } else {
          resolve();
        }
      };
      req.onerror = () => reject(req.error);
    });
    db.close();
  } catch {
    return result;
  }
  return result;
}

async function deleteFromStore(storeName: string, id: string): Promise<void> {
  try {
    const db = await openAssetsDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, "readwrite");
      tx.objectStore(storeName).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}

async function clearStore(storeName: string): Promise<void> {
  try {
    const db = await openAssetsDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, "readwrite");
      tx.objectStore(storeName).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}

export const savePanelImageLocal = (id: string, dataUrl: string) => putInStore(STORE_IMAGES, id, dataUrl);
export const loadAllPanelImagesLocal = () => loadAllFromStore(STORE_IMAGES);
export const deletePanelImageLocal = (id: string) => deleteFromStore(STORE_IMAGES, id);
export const clearAllPanelImagesLocal = async () => {
  await clearStore(STORE_IMAGES);
  await clearStore(STORE_DRAWINGS);
};

export const savePanelDrawingLocal = (id: string, dataUrl: string) => putInStore(STORE_DRAWINGS, id, dataUrl);
export const loadAllPanelDrawingsLocal = () => loadAllFromStore(STORE_DRAWINGS);
export const deletePanelDrawingLocal = (id: string) => deleteFromStore(STORE_DRAWINGS, id);
