export type BeatType = "Cover" | "Hook" | "Dialogue" | "Action" | "Reveal" | "Cliffhanger" | "Author Note";
export type BubbleStyle = "caption" | "speech" | "shout" | "whisper" | "none";
export type FontStyle = "jakarta" | "comic" | "serif" | "mono" | "impact";
export type FrameStyle = "classic" | "double" | "vermilion" | "polaroid" | "fullbleed";
export type BackdropMood = "bristol" | "white" | "midnight" | "sunset" | "slate" | "gold";
export type HighlightColor = "none" | "yellow" | "vermilion" | "mint" | "sky" | "ink";

export interface PanelItem {
  id: string;
  beat: BeatType;
  title: string;
  dialogue: string;
  subText: string;
  sfx: string;
  highlightBadge: string;
  gutterPx: number;
  aspectRatio: number;
  source: "sample" | "local-image" | "blank";
  sampleVariant?: number;
  imageName?: string;
  imageWidth?: number;
  imageHeight?: number;
  // Rich page & text customization
  bubbleStyle: BubbleStyle;
  fontStyle: FontStyle;
  fontSize: number; // 18..48
  textColor: string;
  textAlign: "left" | "center" | "right";
  highlightColor: HighlightColor;
  frameStyle: FrameStyle;
  backdropMood: BackdropMood;
}

export interface ReleasePlan {
  destinations: string[];
  creatorHandle: string;
  caption: string;
  scheduledDate?: string;
  scheduledTime?: string;
  savedAt?: string;
}

export interface EpisodeDraft {
  version: number;
  episodeTitle: string;
  episodeNumber: string;
  gutterScale: number;
  canvasTheme: "bristol" | "white" | "ink";
  panels: PanelItem[];
  releasePlan: ReleasePlan;
  updatedAt: string;
}

const DRAFT_KEY = "panel_and_ink_draft_v3";
const DB_NAME = "panel_and_ink_assets_v1";
const STORE_NAME = "panel_images";

export function loadDraftFromLocalStorage(): EpisodeDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as EpisodeDraft;
    if (!parsed || !Array.isArray(parsed.panels)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveDraftToLocalStorage(draft: EpisodeDraft): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Ignore quota errors
  }
}

export function clearDraftFromLocalStorage(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Ignore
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
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function savePanelImageLocal(id: string, dataUrl: string): Promise<void> {
  try {
    const db = await openAssetsDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(dataUrl, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Fallback to in-memory
  }
}

export async function loadAllPanelImagesLocal(): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  try {
    const db = await openAssetsDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).openCursor();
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

export async function deletePanelImageLocal(id: string): Promise<void> {
  try {
    const db = await openAssetsDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}

export async function clearAllPanelImagesLocal(): Promise<void> {
  try {
    const db = await openAssetsDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}
