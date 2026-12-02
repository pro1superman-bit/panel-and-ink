"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowCounterClockwise,
  ArrowDown,
  ArrowUp,
  BookOpen,
  CheckCircle,
  CopySimple,
  Eye,
  FolderOpen,
  Globe,
  HighlighterCircle,
  House,
  ImageSquare,
  Info,
  Lamp,
  Moon,
  Notebook,
  PaintBrush,
  PenNib,
  Plus,
  Scissors,
  SlidersHorizontal,
  Sparkle,
  Sun,
  SunHorizon,
  Swatches,
  Tag,
  TextT,
  Trash,
  UploadSimple,
  UserCircle,
  WarningCircle,
  Wrench,
} from "@phosphor-icons/react";
import { ModuleBoundary } from "./module-boundary";
import { BrandIntro } from "./brand-intro";
import { HomePage } from "./home-page";
import { DrawingCanvas } from "./drawing-canvas";
import { StudioGuide, type GuideAction } from "./studio-guide";
import { AuthPrototypeModal, type SessionUser } from "./auth-prototype-modal";
import { AccountAvatar, getAccountHandle } from "./account-avatar";
import type { GuidedStateMessage } from "@/lib/reliability";
import { CreatorPlanner } from "./creator-planner";
import { PublishHub } from "./publish-hub";
import { ToolsHub } from "./tools-hub";
import { CustomizePanel } from "./customize-panel";
import { PricingView, UpgradeDialog, type PaidPlanId } from "./pricing-view";
import { LANGUAGES, getStrings, type LanguageCode } from "@/lib/i18n";
import {
  DEFAULT_APPEARANCE,
  DEFAULT_EXPORT_PRESETS,
  LAYOUT_ASPECT_RATIOS,
  clearAllPanelImagesLocal,
  clearWorkspaceStorage,
  createDefaultChecklist,
  createInitialWorkspaceState,
  deletePanelDrawingLocal,
  deletePanelImageLocal,
  hasValidImageSignature,
  loadAllPanelDrawingsLocal,
  loadAllPanelImagesLocal,
  loadWorkspaceState,
  savePanelDrawingLocal,
  savePanelImageLocal,
  saveWorkspaceState,
  type AccentTheme,
  type BackdropMood,
  type BubbleStyle,
  type ComicProject,
  type EpisodeItem,
  type ExportPreset,
  type FontStyle,
  type FrameStyle,
  type HighlightColor,
  type LightingMode,
  type PageLayoutType,
  type PanelItem,
  type SavedStylePreset,
  type WorkspaceAppearance,
  type WorkspaceState,
} from "@/lib/workspace-store";
import {
  PAGE_TEMPLATES,
  drawStyledPage,
  runEpisodeQualityAudit,
} from "@/lib/comic-engine";

type WorkspaceTab = "home" | "studio" | "planner" | "publish" | "tools" | "customize" | "pricing";

const MAX_IMPORT_BYTES = 12 * 1024 * 1024;
const ALLOWED_MIME = new Set(["image/png", "image/jpeg", "image/webp"]);

const QUICK_BADGES = ["NEW EPISODE", "PLOT TWIST", "CLIFFHANGER", "KEY CLUE", "AUTHOR NOTE", ""];
const QUICK_SFX = ["KRA-KOOM!", "SLASH!!", "WHOOSH!", "BADUMP", "...", ""];
const TEXT_COLORS = ["#121214", "#FFFFFF", "#E11D48", "#1D4ED8", "#047857"];

const ACCENT_HEX: Record<Exclude<AccentTheme, "custom">, string> = {
  vermilion: "#E11D48",
  cobalt: "#1D4ED8",
  forest: "#047857",
  ochre: "#B45309",
};

const LIGHTING_ORDER: LightingMode[] = ["daylight", "desk-lamp", "studio-dim", "midnight"];

const HIGHLIGHT_OPTIONS: Array<{ value: HighlightColor; label: string; swatch: string }> = [
  { value: "none", label: "None", swatch: "transparent" },
  { value: "yellow", label: "Yellow", swatch: "#FEF08A" },
  { value: "vermilion", label: "Red", swatch: "#FECDD3" },
  { value: "mint", label: "Mint", swatch: "#BBF7D0" },
  { value: "sky", label: "Sky", swatch: "#BAE6FD" },
  { value: "ink", label: "Ink Bar", swatch: "#121214" },
];

const MOOD_OPTIONS: Array<{ value: BackdropMood; label: string; swatch: string }> = [
  { value: "bristol", label: "Bristol", swatch: "#FAF9F6" },
  { value: "white", label: "White", swatch: "#FFFFFF" },
  { value: "midnight", label: "Midnight", swatch: "#141418" },
  { value: "sunset", label: "Sunset", swatch: "#FDE2CF" },
  { value: "slate", label: "Slate", swatch: "#CBD5E1" },
  { value: "gold", label: "Gold", swatch: "#FDE68A" },
];

const LAYOUT_OPTIONS: Array<{ value: PageLayoutType; label: string }> = [
  { value: "standard", label: "Standard" },
  { value: "wide-splash", label: "Wide Splash" },
  { value: "tall-beat", label: "Tall Beat" },
  { value: "square-card", label: "Square" },
];

function BrandMark() {
  return (
    <svg width="32" height="32" viewBox="0 0 34 34" fill="none" className="pi-wireframe-svg" aria-hidden="true">
      <rect x="2" y="2" width="30" height="30" stroke="var(--ink)" fill="var(--bg-bristol)" />
      <rect x="6" y="6" width="13" height="10" stroke="var(--ink)" fill="var(--bg-paper)" />
      <rect x="22" y="6" width="6" height="10" stroke="var(--accent)" fill="var(--accent)" />
      <rect x="6" y="19" width="22" height="9" stroke="var(--ink)" fill="var(--bg-tint)" />
    </svg>
  );
}

function StyledPageCanvas({
  panel,
  index,
  width,
  customSrc,
  drawingSrc,
}: {
  panel: PanelItem;
  index: number;
  width: number;
  customSrc?: string;
  drawingSrc?: string;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const height = Math.max(120, Math.round(width * panel.aspectRatio));
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cancelled = false;
    const loadOpt = (src?: string) =>
      src
        ? new Promise<HTMLImageElement | null>((resolve) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => resolve(null);
            img.src = src;
          })
        : Promise.resolve(null);

    void Promise.all([
      panel.source === "local-image" ? loadOpt(customSrc) : Promise.resolve(null),
      loadOpt(drawingSrc),
    ]).then(([artImg, drawImg]) => {
      if (!cancelled) {
        drawStyledPage(ctx, width, height, panel, index, artImg, drawImg);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [panel, index, width, customSrc, drawingSrc]);

  return (
    <canvas
      ref={ref}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      aria-label={`Page ${index + 1}: ${panel.title}`}
    />
  );
}

interface HistorySnapshot {
  panels: PanelItem[];
  gutterScale: number;
}

export default function Studio() {
  const [workspace, setWorkspace] = useState<WorkspaceState>(() => createInitialWorkspaceState());
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("home");
  const [imageMap, setImageMap] = useState<Record<string, string>>({});
  const [drawingMap, setDrawingMap] = useState<Record<string, string>>({});
  const [autosaveStatus, setAutosaveStatus] = useState("Saved locally");
  const [replayIntroKey, setReplayIntroKey] = useState(0);
  const [forceIntro, setForceIntro] = useState(false);

  // Studio view states
  const [selectedPanelId, setSelectedPanelId] = useState<string>("page-01");
  const [sceneFilter, setSceneFilter] = useState<string>("ALL");
  const [previewMode, setPreviewMode] = useState<"phone" | "single" | "draw" | "script">("phone");
  const [inspectorTab, setInspectorTab] = useState<"design" | "styles" | "quality">("design");
  const [showTextGuide, setShowTextGuide] = useState(false);
  const [showGapGuide, setShowGapGuide] = useState(false);
  const [recentlyMovedId, setRecentlyMovedId] = useState<string | null>(null);
  const [quickStyleName, setQuickStyleName] = useState("");
  const [studioToast, setStudioToast] = useState<string | null>(null);

  // Guide drawer, auth modal, active session & upgrade modal
  const [guideOpen, setGuideOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);
  const [authCallbackNotice, setAuthCallbackNotice] = useState<GuidedStateMessage | null>(null);
  const [upgradeModal, setUpgradeModal] = useState<{
    open: boolean;
    feature?: string;
    planId?: PaidPlanId;
  }>({ open: false });

  // Project/Episode inline creation
  const [creatingMode, setCreatingMode] = useState<"none" | "project" | "episode">("none");
  const [newItemTitle, setNewItemTitle] = useState("");

  // Undo stack
  const [undoStack, setUndoStack] = useState<HistorySnapshot[]>([]);

  // Import state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [importProgress, setImportProgress] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  // Phone scroll tracking
  const phoneScrollRef = useRef<HTMLDivElement | null>(null);
  const panelNodeRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeViewportIndex, setActiveViewportIndex] = useState(0);

  const hydratedRef = useRef(false);
  const t = useMemo(() => getStrings(workspace.appearance.language), [workspace.appearance.language]);

  // Hydrate from localStorage + IndexedDB on mount
  useEffect(() => {
    const saved = loadWorkspaceState();
    if (saved) {
      setWorkspace(saved);
      const proj = saved.projects.find((p) => p.id === saved.activeProjectId) || saved.projects[0];
      const ep = proj?.episodes.find((e) => e.id === proj.activeEpisodeId) || proj?.episodes[0];
      if (ep?.panels[0]) setSelectedPanelId(ep.panels[0].id);
    }
    void loadAllPanelImagesLocal().then((imgs) => setImageMap(imgs));
    void loadAllPanelDrawingsLocal().then((draws) => setDrawingMap(draws));
    hydratedRef.current = true;
  }, []);

  // Load active cloud account session so the header shows the creator's avatar badge immediately
  useEffect(() => {
    let cancelled = false;
    void fetch("/api/auth/session", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: { user?: SessionUser | null }) => {
        if (!cancelled) setSessionUser(data.user || null);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Handle Supabase email confirmation redirect hash (#access_token=... or #error=...)
  useEffect(() => {
    if (typeof window === "undefined" || !window.location.hash) return;
    const rawHash = window.location.hash.replace(/^#/, "");
    if (!rawHash.includes("access_token=") && !rawHash.includes("error=")) return;

    const params = new URLSearchParams(rawHash);
    const accessToken = params.get("access_token");
    const refreshToken = params.get("refresh_token") || "";
    const hashError = params.get("error_description") || params.get("error");

    window.history.replaceState(null, "", window.location.pathname + window.location.search);

    if (accessToken) {
      void fetch("/api/auth/callback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ access_token: accessToken, refresh_token: refreshToken }),
      })
        .then((r) => r.json())
        .then((data: { ok?: boolean; message?: string; error?: string }) => {
          setAuthCallbackNotice({
            id: data.ok ? "cb-ok" : "cb-err",
            label: data.ok ? "Verified" : "Verification notice",
            severity: data.ok ? "success" : "attention",
            temporary: !data.ok,
            fieldTarget: "form",
            message: data.ok
              ? data.message || "Email verified — you are now signed in!"
              : data.error || "That link expired or was already used.",
            nextStep: data.ok
              ? "You can now sync your projects to your private Supabase database."
              : "Switch to Sign In below and enter your email and password.",
            recoveryAction: "OK",
          });
          setAuthModalOpen(true);
        })
        .catch(() => {
          setAuthCallbackNotice({
            id: "cb-net",
            label: "Verification notice",
            severity: "attention",
            temporary: true,
            fieldTarget: "form",
            message: "Could not finish email verification automatically.",
            nextStep: "Sign in below with your email and password.",
            recoveryAction: "Sign In",
          });
          setAuthModalOpen(true);
        });
    } else if (hashError) {
      setAuthCallbackNotice({
        id: "cb-hash-err",
        label: "Email link notice",
        severity: "attention",
        temporary: true,
        fieldTarget: "form",
        message: `Supabase link notice: ${hashError.replace(/\+/g, " ")}.`,
        nextStep: "If your email is already verified, just sign in below with your email and password (no need to request another signup email).",
        recoveryAction: "Sign In",
      });
      setAuthModalOpen(true);
    }
  }, []);

  // Debounced autosave
  useEffect(() => {
    if (!hydratedRef.current) return;
    const timer = window.setTimeout(() => {
      const ok = saveWorkspaceState({ ...workspace, updatedAt: new Date().toISOString() });
      setAutosaveStatus(
        ok
          ? `${t.savedLocally} · ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
          : "Storage full — export backup"
      );
    }, 350);
    return () => window.clearTimeout(timer);
  }, [workspace, t.savedLocally]);

  // Escape closes modals/drawers
  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setGuideOpen(false);
        setUpgradeModal({ open: false });
      }
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, []);

  const activeProject: ComicProject = useMemo(
    () =>
      workspace.projects.find((p) => p.id === workspace.activeProjectId) || workspace.projects[0],
    [workspace.projects, workspace.activeProjectId]
  );

  const activeEpisode: EpisodeItem = useMemo(
    () =>
      activeProject.episodes.find((e) => e.id === activeProject.activeEpisodeId) ||
      activeProject.episodes[0],
    [activeProject]
  );

  const panels = activeEpisode.panels;
  const selectedIndex = useMemo(() => {
    const idx = panels.findIndex((p) => p.id === selectedPanelId);
    return idx >= 0 ? idx : 0;
  }, [panels, selectedPanelId]);
  const selectedPanel = panels[selectedIndex] || panels[0];

  const scenes = useMemo(() => {
    const set = new Set<string>();
    panels.forEach((p) => {
      if (p.scene?.trim()) set.add(p.scene.trim());
    });
    return Array.from(set);
  }, [panels]);

  const visiblePanels = useMemo(() => {
    if (sceneFilter === "ALL") return panels;
    return panels.filter((p) => p.scene === sceneFilter);
  }, [panels, sceneFilter]);

  const qualityFindings = useMemo(() => runEpisodeQualityAudit(activeEpisode), [activeEpisode]);
  const warningCount = useMemo(
    () => qualityFindings.filter((f) => f.severity === "warning").length,
    [qualityFindings]
  );

  const activeExportPreset: ExportPreset = useMemo(
    () =>
      workspace.exportPresets.find((p) => p.id === workspace.activeExportPresetId) ||
      workspace.exportPresets[0],
    [workspace.exportPresets, workspace.activeExportPresetId]
  );

  const effectiveAccentHex =
    workspace.appearance.accentTheme === "custom"
      ? workspace.appearance.customAccentHex
      : ACCENT_HEX[workspace.appearance.accentTheme];

  const notify = (msg: string) => {
    setStudioToast(msg);
    window.setTimeout(() => setStudioToast((prev) => (prev === msg ? null : prev)), 3200);
  };

  const updateActiveEpisode = useCallback(
    (patch: Partial<EpisodeItem>) => {
      setWorkspace((prev) => ({
        ...prev,
        projects: prev.projects.map((proj) =>
          proj.id !== activeProject.id
            ? proj
            : {
                ...proj,
                updatedAt: new Date().toISOString(),
                episodes: proj.episodes.map((ep) =>
                  ep.id !== activeEpisode.id
                    ? ep
                    : { ...ep, ...patch, updatedAt: new Date().toISOString() }
                ),
              }
        ),
      }));
    },
    [activeProject.id, activeEpisode.id]
  );

  const pushUndo = useCallback(() => {
    setUndoStack((prev) => [
      ...prev.slice(-24),
      { panels: activeEpisode.panels, gutterScale: activeEpisode.gutterScale },
    ]);
  }, [activeEpisode.panels, activeEpisode.gutterScale]);

  const handleUndo = useCallback(() => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      updateActiveEpisode({ panels: last.panels, gutterScale: last.gutterScale });
      return prev.slice(0, -1);
    });
  }, [updateActiveEpisode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if (undoStack.length > 0 && activeTab === "studio" && previewMode !== "draw") {
          e.preventDefault();
          handleUndo();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, undoStack.length, activeTab, previewMode]);

  const updateSelectedPanel = (patch: Partial<PanelItem>) => {
    if (!selectedPanel) return;
    updateActiveEpisode({
      panels: panels.map((p) => (p.id === selectedPanel.id ? { ...p, ...patch } : p)),
    });
  };

  const updatePanelById = (id: string, patch: Partial<PanelItem>) => {
    updateActiveEpisode({
      panels: panels.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    });
  };

  const handleSaveDrawing = useCallback((panelId: string, dataUrl: string | null) => {
    if (!dataUrl) {
      setDrawingMap((prev) => {
        const next = { ...prev };
        delete next[panelId];
        return next;
      });
      void deletePanelDrawingLocal(panelId);
      return;
    }
    setDrawingMap((prev) => ({ ...prev, [panelId]: dataUrl }));
    void savePanelDrawingLocal(panelId, dataUrl);
  }, []);

  const handleGuideNavigate = (action: GuideAction) => {
    setActiveTab(action.tab);
    if (action.stageMode) setPreviewMode(action.stageMode);
    if (action.inspectorTab) setInspectorTab(action.inspectorTab);
  };

  const cycleLighting = () => {
    const curIdx = LIGHTING_ORDER.indexOf(workspace.appearance.lightingMode);
    const nextMode = LIGHTING_ORDER[(curIdx + 1) % LIGHTING_ORDER.length];
    setWorkspace((prev) => ({
      ...prev,
      appearance: { ...prev.appearance, lightingMode: nextMode },
    }));
    notify(`Lighting switched to ${nextMode.replace("-", " ")}.`);
  };

  const handleSwitchProject = (projectId: string) => {
    const proj = workspace.projects.find((p) => p.id === projectId);
    if (!proj) return;
    const ep = proj.episodes.find((e) => e.id === proj.activeEpisodeId) || proj.episodes[0];
    setWorkspace((prev) => ({ ...prev, activeProjectId: projectId }));
    setSelectedPanelId(ep?.panels[0]?.id || "");
    setSceneFilter("ALL");
    setUndoStack([]);
  };

  const handleSwitchEpisode = (episodeId: string) => {
    const ep = activeProject.episodes.find((e) => e.id === episodeId);
    if (!ep) return;
    setWorkspace((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === activeProject.id ? { ...p, activeEpisodeId: episodeId } : p
      ),
    }));
    setSelectedPanelId(ep.panels[0]?.id || "");
    setSceneFilter("ALL");
    setUndoStack([]);
  };

  const handleCreateProjectOrEpisode = () => {
    const clean = newItemTitle.trim();
    if (!clean) return;
    const now = new Date().toISOString();

    if (creatingMode === "project") {
      const epId = `ep-${Date.now()}`;
      const firstPage = PAGE_TEMPLATES[0].make(0, "Scene 1 — Opening");
      firstPage.gutterPx = workspace.appearance.defaultGutterPx;
      const newProj: ComicProject = {
        id: `proj-${Date.now()}`,
        title: clean,
        genre: "Original Series",
        creatorHandle: "@creator",
        description: "",
        activeEpisodeId: epId,
        updatedAt: now,
        episodes: [
          {
            id: epId,
            number: "EP. 01",
            title: "Pilot Episode",
            status: "Draft",
            synopsis: "",
            episodeNotes: "",
            gutterScale: 1,
            canvasTheme: workspace.appearance.defaultCanvasTheme,
            panels: [firstPage],
            releasePlan: {
              destinations: ["webtoon", "tapas"],
              creatorHandle: "@creator",
              caption: `${clean} — EP. 01 is live!`,
              scheduledDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
              scheduledTime: "18:00",
            },
            checklist: createDefaultChecklist(),
            updatedAt: now,
          },
        ],
      };
      setWorkspace((prev) => ({
        ...prev,
        projects: [...prev.projects, newProj],
        activeProjectId: newProj.id,
      }));
      setSelectedPanelId(firstPage.id);
      notify(`Created project "${clean}".`);
    } else if (creatingMode === "episode") {
      const epNum = `EP. ${String(activeProject.episodes.length + 1).padStart(2, "0")}`;
      const firstPage = PAGE_TEMPLATES[0].make(0, "Scene 1 — Opening");
      firstPage.gutterPx = workspace.appearance.defaultGutterPx;
      const newEp: EpisodeItem = {
        id: `ep-${Date.now()}`,
        number: epNum,
        title: clean,
        status: "Draft",
        synopsis: "",
        episodeNotes: "",
        gutterScale: 1,
        canvasTheme: workspace.appearance.defaultCanvasTheme,
        panels: [firstPage],
        releasePlan: {
          destinations: ["webtoon", "tapas"],
          creatorHandle: activeProject.creatorHandle,
          caption: `${epNum} — ${clean} is out now!`,
          scheduledDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
          scheduledTime: "18:00",
        },
        checklist: createDefaultChecklist(),
        updatedAt: now,
      };
      setWorkspace((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === activeProject.id
            ? { ...p, episodes: [...p.episodes, newEp], activeEpisodeId: newEp.id }
            : p
        ),
      }));
      setSelectedPanelId(firstPage.id);
      notify(`Added ${epNum} — "${clean}".`);
    }

    setNewItemTitle("");
    setCreatingMode("none");
    setSceneFilter("ALL");
  };

  const handleAddTemplate = (tplIdx: number) => {
    pushUndo();
    const page = PAGE_TEMPLATES[tplIdx].make(
      panels.length,
      sceneFilter !== "ALL" ? sceneFilter : selectedPanel?.scene || `Scene ${panels.length + 1}`
    );
    page.gutterPx = workspace.appearance.defaultGutterPx;
    updateActiveEpisode({ panels: [...panels, page] });
    setSelectedPanelId(page.id);
    setInspectorTab("design");
  };

  const handleDuplicatePage = (panel: PanelItem) => {
    pushUndo();
    const copy: PanelItem = {
      ...panel,
      id: `page-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      title: `${panel.title} (Copy)`,
    };
    if (panel.source === "local-image" && imageMap[panel.id]) {
      const src = imageMap[panel.id];
      setImageMap((prev) => ({ ...prev, [copy.id]: src }));
      void savePanelImageLocal(copy.id, src);
    }
    if (drawingMap[panel.id]) {
      const dSrc = drawingMap[panel.id];
      setDrawingMap((prev) => ({ ...prev, [copy.id]: dSrc }));
      void savePanelDrawingLocal(copy.id, dSrc);
    }
    const idx = panels.findIndex((p) => p.id === panel.id);
    const next = [...panels];
    next.splice(idx + 1, 0, copy);
    updateActiveEpisode({ panels: next });
    setSelectedPanelId(copy.id);
  };

  const handleMovePanel = (panelId: string, dir: -1 | 1) => {
    const index = panels.findIndex((p) => p.id === panelId);
    const target = index + dir;
    if (index < 0 || target < 0 || target >= panels.length) return;
    pushUndo();
    const next = [...panels];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    updateActiveEpisode({ panels: next });
    setRecentlyMovedId(panelId);
    window.setTimeout(() => setRecentlyMovedId((prev) => (prev === panelId ? null : prev)), 420);
  };

  const handleDeletePanel = async (id: string) => {
    if (panels.length <= 1) return;
    pushUndo();
    const next = panels.filter((p) => p.id !== id);
    updateActiveEpisode({ panels: next });
    if (selectedPanelId === id && next[0]) setSelectedPanelId(next[0].id);
    if (imageMap[id]) {
      await deletePanelImageLocal(id);
      setImageMap((prev) => {
        const c = { ...prev };
        delete c[id];
        return c;
      });
    }
    if (drawingMap[id]) {
      await deletePanelDrawingLocal(id);
      setDrawingMap((prev) => {
        const c = { ...prev };
        delete c[id];
        return c;
      });
    }
  };

  const handleImportFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setImportError(null);
    const created: PanelItem[] = [];
    const newImgs: Record<string, string> = {};
    const bad: string[] = [];

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      setImportProgress(`Validating & importing ${file.name} (${i + 1}/${fileList.length})...`);
      if (!ALLOWED_MIME.has(file.type)) {
        bad.push(`${file.name} (use PNG, JPEG, or WebP)`);
        continue;
      }
      if (file.size > MAX_IMPORT_BYTES) {
        bad.push(`${file.name} (over 12 MB limit)`);
        continue;
      }
      const validSig = await hasValidImageSignature(file);
      if (!validSig) {
        bad.push(`${file.name} (invalid or corrupted image header)`);
        continue;
      }
      try {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result));
          r.onerror = () => reject(new Error("Read failed"));
          r.readAsDataURL(file);
        });
        const dims = await new Promise<{ w: number; h: number }>((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
          img.onerror = () => reject(new Error("Decode failed"));
          img.src = dataUrl;
        });
        const id = `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        created.push({
          id,
          scene: sceneFilter !== "ALL" ? sceneFilter : selectedPanel?.scene || "Imported Art",
          beat: "Hook",
          title: file.name.replace(/\.[^.]+$/, ""),
          speaker: "",
          dialogue: "",
          subText: "",
          sfx: "",
          highlightBadge: "",
          notes: "",
          gutterPx: workspace.appearance.defaultGutterPx,
          aspectRatio: Math.max(0.45, Math.min(3.2, dims.h / Math.max(1, dims.w))),
          pageLayout: "standard",
          source: "local-image",
          imageName: file.name,
          imageWidth: dims.w,
          imageHeight: dims.h,
          bubbleStyle: "speech",
          fontStyle: "comic",
          fontSize: 26,
          textColor: "#121214",
          textAlign: "center",
          highlightColor: "none",
          frameStyle: "classic",
          backdropMood: "bristol",
        });
        newImgs[id] = dataUrl;
        await savePanelImageLocal(id, dataUrl);
      } catch {
        bad.push(`${file.name} (could not decode)`);
      }
    }

    setImportProgress(null);
    if (created.length > 0) {
      pushUndo();
      setImageMap((prev) => ({ ...prev, ...newImgs }));
      updateActiveEpisode({ panels: [...panels, ...created] });
      setSelectedPanelId(created[0].id);
      notify(`Imported ${created.length} local image${created.length === 1 ? "" : "s"}. Originals untouched.`);
    }
    if (bad.length > 0) setImportError(`Skipped: ${bad.join(", ")}`);
  };

  const handleSaveStyleFromCurrent = (name: string, description: string) => {
    if (!selectedPanel) return;
    const preset: SavedStylePreset = {
      id: `style-${Date.now()}`,
      name,
      description,
      fontStyle: selectedPanel.fontStyle,
      fontSize: selectedPanel.fontSize,
      textColor: selectedPanel.textColor,
      textAlign: selectedPanel.textAlign,
      bubbleStyle: selectedPanel.bubbleStyle,
      highlightColor: selectedPanel.highlightColor,
      frameStyle: selectedPanel.frameStyle,
      backdropMood: selectedPanel.backdropMood,
      gutterPx: selectedPanel.gutterPx,
      pageLayout: selectedPanel.pageLayout,
    };
    setWorkspace((prev) => ({ ...prev, savedStyles: [preset, ...prev.savedStyles] }));
    notify(`Saved reusable style "${name}".`);
  };

  const applyStyleToPage = (style: SavedStylePreset) => {
    if (!selectedPanel) return;
    pushUndo();
    updateSelectedPanel({
      fontStyle: style.fontStyle,
      fontSize: style.fontSize,
      textColor: style.textColor,
      textAlign: style.textAlign,
      bubbleStyle: style.bubbleStyle,
      highlightColor: style.highlightColor,
      frameStyle: style.frameStyle,
      backdropMood: style.backdropMood,
      gutterPx: style.gutterPx,
      pageLayout: style.pageLayout,
      aspectRatio: selectedPanel.source === "local-image" ? selectedPanel.aspectRatio : LAYOUT_ASPECT_RATIOS[style.pageLayout],
    });
    notify(`Applied "${style.name}" to current page.`);
  };

  const applyStyleToEpisode = (style: SavedStylePreset) => {
    pushUndo();
    updateActiveEpisode({
      panels: panels.map((p) => ({
        ...p,
        fontStyle: style.fontStyle,
        fontSize: style.fontSize,
        textColor: style.textColor,
        textAlign: style.textAlign,
        bubbleStyle: style.bubbleStyle,
        highlightColor: style.highlightColor,
        frameStyle: style.frameStyle,
        backdropMood: style.backdropMood,
        gutterPx: style.gutterPx,
        pageLayout: style.pageLayout,
        aspectRatio: p.source === "local-image" ? p.aspectRatio : LAYOUT_ASPECT_RATIOS[style.pageLayout],
      })),
    });
    notify(`Applied "${style.name}" to all ${panels.length} pages in ${activeEpisode.number}.`);
  };

  const handlePhoneScroll = () => {
    const el = phoneScrollRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    setScrollProgress(Math.min(100, Math.max(0, Math.round((el.scrollTop / max) * 100))));
    const top = el.getBoundingClientRect().top;
    let best = 0;
    let bestD = Infinity;
    panels.forEach((p, idx) => {
      const node = panelNodeRefs.current[p.id];
      if (!node) return;
      const d = Math.abs(node.getBoundingClientRect().top - top - 24);
      if (d < bestD) {
        bestD = d;
        best = idx;
      }
    });
    setActiveViewportIndex(best);
  };

  const selectAndScroll = (id: string) => {
    setSelectedPanelId(id);
    if (previewMode === "phone") {
      panelNodeRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleResetToSample = async () => {
    clearWorkspaceStorage();
    await clearAllPanelImagesLocal();
    const fresh = createInitialWorkspaceState();
    setWorkspace(fresh);
    setImageMap({});
    setDrawingMap({});
    setSelectedPanelId(fresh.projects[0].episodes[0].panels[0].id);
    setSceneFilter("ALL");
    setUndoStack([]);
  };

  // Dynamic inline CSS variables for custom colors & lamp glow
  const customRootStyle = useMemo(() => {
    const vars: Record<string, string> = {
      "--lamp-glow": String((workspace.appearance.lampGlow || 0) / 100),
    };
    if (workspace.appearance.accentTheme === "custom") {
      vars["--accent"] = workspace.appearance.customAccentHex;
      vars["--accent-hover"] = workspace.appearance.customAccentHex;
      vars["--accent-soft"] = `${workspace.appearance.customAccentHex}18`;
    }
    if (
      workspace.appearance.paperTint === "custom" &&
      workspace.appearance.lightingMode === "daylight"
    ) {
      vars["--bg-bristol"] = workspace.appearance.customPaperHex;
      vars["--ink"] = workspace.appearance.customInkHex;
      vars["--border-strong"] = workspace.appearance.customInkHex;
    }
    return vars as React.CSSProperties;
  }, [workspace.appearance]);

  const LightingIcon =
    workspace.appearance.lightingMode === "midnight"
      ? Moon
      : workspace.appearance.lightingMode === "studio-dim"
        ? SunHorizon
        : workspace.appearance.lightingMode === "desk-lamp"
          ? Lamp
          : Sun;

  return (
    <div
      className="pi-workspace-root"
      style={customRootStyle}
      data-paper={workspace.appearance.paperTint}
      data-accent={workspace.appearance.accentTheme}
      data-lighting={workspace.appearance.lightingMode}
      data-grid={workspace.appearance.gridStyle}
      data-density={workspace.appearance.density}
      data-font-scale={workspace.appearance.fontScale}
    >
      <div className="pi-lamp-overlay" aria-hidden="true" />

      <BrandIntro
        key={replayIntroKey}
        forcePlay={forceIntro}
        onFinished={() => setForceIntro(false)}
      />

      {/* TOP WORKSPACE HEADER */}
      <header className="pi-header">
        <div className="pi-header-inner">
          <button
            type="button"
            className="pi-brand pi-brand-btn"
            onClick={() => setActiveTab("home")}
          >
            <BrandMark />
            <div style={{ textAlign: "left" }}>
              <div className="pi-brand-name">Panel &amp; Ink</div>
              <div className="pi-brand-sub pi-mono">{t.brandSub}</div>
            </div>
          </button>

          <nav className="pi-nav" aria-label="Workspace sections">
            {(
              [
                ["home", t.navHome, House],
                ["studio", t.navStudio, ImageSquare],
                ["planner", t.navPlanner, Notebook],
                ["publish", t.navPublish, Scissors],
                ["tools", t.navTools, Wrench],
                ["customize", t.navCustomize, PaintBrush],
                ["pricing", t.navPricing, Tag],
              ] as const
            ).map(([tabId, label, Icon]) => (
              <button
                key={tabId}
                type="button"
                className={`pi-nav-tab ${activeTab === tabId ? "is-active" : ""}`}
                onClick={() => setActiveTab(tabId)}
              >
                <Icon size={15} className="pi-icon" />
                {label}
              </button>
            ))}
          </nav>

          <div className="pi-header-actions">
            {/* Quick Language Selector */}
            <label className="pi-lang-select-wrap" title={t.languageLabel}>
              <Globe size={14} className="pi-icon" />
              <select
                className="pi-lang-select pi-mono"
                aria-label={t.languageLabel}
                value={workspace.appearance.language}
                onChange={(e) =>
                  setWorkspace((prev) => ({
                    ...prev,
                    appearance: {
                      ...prev.appearance,
                      language: e.target.value as LanguageCode,
                    },
                  }))
                }
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.code.toUpperCase()}
                  </option>
                ))}
              </select>
            </label>

            {/* Quick Lighting Toggle */}
            <button
              type="button"
              className="pi-btn pi-btn-ghost pi-btn-sm"
              onClick={cycleLighting}
              title={`Studio lighting: ${workspace.appearance.lightingMode} (click to switch)`}
            >
              <LightingIcon size={15} className="pi-icon" />
            </button>

            {/* Always-Visible Guide Button */}
            <button
              type="button"
              className="pi-btn pi-btn-secondary pi-btn-sm"
              onClick={() => setGuideOpen(true)}
            >
              <BookOpen size={15} className="pi-icon" />
              <span>{t.btnGuide}</span>
            </button>

            {/* Account Button with Initial Avatar Badge when signed in */}
            <button
              type="button"
              className={`pi-btn pi-btn-sm ${sessionUser ? "pi-account-chip-btn" : "pi-btn-ghost"}`}
              onClick={() => setAuthModalOpen(true)}
              title={sessionUser ? `Signed in as ${sessionUser.email}` : "Sign in or create a free cloud account"}
            >
              {sessionUser ? (
                <>
                  <AccountAvatar email={sessionUser.email} size="sm" online />
                  <span className="pi-account-chip-label pi-hide-md">{getAccountHandle(sessionUser.email)}</span>
                </>
              ) : (
                <>
                  <UserCircle size={15} className="pi-icon" />
                  <span className="pi-hide-md">Account</span>
                </>
              )}
            </button>

            {activeTab === "studio" && (
              <button
                type="button"
                className="pi-btn pi-btn-ghost pi-btn-sm pi-hide-md"
                disabled={undoStack.length === 0}
                onClick={handleUndo}
                title="Undo last panel or spacing change (Cmd/Ctrl+Z)"
              >
                <ArrowCounterClockwise size={15} className="pi-icon" />
                {t.btnUndo} ({undoStack.length})
              </button>
            )}

            <button
              type="button"
              className="pi-btn pi-btn-primary pi-btn-sm pi-hide-xs"
              onClick={() => setActiveTab("publish")}
            >
              <Scissors size={15} className="pi-icon" />
              {t.btnPublishKit}
            </button>
          </div>
        </div>
      </header>

      <main className="pi-shell">
        {/* PROJECT & EPISODE CONTEXT BAR (visible in Studio & Publish) */}
        {(activeTab === "studio" || activeTab === "publish") && (
          <div className="pi-context-bar pi-crop-frame">
            <div className="pi-context-selectors">
              <div className="pi-context-group">
                <label className="pi-mono pi-context-label" htmlFor="proj-select">
                  <FolderOpen size={13} /> PROJECT
                </label>
                <select
                  id="proj-select"
                  className="pi-select pi-select-compact"
                  value={activeProject.id}
                  onChange={(e) => handleSwitchProject(e.target.value)}
                >
                  {workspace.projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="pi-icon-btn"
                  title="New project"
                  onClick={() => {
                    setCreatingMode(creatingMode === "project" ? "none" : "project");
                    setNewItemTitle("");
                  }}
                >
                  <Plus size={14} />
                </button>
              </div>

              <div className="pi-context-group">
                <label className="pi-mono pi-context-label" htmlFor="ep-select">
                  EPISODE
                </label>
                <select
                  id="ep-select"
                  className="pi-select pi-select-compact"
                  value={activeEpisode.id}
                  onChange={(e) => handleSwitchEpisode(e.target.value)}
                >
                  {activeProject.episodes.map((ep) => (
                    <option key={ep.id} value={ep.id}>
                      {ep.number} — {ep.title}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="pi-icon-btn"
                  title="New episode"
                  onClick={() => {
                    setCreatingMode(creatingMode === "episode" ? "none" : "episode");
                    setNewItemTitle("");
                  }}
                >
                  <Plus size={14} />
                </button>
              </div>

              <div className="pi-context-group">
                <label className="pi-mono pi-context-label" htmlFor="ep-status">
                  STATUS
                </label>
                <select
                  id="ep-status"
                  className="pi-select pi-select-compact pi-mono"
                  value={activeEpisode.status}
                  onChange={(e) =>
                    updateActiveEpisode({
                      status: e.target.value as EpisodeItem["status"],
                    })
                  }
                >
                  <option value="Draft">Draft</option>
                  <option value="Lettering">Lettering</option>
                  <option value="Ready">Ready</option>
                  <option value="Published">Published</option>
                </select>
              </div>
            </div>

            <div className="pi-context-meta">
              <span className="pi-tier-badge is-free pi-mono">{autosaveStatus}</span>
              <span className="pi-mono pi-muted" style={{ fontSize: 11.5 }}>
                {panels.length} pages · {Object.keys(drawingMap).length} inked ·{" "}
                {warningCount === 0 ? "Checks clear" : `${warningCount} notice${warningCount === 1 ? "" : "s"}`}
              </span>
            </div>

            {creatingMode !== "none" && (
              <div className="pi-inline-create">
                <input
                  className="pi-input"
                  placeholder={
                    creatingMode === "project"
                      ? "New series/project title..."
                      : "New episode title..."
                  }
                  value={newItemTitle}
                  onChange={(e) => setNewItemTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleCreateProjectOrEpisode();
                    if (e.key === "Escape") setCreatingMode("none");
                  }}
                  autoFocus
                />
                <button
                  type="button"
                  className="pi-btn pi-btn-primary pi-btn-sm"
                  disabled={!newItemTitle.trim()}
                  onClick={handleCreateProjectOrEpisode}
                >
                  Create {creatingMode === "project" ? "Project" : "Episode"}
                </button>
                <button
                  type="button"
                  className="pi-btn pi-btn-ghost pi-btn-sm"
                  onClick={() => setCreatingMode("none")}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}

        {studioToast && (
          <div className="pi-toast" role="status">
            <CheckCircle size={15} className="pi-icon" />
            {studioToast}
          </div>
        )}

        {/* VIEW 0: FRONT PAGE (ABOUT US & BENEFITS) */}
        {activeTab === "home" && (
          <ModuleBoundary name="Home">
            <HomePage
              t={t}
              lightingMode={workspace.appearance.lightingMode}
              onChangeLighting={(mode) =>
                setWorkspace((prev) => ({
                  ...prev,
                  appearance: { ...prev.appearance, lightingMode: mode },
                }))
              }
              onOpenStudio={() => {
                setActiveTab("studio");
                setPreviewMode("phone");
              }}
              onOpenDrawing={() => {
                setActiveTab("studio");
                setPreviewMode("draw");
              }}
              onOpenPublish={() => setActiveTab("publish")}
              onOpenCustomize={() => setActiveTab("customize")}
              onOpenPricing={() => setActiveTab("pricing")}
              onOpenGuide={() => setGuideOpen(true)}
            />
          </ModuleBoundary>
        )}

        {/* VIEW 1: MAIN COMIC STUDIO */}
        {activeTab === "studio" && (
          <div className="pi-view-enter">
            {workspace.appearance.showBeginnerWalkthrough !== false && (
              <div className="pi-walkthrough-bar pi-crop-frame" role="region" aria-label="First episode walkthrough">
                <div>
                  <strong style={{ fontSize: 13.5 }}>First-Episode Walkthrough:</strong>{" "}
                  <span className="pi-muted">
                    1. Plan scenes &amp; characters in <strong>Planner</strong> → 2. Import art or ink in <strong>Draw / Ink</strong> → 3. Check 375px phone lettering &amp; contrast in <strong>Check</strong> → 4. Export all platforms in <strong>Publish</strong>.
                  </span>
                </div>
                <button
                  type="button"
                  className="pi-btn pi-btn-ghost pi-btn-sm"
                  onClick={() =>
                    setWorkspace((prev) => ({
                      ...prev,
                      appearance: { ...prev.appearance, showBeginnerWalkthrough: false },
                    }))
                  }
                >
                  Dismiss
                </button>
              </div>
            )}
            <div className="pi-template-strip">
              <span className="pi-mono pi-muted" style={{ fontSize: 11.5, fontWeight: 700 }}>
                ADD PAGE:
              </span>
              {PAGE_TEMPLATES.map((tpl, idx) => (
                <button
                  key={tpl.label}
                  type="button"
                  className="pi-btn pi-btn-secondary pi-btn-sm"
                  title={tpl.desc}
                  onClick={() => handleAddTemplate(idx)}
                >
                  <Plus size={13} className="pi-icon" />
                  {tpl.label}
                </button>
              ))}
              <button
                type="button"
                className={`pi-btn pi-btn-sm ${previewMode === "draw" ? "pi-btn-primary" : "pi-btn-ghost"}`}
                style={{ marginLeft: "auto" }}
                onClick={() => setPreviewMode("draw")}
              >
                <PenNib size={14} className="pi-icon" />
                {t.stageDraw}
              </button>
            </div>

            <section className="pi-studio-grid">
              {/* COL 1: PAGES, SCENES & LOCAL IMPORT */}
              <ModuleBoundary name="Pages & Scenes">
                <div className="pi-module pi-crop-frame">
                  <div className="pi-module-head">
                    <h2 className="pi-module-title">
                      <ImageSquare size={18} className="pi-icon" />
                      Pages ({visiblePanels.length})
                    </h2>
                    <span className="pi-mono pi-muted" style={{ fontSize: 11.5 }}>
                      ORIGINALS SAFE
                    </span>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "82px 1fr", gap: 8, marginBottom: 10 }}>
                    <input
                      className="pi-input pi-mono"
                      aria-label="Episode number"
                      value={activeEpisode.number}
                      onChange={(e) => updateActiveEpisode({ number: e.target.value })}
                    />
                    <input
                      className="pi-input"
                      aria-label="Episode title"
                      value={activeEpisode.title}
                      onChange={(e) => updateActiveEpisode({ title: e.target.value })}
                    />
                  </div>

                  <div
                    className={`pi-dropzone ${isDraggingFiles ? "is-dragging" : ""}`}
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingFiles(true);
                    }}
                    onDragLeave={() => setIsDraggingFiles(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingFiles(false);
                      void handleImportFiles(e.dataTransfer.files);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      multiple
                      hidden
                      onChange={(e) => {
                        void handleImportFiles(e.target.files);
                        e.target.value = "";
                      }}
                    />
                    <div className="pi-dropzone-title">
                      <UploadSimple size={16} className="pi-icon" />
                      {importProgress || "Import Artwork (PNG / JPG / WebP)"}
                    </div>
                    <div className="pi-dropzone-sub pi-mono">
                      Magic-byte verified · Max 12 MB · Processed locally
                    </div>
                  </div>

                  {importError && (
                    <div className="pi-notice is-vermilion" style={{ marginBottom: 10 }} role="alert">
                      {importError}
                    </div>
                  )}

                  {scenes.length > 1 && (
                    <div className="pi-chip-row" style={{ marginBottom: 10 }}>
                      <button
                        type="button"
                        className={`pi-dest-chip ${sceneFilter === "ALL" ? "is-selected" : ""}`}
                        onClick={() => setSceneFilter("ALL")}
                      >
                        All Scenes
                      </button>
                      {scenes.map((sc) => (
                        <button
                          key={sc}
                          type="button"
                          className={`pi-dest-chip ${sceneFilter === sc ? "is-selected" : ""}`}
                          onClick={() => setSceneFilter(sc)}
                        >
                          {sc}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="pi-panel-list">
                    {visiblePanels.map((panel) => {
                      const realIndex = panels.findIndex((p) => p.id === panel.id);
                      return (
                        <div
                          key={panel.id}
                          className={`pi-panel-card ${panel.id === selectedPanel?.id ? "is-active" : ""} ${
                            recentlyMovedId === panel.id ? "is-moved" : ""
                          }`}
                          onClick={() => selectAndScroll(panel.id)}
                        >
                          <div className="pi-thumb-box">
                            <StyledPageCanvas
                              panel={panel}
                              index={realIndex}
                              width={120}
                              customSrc={imageMap[panel.id]}
                              drawingSrc={drawingMap[panel.id]}
                            />
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div className="pi-panel-meta">
                              <span className="pi-beat-tag pi-mono">
                                P{String(realIndex + 1).padStart(2, "0")} · {panel.beat}
                              </span>
                              {drawingMap[panel.id] && (
                                <span className="pi-mini-ink pi-mono">INKED</span>
                              )}
                              {panel.highlightBadge && (
                                <span className="pi-mini-hl pi-mono">{panel.highlightBadge}</span>
                              )}
                            </div>
                            <div className="pi-panel-name">{panel.title}</div>
                            <div className="pi-panel-dialogue">
                              {panel.scene ? `${panel.scene} · ` : ""}
                              {panel.dialogue || "Visual panel"}
                            </div>
                            <div className="pi-panel-controls" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                className="pi-icon-btn"
                                title="Move page up"
                                disabled={realIndex === 0}
                                onClick={() => handleMovePanel(panel.id, -1)}
                              >
                                <ArrowUp size={13} />
                              </button>
                              <button
                                type="button"
                                className="pi-icon-btn"
                                title="Move page down"
                                disabled={realIndex === panels.length - 1}
                                onClick={() => handleMovePanel(panel.id, 1)}
                              >
                                <ArrowDown size={13} />
                              </button>
                              <button
                                type="button"
                                className="pi-icon-btn"
                                title="Draw / Ink on this page"
                                onClick={() => {
                                  setSelectedPanelId(panel.id);
                                  setPreviewMode("draw");
                                }}
                              >
                                <PenNib size={13} />
                              </button>
                              <button
                                type="button"
                                className="pi-icon-btn"
                                title="Duplicate page"
                                onClick={() => handleDuplicatePage(panel)}
                              >
                                <CopySimple size={13} />
                              </button>
                              <button
                                type="button"
                                className="pi-icon-btn"
                                title="Delete page"
                                disabled={panels.length <= 1}
                                onClick={() => void handleDeletePanel(panel.id)}
                              >
                                <Trash size={13} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </ModuleBoundary>

              {/* COL 2: LIVE READER & STYLUS DRAWING STAGE */}
              <ModuleBoundary name="Live Stage">
                <div className="pi-module pi-module-centerpiece pi-crop-frame">
                  <div className="pi-module-head">
                    <h2 className="pi-module-title">
                      <SlidersHorizontal size={18} className="pi-icon" />
                      Live Stage
                    </h2>
                    <div className="pi-segmented" role="tablist">
                      <button
                        type="button"
                        className={previewMode === "phone" ? "is-active" : ""}
                        onClick={() => setPreviewMode("phone")}
                      >
                        {t.stagePhone}
                      </button>
                      <button
                        type="button"
                        className={previewMode === "single" ? "is-active" : ""}
                        onClick={() => setPreviewMode("single")}
                      >
                        {t.stageSingle}
                      </button>
                      <button
                        type="button"
                        className={previewMode === "draw" ? "is-active" : ""}
                        onClick={() => setPreviewMode("draw")}
                      >
                        {t.stageDraw}
                      </button>
                      <button
                        type="button"
                        className={previewMode === "script" ? "is-active" : ""}
                        onClick={() => setPreviewMode("script")}
                      >
                        {t.stageScript}
                      </button>
                    </div>
                  </div>

                  {previewMode === "phone" && (
                    <>
                      <div className="pi-pacing-toolbar">
                        <div className="pi-segmented" aria-label="Gutter spacing scale">
                          {[
                            { l: "0.6×", v: 0.6 },
                            { l: "1×", v: 1 },
                            { l: "1.5×", v: 1.5 },
                          ].map((o) => (
                            <button
                              key={o.l}
                              type="button"
                              className={activeEpisode.gutterScale === o.v ? "is-active" : ""}
                              onClick={() => {
                                pushUndo();
                                updateActiveEpisode({ gutterScale: o.v });
                              }}
                            >
                              {o.l}
                            </button>
                          ))}
                        </div>
                        <div className="pi-segmented" aria-label="Reading direction">
                          {([
                            ["ltr", "LTR"],
                            ["rtl", "RTL (Manga)"],
                          ] as const).map(([dir, lbl]) => (
                            <button
                              key={dir}
                              type="button"
                              className={(activeEpisode.readingDirection || "ltr") === dir ? "is-active" : ""}
                              onClick={() => updateActiveEpisode({ readingDirection: dir })}
                            >
                              {lbl}
                            </button>
                          ))}
                        </div>
                        <div className="pi-segmented" aria-label="Phone reader background">
                          {(["bristol", "white", "ink"] as const).map((theme) => (
                            <button
                              key={theme}
                              type="button"
                              className={activeEpisode.canvasTheme === theme ? "is-active" : ""}
                              onClick={() => updateActiveEpisode({ canvasTheme: theme })}
                            >
                              {theme}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="pi-guide-toggles">
                        <label className="pi-check-chip">
                          <input
                            type="checkbox"
                            checked={showTextGuide}
                            onChange={(e) => setShowTextGuide(e.target.checked)}
                          />
                          <Eye size={13} /> Small-text guide
                        </label>
                        <label className="pi-check-chip">
                          <input
                            type="checkbox"
                            checked={showGapGuide}
                            onChange={(e) => setShowGapGuide(e.target.checked)}
                          />
                          <SlidersHorizontal size={13} /> Gap rhythm guide
                        </label>
                      </div>

                      <div className="pi-playhead-bar">
                        <div className="pi-playhead-track">
                          <div
                            className="pi-playhead-fill"
                            style={{ width: `${Math.max(4, scrollProgress)}%` }}
                          />
                        </div>
                        <div className="pi-playhead-stats pi-mono">
                          <span>
                            PAGE {String(activeViewportIndex + 1).padStart(2, "0")} /{" "}
                            {String(panels.length).padStart(2, "0")}
                          </span>
                          <span>{scrollProgress}% · 375px PHONE</span>
                        </div>
                      </div>

                      <div className="pi-phone-bezel">
                        <div className="pi-phone-notch" />
                        <div
                          ref={phoneScrollRef}
                          onScroll={handlePhoneScroll}
                          className={`pi-phone-screen theme-${activeEpisode.canvasTheme}`}
                        >
                          <div style={{ padding: "12px 10px 24px" }}>
                            {panels.map((panel, index) => {
                              const gutterH = Math.round(panel.gutterPx * activeEpisode.gutterScale);
                              const phonePx = Math.round((panel.fontSize * 375) / 600);
                              return (
                                <div
                                  key={panel.id}
                                  ref={(n) => {
                                    panelNodeRefs.current[panel.id] = n;
                                  }}
                                  className={`pi-scroll-panel-wrap ${
                                    panel.id === selectedPanel?.id ? "is-selected-stage" : ""
                                  }`}
                                  onClick={() => setSelectedPanelId(panel.id)}
                                >
                                  <StyledPageCanvas
                                    panel={panel}
                                    index={index}
                                    width={355}
                                    customSrc={imageMap[panel.id]}
                                    drawingSrc={drawingMap[panel.id]}
                                  />
                                  {showTextGuide &&
                                    panel.dialogue.trim() &&
                                    (phonePx < 13 || panel.dialogue.length > 52) && (
                                      <div className="pi-gentle-tip">
                                        Readability tip: ~{phonePx}px rendered text ({panel.dialogue.length}{" "}
                                        chars) — consider larger type or splitting dialogue.
                                      </div>
                                    )}
                                  {index < panels.length - 1 && (
                                    <div className="pi-gutter-ruler" style={{ height: `${gutterH}px` }}>
                                      <span className="pi-gutter-badge pi-mono">{gutterH}px gap</span>
                                    </div>
                                  )}
                                  {showGapGuide &&
                                    index < panels.length - 1 &&
                                    (gutterH < 44 || gutterH > 195) && (
                                      <div className="pi-gentle-tip">
                                        {gutterH < 44
                                          ? "Tight gap — fast action cut."
                                          : "Wide gap — dramatic pause beat."}
                                      </div>
                                    )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </>
                  )}

                  {previewMode === "single" && selectedPanel && (
                    <div className="pi-single-stage">
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: 10,
                          gap: 8,
                          flexWrap: "wrap",
                        }}
                      >
                        <span className="pi-mono pi-muted" style={{ fontSize: 12 }}>
                          PAGE {String(selectedIndex + 1).padStart(2, "0")} /{" "}
                          {String(panels.length).padStart(2, "0")} · {selectedPanel.scene || "Unassigned Scene"}
                        </span>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            type="button"
                            className="pi-btn pi-btn-secondary pi-btn-sm"
                            onClick={() => setPreviewMode("draw")}
                          >
                            <PenNib size={13} /> Ink on Page
                          </button>
                          <button
                            type="button"
                            className="pi-btn pi-btn-ghost pi-btn-sm"
                            disabled={selectedIndex === 0}
                            onClick={() => setSelectedPanelId(panels[selectedIndex - 1].id)}
                          >
                            Prev
                          </button>
                          <button
                            type="button"
                            className="pi-btn pi-btn-ghost pi-btn-sm"
                            disabled={selectedIndex === panels.length - 1}
                            onClick={() => setSelectedPanelId(panels[selectedIndex + 1].id)}
                          >
                            Next
                          </button>
                        </div>
                      </div>
                      <div className="pi-single-canvas-wrap">
                        <StyledPageCanvas
                          panel={selectedPanel}
                          index={selectedIndex}
                          width={540}
                          customSrc={imageMap[selectedPanel.id]}
                          drawingSrc={drawingMap[selectedPanel.id]}
                        />
                      </div>
                    </div>
                  )}

                  {previewMode === "draw" && selectedPanel && (
                    <DrawingCanvas
                      panel={selectedPanel}
                      panelIndex={selectedIndex}
                      customSrc={imageMap[selectedPanel.id]}
                      savedDrawingSrc={drawingMap[selectedPanel.id]}
                      onSaveDrawing={(panelId, dataUrl) => {
                        handleSaveDrawing(panelId, dataUrl);
                        notify(dataUrl ? "Hand-drawn ink layer saved to page." : "Cleared ink layer.");
                      }}
                    />
                  )}

                  {previewMode === "script" && (
                    <div className="pi-script-view">
                      <div className="pi-design-group">
                        <div className="pi-label">
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                            <Notebook size={15} /> Episode Synopsis &amp; Production Notes
                          </span>
                        </div>
                        <textarea
                          className="pi-textarea"
                          rows={2}
                          placeholder="Episode summary..."
                          value={activeEpisode.synopsis}
                          onChange={(e) => updateActiveEpisode({ synopsis: e.target.value })}
                          style={{ marginBottom: 8 }}
                        />
                        <textarea
                          className="pi-textarea"
                          rows={2}
                          placeholder="Art direction, lettering reminders, or continuity notes..."
                          value={activeEpisode.episodeNotes}
                          onChange={(e) => updateActiveEpisode({ episodeNotes: e.target.value })}
                        />
                      </div>

                      <div className="pi-script-list">
                        {panels.map((p, idx) => (
                          <div
                            key={p.id}
                            className={`pi-script-card ${p.id === selectedPanel?.id ? "is-active" : ""}`}
                            onClick={() => setSelectedPanelId(p.id)}
                          >
                            <div className="pi-script-card-head">
                              <span className="pi-beat-tag pi-mono">
                                P{String(idx + 1).padStart(2, "0")} · {p.beat}
                              </span>
                              <input
                                className="pi-input pi-input-inline"
                                placeholder="Scene name"
                                value={p.scene}
                                onChange={(e) => updatePanelById(p.id, { scene: e.target.value })}
                              />
                              <input
                                className="pi-input pi-input-inline"
                                placeholder="Speaker"
                                value={p.speaker}
                                onChange={(e) => updatePanelById(p.id, { speaker: e.target.value })}
                              />
                            </div>
                            <textarea
                              className="pi-textarea"
                              rows={2}
                              placeholder="Dialogue or narration..."
                              value={p.dialogue}
                              onChange={(e) => updatePanelById(p.id, { dialogue: e.target.value })}
                              style={{ marginTop: 8 }}
                            />
                            <input
                              className="pi-input"
                              placeholder="Director / lettering note for this panel..."
                              value={p.notes}
                              onChange={(e) => updatePanelById(p.id, { notes: e.target.value })}
                              style={{ marginTop: 6, fontSize: 13 }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </ModuleBoundary>

              {/* COL 3: INSPECTOR */}
              <ModuleBoundary name="Inspector">
                <div className="pi-module pi-crop-frame">
                  <div className="pi-tabs" role="tablist">
                    <button
                      type="button"
                      className={`pi-tab ${inspectorTab === "design" ? "is-active" : ""}`}
                      onClick={() => setInspectorTab("design")}
                    >
                      <TextT size={14} className="pi-icon" /> Style
                    </button>
                    <button
                      type="button"
                      className={`pi-tab ${inspectorTab === "styles" ? "is-active" : ""}`}
                      onClick={() => setInspectorTab("styles")}
                    >
                      <Swatches size={14} className="pi-icon" /> Presets
                    </button>
                    <button
                      type="button"
                      className={`pi-tab ${inspectorTab === "quality" ? "is-active" : ""}`}
                      onClick={() => setInspectorTab("quality")}
                    >
                      <CheckCircle size={14} className="pi-icon" /> Check
                      {warningCount > 0 && <span className="pi-count-dot">{warningCount}</span>}
                    </button>
                  </div>

                  {inspectorTab === "design" && selectedPanel && (
                    <div className="pi-designer-scroll">
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
                        <div>
                          <label className="pi-label">Scene</label>
                          <input
                            className="pi-input"
                            value={selectedPanel.scene}
                            onChange={(e) => updateSelectedPanel({ scene: e.target.value })}
                          />
                        </div>
                        <div>
                          <label className="pi-label">Speaker</label>
                          <input
                            className="pi-input"
                            placeholder="Narrator / Character"
                            value={selectedPanel.speaker}
                            onChange={(e) => updateSelectedPanel({ speaker: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="pi-field">
                        <label className="pi-label">Page Title</label>
                        <input
                          className="pi-input"
                          value={selectedPanel.title}
                          onChange={(e) => updateSelectedPanel({ title: e.target.value })}
                        />
                      </div>

                      <div className="pi-field">
                        <label className="pi-label">Dialogue / Caption</label>
                        <textarea
                          className="pi-textarea"
                          rows={2}
                          value={selectedPanel.dialogue}
                          onChange={(e) => updateSelectedPanel({ dialogue: e.target.value })}
                        />
                      </div>

                      <div className="pi-field">
                        <label className="pi-label">Subtitle / Bottom Note</label>
                        <input
                          className="pi-input"
                          placeholder="Optional episode footer or teaser..."
                          value={selectedPanel.subText}
                          onChange={(e) => updateSelectedPanel({ subText: e.target.value })}
                        />
                      </div>

                      {selectedPanel.source !== "local-image" && (
                        <div className="pi-design-group">
                          <div className="pi-label">Page Layout Proportion</div>
                          <div className="pi-chip-row">
                            {LAYOUT_OPTIONS.map((lo) => (
                              <button
                                key={lo.value}
                                type="button"
                                className={`pi-dest-chip ${selectedPanel.pageLayout === lo.value ? "is-selected" : ""}`}
                                onClick={() =>
                                  updateSelectedPanel({
                                    pageLayout: lo.value,
                                    aspectRatio: LAYOUT_ASPECT_RATIOS[lo.value],
                                  })
                                }
                              >
                                {lo.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="pi-design-group">
                        <div className="pi-label">
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                            <TextT size={15} /> Typography
                          </span>
                          <span className="pi-mono">{selectedPanel.fontSize}px</span>
                        </div>
                        <div className="pi-chip-row">
                          {(
                            [
                              ["jakarta", "Clean"],
                              ["comic", "Comic"],
                              ["serif", "Serif"],
                              ["mono", "Mono"],
                              ["impact", "Impact"],
                            ] as Array<[FontStyle, string]>
                          ).map(([val, lbl]) => (
                            <button
                              key={val}
                              type="button"
                              className={`pi-dest-chip ${selectedPanel.fontStyle === val ? "is-selected" : ""}`}
                              onClick={() => updateSelectedPanel({ fontStyle: val })}
                            >
                              {lbl}
                            </button>
                          ))}
                        </div>
                        <input
                          type="range"
                          min={18}
                          max={46}
                          value={selectedPanel.fontSize}
                          onChange={(e) => updateSelectedPanel({ fontSize: Number(e.target.value) })}
                          style={{ width: "100%", accentColor: "var(--accent)", margin: "10px 0" }}
                        />
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                          <div className="pi-segmented">
                            {(["left", "center", "right"] as const).map((a) => (
                              <button
                                key={a}
                                type="button"
                                className={selectedPanel.textAlign === a ? "is-active" : ""}
                                onClick={() => updateSelectedPanel({ textAlign: a })}
                              >
                                {a}
                              </button>
                            ))}
                          </div>
                          <div style={{ display: "flex", gap: 6 }}>
                            {TEXT_COLORS.map((c) => (
                              <button
                                key={c}
                                type="button"
                                className={`pi-swatch ${selectedPanel.textColor === c ? "is-active" : ""}`}
                                style={{ background: c }}
                                title={`Text color ${c}`}
                                onClick={() => updateSelectedPanel({ textColor: c })}
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="pi-design-group">
                        <div className="pi-label">
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                            <HighlighterCircle size={15} /> Bubble &amp; Text Highlighter
                          </span>
                          <div className="pi-segmented" aria-label="Speech bubble vertical position">
                            {(["top", "center", "bottom"] as const).map((pos) => (
                              <button
                                key={pos}
                                type="button"
                                className={(selectedPanel.bubblePosition || "bottom") === pos ? "is-active" : ""}
                                onClick={() => updateSelectedPanel({ bubblePosition: pos })}
                              >
                                {pos}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="pi-chip-row" style={{ marginBottom: 10 }}>
                          {(
                            [
                              ["caption", "Caption"],
                              ["speech", "Speech"],
                              ["shout", "Shout"],
                              ["whisper", "Whisper"],
                              ["none", "No Box"],
                            ] as Array<[BubbleStyle, string]>
                          ).map(([val, lbl]) => (
                            <button
                              key={val}
                              type="button"
                              className={`pi-dest-chip ${selectedPanel.bubbleStyle === val ? "is-selected" : ""}`}
                              onClick={() => updateSelectedPanel({ bubbleStyle: val })}
                            >
                              {lbl}
                            </button>
                          ))}
                        </div>
                        <div className="pi-chip-row">
                          {HIGHLIGHT_OPTIONS.map((hl) => (
                            <button
                              key={hl.value}
                              type="button"
                              className={`pi-dest-chip ${selectedPanel.highlightColor === hl.value ? "is-selected" : ""}`}
                              onClick={() => updateSelectedPanel({ highlightColor: hl.value })}
                            >
                              <span className="pi-inline-dot" style={{ background: hl.swatch }} />
                              {hl.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="pi-design-group">
                        <div className="pi-label">
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                            <Sparkle size={15} /> Callout Badge &amp; SFX Stamp
                          </span>
                        </div>
                        <input
                          className="pi-input pi-mono"
                          style={{ marginBottom: 6 }}
                          placeholder="Badge (e.g. PLOT TWIST)"
                          value={selectedPanel.highlightBadge}
                          onChange={(e) => updateSelectedPanel({ highlightBadge: e.target.value })}
                        />
                        <div className="pi-chip-row" style={{ marginBottom: 10 }}>
                          {QUICK_BADGES.map((b) => (
                            <button
                              key={b || "clear-b"}
                              type="button"
                              className={`pi-dest-chip ${selectedPanel.highlightBadge === b ? "is-selected" : ""}`}
                              onClick={() => updateSelectedPanel({ highlightBadge: b })}
                            >
                              {b || "Clear"}
                            </button>
                          ))}
                        </div>
                        <input
                          className="pi-input pi-mono"
                          style={{ marginBottom: 6 }}
                          placeholder="SFX (e.g. KRA-KOOM!)"
                          value={selectedPanel.sfx}
                          onChange={(e) => updateSelectedPanel({ sfx: e.target.value })}
                        />
                        <div className="pi-chip-row">
                          {QUICK_SFX.map((s) => (
                            <button
                              key={s || "clear-s"}
                              type="button"
                              className={`pi-dest-chip ${selectedPanel.sfx === s ? "is-selected" : ""}`}
                              onClick={() => updateSelectedPanel({ sfx: s })}
                            >
                              {s || "Clear"}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="pi-design-group" style={{ marginBottom: 0 }}>
                        <div className="pi-label">Frame Border, Mood &amp; Spacing</div>
                        <div className="pi-chip-row" style={{ marginBottom: 10 }}>
                          {(
                            [
                              ["classic", "Classic"],
                              ["double", "Double"],
                              ["vermilion", "Red Frame"],
                              ["polaroid", "Polaroid"],
                              ["fullbleed", "Full Bleed"],
                            ] as Array<[FrameStyle, string]>
                          ).map(([val, lbl]) => (
                            <button
                              key={val}
                              type="button"
                              className={`pi-dest-chip ${selectedPanel.frameStyle === val ? "is-selected" : ""}`}
                              onClick={() => updateSelectedPanel({ frameStyle: val })}
                            >
                              {lbl}
                            </button>
                          ))}
                        </div>
                        <div className="pi-chip-row" style={{ marginBottom: 10 }}>
                          {MOOD_OPTIONS.map((m) => (
                            <button
                              key={m.value}
                              type="button"
                              className={`pi-dest-chip ${selectedPanel.backdropMood === m.value ? "is-selected" : ""}`}
                              onClick={() => updateSelectedPanel({ backdropMood: m.value })}
                            >
                              <span className="pi-inline-dot" style={{ background: m.swatch }} />
                              {m.label}
                            </button>
                          ))}
                        </div>
                        <label className="pi-label">
                          <span>Vertical Gap After Page</span>
                          <span className="pi-mono">{selectedPanel.gutterPx}px</span>
                        </label>
                        <input
                          type="range"
                          min={24}
                          max={240}
                          step={8}
                          value={selectedPanel.gutterPx}
                          onMouseDown={pushUndo}
                          onChange={(e) => updateSelectedPanel({ gutterPx: Number(e.target.value) })}
                          style={{ width: "100%", accentColor: "var(--accent)" }}
                        />
                      </div>
                    </div>
                  )}

                  {inspectorTab === "styles" && (
                    <div className="pi-designer-scroll">
                      <div className="pi-design-group">
                        <div className="pi-label">
                          <span>Save Current Page as Reusable Style</span>
                          <span className="pi-tier-badge is-free pi-mono">FREE</span>
                        </div>
                        <div style={{ display: "flex", gap: 6 }}>
                          <input
                            className="pi-input"
                            placeholder="Style name..."
                            value={quickStyleName}
                            onChange={(e) => setQuickStyleName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && quickStyleName.trim()) {
                                handleSaveStyleFromCurrent(
                                  quickStyleName.trim(),
                                  `Saved from ${selectedPanel?.title || "page"}`
                                );
                                setQuickStyleName("");
                              }
                            }}
                          />
                          <button
                            type="button"
                            className="pi-btn pi-btn-primary pi-btn-sm"
                            disabled={!quickStyleName.trim()}
                            onClick={() => {
                              handleSaveStyleFromCurrent(
                                quickStyleName.trim(),
                                `Saved from ${selectedPanel?.title || "page"}`
                              );
                              setQuickStyleName("");
                            }}
                          >
                            Save
                          </button>
                        </div>
                      </div>

                      <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                        {workspace.savedStyles.map((st) => (
                          <div key={st.id} className="pi-style-card">
                            <strong style={{ fontSize: 14 }}>{st.name}</strong>
                            <div className="pi-muted" style={{ fontSize: 12 }}>{st.description}</div>
                            <div className="pi-mono pi-muted" style={{ fontSize: 11, margin: "6px 0" }}>
                              {st.fontStyle} · {st.fontSize}px · {st.bubbleStyle} · {st.frameStyle}
                            </div>
                            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                              <button
                                type="button"
                                className="pi-btn pi-btn-secondary pi-btn-sm"
                                onClick={() => applyStyleToPage(st)}
                              >
                                Apply Page
                              </button>
                              <button
                                type="button"
                                className="pi-btn pi-btn-ghost pi-btn-sm"
                                onClick={() => applyStyleToEpisode(st)}
                              >
                                Apply Episode
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {inspectorTab === "quality" && (
                    <div className="pi-designer-scroll">
                      <div className="pi-design-group">
                        <div className="pi-label">
                          <span>Readability &amp; Export Quality Audit</span>
                          <span className="pi-tier-badge is-free pi-mono">LIVE</span>
                        </div>
                        <p className="pi-muted" style={{ margin: 0, fontSize: 12.5 }}>
                          Checks mobile phone lettering scale (375px), WCAG text contrast (≥ 4.5:1),
                          panel gap pacing, and imported image resolution. Suggestions never auto-edit your art.
                        </p>
                      </div>

                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {qualityFindings.map((f) => (
                          <div key={f.id} className={`pi-audit-card is-${f.severity}`}>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                              <strong style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 13 }}>
                                {f.severity === "pass" && <CheckCircle size={15} />}
                                {f.severity === "warning" && <WarningCircle size={15} />}
                                {f.severity === "info" && <Info size={15} />}
                                {f.category}
                              </strong>
                              <span className="pi-mono pi-muted" style={{ fontSize: 11 }}>
                                {f.pageLabel}
                              </span>
                            </div>
                            <p style={{ margin: "4px 0 0", fontSize: 12.5 }}>{f.message}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </ModuleBoundary>
            </section>
          </div>
        )}

        {/* VIEW 1B: CREATOR PLANNER, REVIEWS, VERSIONS & PROGRESS */}
        {activeTab === "planner" && (
          <div className="pi-view-enter">
            <ModuleBoundary name="Creator Planner">
              <CreatorPlanner
                workspace={workspace}
                project={activeProject}
                episode={activeEpisode}
                onUpdateWorkspace={(patch) =>
                  setWorkspace((prev) => ({ ...prev, ...patch }))
                }
                onUpdateProject={(patch) =>
                  setWorkspace((prev) => ({
                    ...prev,
                    projects: prev.projects.map((p) =>
                      p.id === activeProject.id ? { ...p, ...patch } : p
                    ),
                  }))
                }
                onUpdateEpisode={updateActiveEpisode}
                onOpenUpgrade={(feature) => setUpgradeModal({ open: true, feature })}
              />
            </ModuleBoundary>
          </div>
        )}

        {/* VIEW 2: MULTI-DESTINATION PUBLISH HUB */}
        {activeTab === "publish" && (
          <div className="pi-view-enter">
            <ModuleBoundary name="Publish Hub">
              <PublishHub
                project={activeProject}
                episode={activeEpisode}
                imageMap={imageMap}
                drawingMap={drawingMap}
                exportPreset={activeExportPreset}
                accentHex={effectiveAccentHex}
                onUpdateEpisode={updateActiveEpisode}
                onOpenUpgrade={(feature) => setUpgradeModal({ open: true, feature })}
              />
            </ModuleBoundary>
          </div>
        )}

        {/* VIEW 3: TOOLS, BACKUPS & PRIVACY */}
        {activeTab === "tools" && (
          <div className="pi-view-enter">
            <ModuleBoundary name="Production Tools">
              <ToolsHub
                workspace={workspace}
                importedImageCount={Object.keys(imageMap).length}
                onRestoreBackup={(next) => {
                  setWorkspace(next);
                  const proj =
                    next.projects.find((p) => p.id === next.activeProjectId) || next.projects[0];
                  const ep =
                    proj?.episodes.find((e) => e.id === proj.activeEpisodeId) || proj?.episodes[0];
                  if (ep?.panels[0]) setSelectedPanelId(ep.panels[0].id);
                  setSceneFilter("ALL");
                }}
                onResetToSample={() => void handleResetToSample()}
                onOpenUpgrade={(feature) => setUpgradeModal({ open: true, feature })}
              />
            </ModuleBoundary>
          </div>
        )}

        {/* VIEW 4: WORKSPACE CUSTOMIZATION */}
        {activeTab === "customize" && (
          <div className="pi-view-enter">
            <ModuleBoundary name="Customize Workspace">
              <CustomizePanel
                t={t}
                appearance={workspace.appearance}
                onChangeAppearance={(next: WorkspaceAppearance) =>
                  setWorkspace((prev) => ({ ...prev, appearance: next }))
                }
                savedStyles={workspace.savedStyles}
                selectedPanel={selectedPanel}
                onSaveStyleFromCurrent={handleSaveStyleFromCurrent}
                onApplyStyleToPage={applyStyleToPage}
                onApplyStyleToEpisode={applyStyleToEpisode}
                onDeleteStyle={(id) =>
                  setWorkspace((prev) => ({
                    ...prev,
                    savedStyles: prev.savedStyles.filter((s) => s.id !== id),
                  }))
                }
                exportPresets={workspace.exportPresets}
                activeExportPresetId={workspace.activeExportPresetId}
                onSelectExportPreset={(id) =>
                  setWorkspace((prev) => ({ ...prev, activeExportPresetId: id }))
                }
                onUpdateExportPreset={(id, patch) =>
                  setWorkspace((prev) => ({
                    ...prev,
                    exportPresets: prev.exportPresets.map((p) =>
                      p.id === id ? { ...p, ...patch } : p
                    ),
                  }))
                }
                onResetAllCustomizations={() =>
                  setWorkspace((prev) => ({
                    ...prev,
                    appearance: { ...DEFAULT_APPEARANCE },
                    exportPresets: [...DEFAULT_EXPORT_PRESETS],
                    activeExportPresetId: DEFAULT_EXPORT_PRESETS[0].id,
                  }))
                }
                onReplayIntro={() => {
                  setForceIntro(true);
                  setReplayIntroKey((k) => k + 1);
                }}
                onOpenUpgrade={(feature) => setUpgradeModal({ open: true, feature })}
              />
            </ModuleBoundary>
          </div>
        )}

        {/* VIEW 5: 4-TIER TRANSPARENT PRICING */}
        {activeTab === "pricing" && (
          <div className="pi-view-enter">
            <ModuleBoundary name="Pricing">
              <PricingView
                t={t}
                onOpenUpgrade={(feature, planId) =>
                  setUpgradeModal({ open: true, feature, planId })
                }
              />
            </ModuleBoundary>
          </div>
        )}

        <footer className="pi-footer">
          <span className="pi-mono">PANEL &amp; INK · LOCAL-FIRST COMIC PRODUCTION WORKSPACE</span>
          <span>
            Processed in your browser · Originals untouched ·{" "}
            <button type="button" className="pi-link-btn" onClick={() => setGuideOpen(true)}>
              {t.btnGuide}
            </button>{" "}
            ·{" "}
            <a href="/privacy" className="pi-link-btn">
              Privacy Policy
            </a>{" "}
            ·{" "}
            <a href="/terms" className="pi-link-btn">
              Terms
            </a>{" "}
            ·{" "}
            <button type="button" className="pi-link-btn" onClick={() => setActiveTab("pricing")}>
              4 Plans
            </button>
          </span>
        </footer>
      </main>

      {/* Mobile Bottom Dock */}
      <nav className="pi-mobile-dock" aria-label="Mobile navigation">
        {(
          [
            ["home", t.navHome, House],
            ["studio", t.navStudio, ImageSquare],
            ["publish", t.navPublish, Scissors],
            ["customize", t.navCustomize, PaintBrush],
            ["pricing", t.navPricing, Tag],
          ] as const
        ).map(([tabId, label, Icon]) => (
          <button
            key={tabId}
            type="button"
            className={activeTab === tabId ? "is-active" : ""}
            onClick={() => setActiveTab(tabId)}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <StudioGuide
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        onNavigate={handleGuideNavigate}
        t={t}
      />

      <AuthPrototypeModal
        open={authModalOpen}
        activeProject={activeProject}
        externalNotice={authCallbackNotice}
        onSessionChange={setSessionUser}
        onClose={() => {
          setAuthModalOpen(false);
          setAuthCallbackNotice(null);
        }}
      />

      <UpgradeDialog
        open={upgradeModal.open}
        highlightedFeature={upgradeModal.feature}
        initialPlanId={upgradeModal.planId}
        onClose={() => setUpgradeModal({ open: false })}
      />
    </div>
  );
}
