"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowsClockwise,
  Check,
  DownloadSimple,
  FileImage,
  FilePdf,
  ShieldCheck,
  Trash,
  UploadSimple,
  WarningCircle,
} from "@phosphor-icons/react";

type OutputFormat = "image/webp" | "image/jpeg" | "image/png" | "application/pdf";

interface ConvertedItem {
  id: string;
  originalName: string;
  originalBytes: number;
  outputName: string;
  outputBytes: number;
  width: number;
  height: number;
  formatLabel: string;
  qualityUsed: string;
  format: OutputFormat;
  url: string;
  previewUrl: string;
}

const MAX_BYTES = 20 * 1024 * 1024;
const ALLOWED_INPUT = new Set(["image/png", "image/jpeg", "image/webp"]);

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Inspects actual file header magic bytes so renamed/malformed files are rejected safely.
 */
async function hasValidImageSignature(file: File): Promise<boolean> {
  try {
    const slice = await file.slice(0, 12).arrayBuffer();
    const b = new Uint8Array(slice);
    if (b.length < 12) return false;
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    const isPng = b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
    // JPEG: FF D8 FF
    const isJpeg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
    // WebP: RIFF....WEBP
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

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image could not be decoded."));
    img.src = src;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime: string,
  quality?: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Browser failed to encode this image."))),
      mime,
      quality
    );
  });
}

/**
 * Pure client-side multi-page PDF builder from JPEG image byte arrays.
 * Zero server uploads, zero external dependencies.
 */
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

  // Object 1: Catalog
  offsets.push(cursor);
  pushStr("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  // Kids list: each page uses 3 objects (Page, Image XObject, Content stream) starting at obj 3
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
    pushStr(
      `${contentObjId} 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
    );
  });

  const xrefStart = cursor;
  pushStr(`xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n`);
  offsets.forEach((off) => {
    pushStr(`${String(off).padStart(10, "0")} 00000 n \n`);
  });

  pushStr(
    `trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
  );

  return new Blob(chunks as BlobPart[], { type: "application/pdf" });
}

export function FileConverter() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [format, setFormat] = useState<OutputFormat>("image/webp");
  const [compressionMode, setCompressionMode] = useState<"quality" | "target-kb">("quality");
  const [quality, setQuality] = useState<number>(82);
  const [targetKb, setTargetKb] = useState<number>(350);
  const [maxWidth, setMaxWidth] = useState<number>(800);
  const [renamePrefix, setRenamePrefix] = useState<string>("");
  const [items, setItems] = useState<ConvertedItem[]>([]);
  const [busyStep, setBusyStep] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  // Track all created object URLs so we always revoke them cleanly on unmount
  const activeUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const urls = activeUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls.clear();
    };
  }, []);

  const encodeWithTargetKb = async (
    canvas: HTMLCanvasElement,
    mime: "image/webp" | "image/jpeg",
    maxKb: number
  ): Promise<{ blob: Blob; usedQuality: number }> => {
    const targetBytes = Math.max(25, maxKb) * 1024;
    let low = 0.25;
    let high = 0.96;
    let bestBlob = await canvasToBlob(canvas, mime, 0.8);
    let bestQ = 0.8;

    for (let step = 0; step < 6; step++) {
      const mid = (low + high) / 2;
      const candidate = await canvasToBlob(canvas, mime, mid);
      if (candidate.size <= targetBytes) {
        bestBlob = candidate;
        bestQ = mid;
        low = mid;
      } else {
        high = mid;
        if (step === 5 && bestBlob.size > targetBytes) {
          bestBlob = candidate;
          bestQ = mid;
        }
      }
    }
    return { blob: bestBlob, usedQuality: Math.round(bestQ * 100) };
  };

  const processFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);
    setStatusMsg(null);
    setBusyStep("Validating file types and signatures locally...");

    const validFiles: File[] = [];
    const rejected: string[] = [];

    for (const file of Array.from(fileList)) {
      if (!ALLOWED_INPUT.has(file.type)) {
        rejected.push(`${file.name}: unsupported type (choose PNG, JPEG, or WebP)`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        rejected.push(`${file.name}: exceeds the 20 MB browser limit`);
        continue;
      }
      const validSig = await hasValidImageSignature(file);
      if (!validSig) {
        rejected.push(`${file.name}: file header appears malformed or corrupted`);
        continue;
      }
      validFiles.push(file);
    }

    if (rejected.length > 0) {
      setErrorMsg(rejected.join(" · "));
    }

    if (validFiles.length === 0) {
      setBusyStep(null);
      return;
    }

    const created: ConvertedItem[] = [];

    try {
      // Multi-page PDF bundle mode when PDF is selected
      if (format === "application/pdf") {
        const pdfPages: Array<{ jpegBytes: Uint8Array; width: number; height: number }> = [];
        let totalOriginalBytes = 0;
        let firstPreview = "";

        for (let i = 0; i < validFiles.length; i++) {
          const file = validFiles[i];
          setBusyStep(`Encoding page ${i + 1} of ${validFiles.length} for PDF in browser...`);
          totalOriginalBytes += file.size;

          const srcUrl = URL.createObjectURL(file);
          let img: HTMLImageElement;
          try {
            img = await loadImage(srcUrl);
          } finally {
            URL.revokeObjectURL(srcUrl);
          }

          const targetW =
            maxWidth > 0 && img.naturalWidth > maxWidth ? maxWidth : img.naturalWidth;
          const targetH = Math.max(
            1,
            Math.round((img.naturalHeight / Math.max(1, img.naturalWidth)) * targetW)
          );

          const canvas = document.createElement("canvas");
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext("2d");
          if (!ctx) continue;
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, targetW, targetH);
          ctx.drawImage(img, 0, 0, targetW, targetH);

          if (!firstPreview) {
            firstPreview = canvas.toDataURL("image/jpeg", 0.65);
          }

          const q = compressionMode === "target-kb" ? 0.78 : quality / 100;
          const jpgBlob = await canvasToBlob(canvas, "image/jpeg", q);
          const buf = new Uint8Array(await jpgBlob.arrayBuffer());
          pdfPages.push({ jpegBytes: buf, width: targetW, height: targetH });
        }

        if (pdfPages.length > 0) {
          setBusyStep("Assembling multi-page PDF locally...");
          const pdfBlob = buildMultiPagePdfFromJpegs(pdfPages);
          const outUrl = URL.createObjectURL(pdfBlob);
          activeUrlsRef.current.add(outUrl);

          const cleanPrefix = renamePrefix.trim().replace(/[^a-zA-Z0-9_-]+/g, "-");
          const baseName = cleanPrefix || validFiles[0].name.replace(/\.[^.]+$/, "");
          created.push({
            id: `pdf-${Date.now()}`,
            originalName:
              validFiles.length === 1
                ? validFiles[0].name
                : `${validFiles.length} bundled pages`,
            originalBytes: totalOriginalBytes,
            outputName:
              validFiles.length === 1
                ? `${baseName}.pdf`
                : `${baseName}-${validFiles.length}pages.pdf`,
            outputBytes: pdfBlob.size,
            width: pdfPages[0].width,
            height: pdfPages[0].height,
            formatLabel: validFiles.length === 1 ? "PDF (1 page)" : `PDF (${validFiles.length} pages)`,
            qualityUsed: `${quality}% JPEG embed`,
            format: "application/pdf",
            url: outUrl,
            previewUrl: firstPreview,
          });
        }
      } else {
        // Per-image PNG / JPEG / WebP conversion & compression
        for (let i = 0; i < validFiles.length; i++) {
          const file = validFiles[i];
          setBusyStep(`Converting ${file.name} (${i + 1}/${validFiles.length}) in browser...`);

          const srcUrl = URL.createObjectURL(file);
          let img: HTMLImageElement;
          try {
            img = await loadImage(srcUrl);
          } finally {
            URL.revokeObjectURL(srcUrl);
          }

          const targetW =
            maxWidth > 0 && img.naturalWidth > maxWidth ? maxWidth : img.naturalWidth;
          const targetH = Math.max(
            1,
            Math.round((img.naturalHeight / Math.max(1, img.naturalWidth)) * targetW)
          );

          const canvas = document.createElement("canvas");
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext("2d");
          if (!ctx) continue;

          if (format === "image/jpeg") {
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(0, 0, targetW, targetH);
          }
          ctx.drawImage(img, 0, 0, targetW, targetH);

          const previewUrl = canvas.toDataURL("image/jpeg", 0.68);
          let blob: Blob;
          let usedQualityLabel: string;

          if (format === "image/png") {
            blob = await canvasToBlob(canvas, "image/png");
            usedQualityLabel = "Lossless PNG";
          } else if (compressionMode === "target-kb") {
            const res = await encodeWithTargetKb(canvas, format, targetKb);
            blob = res.blob;
            usedQualityLabel = `~${targetKb} KB target (${res.usedQuality}%)`;
          } else {
            blob = await canvasToBlob(canvas, format, quality / 100);
            usedQualityLabel = `${quality}% quality`;
          }

          const outUrl = URL.createObjectURL(blob);
          activeUrlsRef.current.add(outUrl);

          const ext = format === "image/webp" ? "webp" : format === "image/jpeg" ? "jpg" : "png";
          const cleanPrefix = renamePrefix.trim().replace(/[^a-zA-Z0-9_-]+/g, "-");
          const baseName = cleanPrefix
            ? `${cleanPrefix}-${String(i + 1).padStart(2, "0")}`
            : file.name.replace(/\.[^.]+$/, "");
          created.push({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            originalName: file.name,
            originalBytes: file.size,
            outputName: `${baseName}-${targetW}px.${ext}`,
            outputBytes: blob.size,
            width: targetW,
            height: targetH,
            formatLabel: ext.toUpperCase(),
            qualityUsed: usedQualityLabel,
            format,
            url: outUrl,
            previewUrl,
          });
        }
      }

      if (created.length > 0) {
        setItems((prev) => [...created, ...prev]);
        setStatusMsg(
          `Ready to download: ${created.length} ${
            created.length === 1 ? "output file" : "output files"
          } processed locally. Originals were not modified.`
        );
      }
    } catch {
      setErrorMsg("One of the selected images could not be decoded safely in your browser.");
    } finally {
      setBusyStep(null);
    }
  };

  const triggerDownload = (item: ConvertedItem) => {
    const a = document.createElement("a");
    a.href = item.url;
    a.download = item.outputName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleRemoveOne = (id: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) {
        URL.revokeObjectURL(target.url);
        activeUrlsRef.current.delete(target.url);
      }
      return prev.filter((i) => i.id !== id);
    });
  };

  const handleClear = () => {
    items.forEach((item) => {
      URL.revokeObjectURL(item.url);
      activeUrlsRef.current.delete(item.url);
    });
    setItems([]);
    setStatusMsg(null);
    setErrorMsg(null);
  };

  return (
    <section id="converter-lab" className="pi-converter-section">
      <div className="pi-section-head">
        <div className="pi-kicker pi-mono">
          <ShieldCheck size={16} className="pi-icon" />
          BROWSER-ONLY FILE CONVERTER &amp; COMPRESSOR
        </div>
        <h2>Compress images, switch formats, or bundle pages into one PDF.</h2>
        <p className="pi-muted" style={{ fontSize: 16 }}>
          Convert between <strong>PNG</strong>, <strong>JPEG</strong>, and{" "}
          <strong>WebP</strong>, or bundle multiple comic pages into a single{" "}
          <strong>PDF</strong>. Everything runs inside your browser—files are validated by
          signature, originals stay untouched, and temporary links are revoked on clear.
        </p>
      </div>

      <div className="pi-converter-grid pi-crop-frame">
        {/* Controls Column */}
        <div className="pi-converter-controls">
          <div className="pi-field">
            <label className="pi-label">Output Format</label>
            <div className="pi-format-pills" role="group" aria-label="Target file type">
              {[
                { value: "image/webp", label: "WebP" },
                { value: "image/jpeg", label: "JPEG" },
                { value: "image/png", label: "PNG (Lossless)" },
                { value: "application/pdf", label: "PDF Bundle" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`pi-dest-chip ${format === opt.value ? "is-selected" : ""}`}
                  onClick={() => setFormat(opt.value as OutputFormat)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pi-field">
            <label className="pi-label" htmlFor="conv-width">
              <span>Max Page Width</span>
              <span className="pi-mono">{maxWidth === 0 ? "Original" : `${maxWidth}px`}</span>
            </label>
            <select
              id="conv-width"
              className="pi-select"
              value={maxWidth}
              onChange={(e) => setMaxWidth(Number(e.target.value))}
            >
              <option value={0}>Keep Original Dimensions</option>
              <option value={800}>800px — WEBTOON Canvas Width</option>
              <option value={940}>940px — Tapas Width</option>
              <option value={1080}>1080px — Social / Carousel Width</option>
              <option value={1600}>1600px — High-Res Archive</option>
            </select>
          </div>

          <div className="pi-field">
            <label className="pi-label" htmlFor="conv-rename">
              <span>Batch Rename Prefix (Optional)</span>
              <span className="pi-mono pi-muted">e.g. ep14-page</span>
            </label>
            <input
              id="conv-rename"
              className="pi-input pi-mono"
              placeholder="Leave blank to keep original filenames"
              value={renamePrefix}
              onChange={(e) => setRenamePrefix(e.target.value)}
            />
          </div>

          {format !== "image/png" && (
            <div className="pi-field">
              <div className="pi-label">
                <span>Compression Control</span>
                <div className="pi-segmented" role="group" aria-label="Compression mode">
                  <button
                    type="button"
                    className={compressionMode === "quality" ? "is-active" : ""}
                    onClick={() => setCompressionMode("quality")}
                  >
                    Quality %
                  </button>
                  {format !== "application/pdf" && (
                    <button
                      type="button"
                      className={compressionMode === "target-kb" ? "is-active" : ""}
                      onClick={() => setCompressionMode("target-kb")}
                    >
                      Target KB
                    </button>
                  )}
                </div>
              </div>

              {compressionMode === "quality" || format === "application/pdf" ? (
                <>
                  <div className="pi-mono pi-muted" style={{ fontSize: 12, marginBottom: 4 }}>
                    Quality: {quality}%
                  </div>
                  <input
                    id="conv-quality"
                    type="range"
                    min={35}
                    max={100}
                    step={1}
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    style={{ width: "100%", accentColor: "#E11D48" }}
                  />
                </>
              ) : (
                <>
                  <div className="pi-mono pi-muted" style={{ fontSize: 12, marginBottom: 4 }}>
                    Target max size: {targetKb} KB per image
                  </div>
                  <input
                    id="conv-target-kb"
                    type="range"
                    min={80}
                    max={2000}
                    step={20}
                    value={targetKb}
                    onChange={(e) => setTargetKb(Number(e.target.value))}
                    style={{ width: "100%", accentColor: "#E11D48" }}
                  />
                </>
              )}
            </div>
          )}

          <div
            className={`pi-dropzone ${dragging ? "is-dragging" : ""}`}
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              void processFiles(e.dataTransfer.files);
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                inputRef.current?.click();
              }
            }}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              hidden
              onChange={(e) => {
                void processFiles(e.target.files);
                e.target.value = "";
              }}
            />
            <div className="pi-dropzone-title">
              <UploadSimple size={18} className="pi-icon" />
              {busyStep || "Choose or drop PNG, JPEG, or WebP files"}
            </div>
            <div className="pi-dropzone-sub pi-mono">
              Max 20 MB per file · Magic-byte verified · Processed in your browser
            </div>
          </div>

          {errorMsg && (
            <div className="pi-notice is-vermilion" role="alert">
              <strong style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <WarningCircle size={15} className="pi-icon" /> Could not process some files:
              </strong>{" "}
              {errorMsg}
            </div>
          )}

          {statusMsg && !errorMsg && (
            <div className="pi-notice" role="status">
              {statusMsg}
            </div>
          )}
        </div>

        {/* Output Queue Column */}
        <div className="pi-converter-output">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              marginBottom: 14,
              flexWrap: "wrap",
            }}
          >
            <strong className="pi-mono" style={{ fontSize: 13 }}>
              <ArrowsClockwise size={14} className="pi-icon" /> READY TO DOWNLOAD ({items.length})
            </strong>
            {items.length > 0 && (
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="pi-btn pi-btn-primary pi-btn-sm"
                  onClick={() =>
                    items.forEach((it, idx) => setTimeout(() => triggerDownload(it), idx * 200))
                  }
                >
                  <DownloadSimple size={15} className="pi-icon" />
                  Download All
                </button>
                <button
                  type="button"
                  className="pi-btn pi-btn-ghost pi-btn-sm"
                  onClick={handleClear}
                >
                  <Trash size={15} className="pi-icon" />
                  Clear &amp; Revoke Links
                </button>
              </div>
            )}
          </div>

          {items.length === 0 ? (
            <div className="pi-empty-converter">
              <FileImage size={34} className="pi-icon" />
              <strong>Compare before you download</strong>
              <p className="pi-muted" style={{ margin: 0 }}>
                Select a format and quality/target size on the left, then drop images. You&apos;ll
                see exact output dimensions and file size savings before saving.
              </p>
            </div>
          ) : (
            <div className="pi-converted-list">
              {items.map((item) => {
                const delta = Math.round(
                  ((item.originalBytes - item.outputBytes) / Math.max(1, item.originalBytes)) * 100
                );
                return (
                  <div key={item.id} className="pi-converted-row">
                    <div className="pi-thumb-box" style={{ width: 54, height: 64 }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.previewUrl} alt={item.outputName} />
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="pi-panel-name" style={{ margin: 0 }}>
                        {item.outputName}
                      </div>
                      <div className="pi-mono pi-muted" style={{ fontSize: 11.5, marginTop: 2 }}>
                        {item.formatLabel} · {item.width}×{item.height}px · {item.qualityUsed}
                      </div>
                      <div className="pi-mono" style={{ fontSize: 12, marginTop: 2 }}>
                        {formatBytes(item.originalBytes)} →{" "}
                        <strong>{formatBytes(item.outputBytes)}</strong>{" "}
                        {delta > 0 ? (
                          <span style={{ color: "var(--vermilion)", fontWeight: 700 }}>
                            (-{delta}%)
                          </span>
                        ) : (
                          <span className="pi-muted">(converted)</span>
                        )}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <button
                        type="button"
                        className="pi-btn pi-btn-secondary pi-btn-sm"
                        onClick={() => triggerDownload(item)}
                      >
                        {item.format === "application/pdf" ? (
                          <FilePdf size={15} className="pi-icon" />
                        ) : (
                          <Check size={15} className="pi-icon" />
                        )}
                        Download
                      </button>
                      <button
                        type="button"
                        className="pi-icon-btn"
                        title="Remove and revoke temporary link"
                        onClick={() => handleRemoveOne(item.id)}
                      >
                        <Trash size={14} className="pi-icon" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
