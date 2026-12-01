import { NextResponse } from "next/server";
import { checkRateLimit, getClientKey, isHoneypotTriggered } from "@/lib/rate-limit";

const MAX_BYTES = 12 * 1024 * 1024; // 12 MB
const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

export async function POST(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "upload"), 12, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: "Too many upload requests. Try again shortly.",
        code: "RATE_LIMITED",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > MAX_BYTES + 1024 * 64) {
    return NextResponse.json(
      { error: "File exceeds the 12 MB size limit.", code: "PAYLOAD_TOO_LARGE" },
      { status: 413 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart form data.", code: "BAD_REQUEST" },
      { status: 400 }
    );
  }

  if (
    isHoneypotTriggered(formData.get("website")) ||
    isHoneypotTriggered(formData.get("honeypot"))
  ) {
    return NextResponse.json(
      { error: "Request rejected.", code: "BOT_DETECTED" },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "No image file provided.", code: "MISSING_FILE" },
      { status: 400 }
    );
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      {
        error: "Unsupported file format. Only PNG, JPEG, and WebP are accepted.",
        code: "UNSUPPORTED_TYPE",
      },
      { status: 415 }
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "File exceeds the 12 MB size limit.", code: "PAYLOAD_TOO_LARGE" },
      { status: 413 }
    );
  }

  // Verify binary magic-byte header signature to reject spoofed MIME types
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const isPng = header.length >= 4 && header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4e && header[3] === 0x47;
  const isJpeg = header.length >= 3 && header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
  const isWebp =
    header.length >= 12 &&
    header[0] === 0x52 &&
    header[1] === 0x49 &&
    header[2] === 0x46 &&
    header[3] === 0x46 &&
    header[8] === 0x57 &&
    header[9] === 0x45 &&
    header[10] === 0x42 &&
    header[11] === 0x50;

  if (!isPng && !isJpeg && !isWebp) {
    return NextResponse.json(
      { error: "File signature is invalid or corrupted.", code: "INVALID_SIGNATURE" },
      { status: 415 }
    );
  }

  return NextResponse.json(
    {
      error:
        "Cloud upload storage is not configured in this build. Import panels directly in the studio — your artwork stays 100% local in your browser.",
      code: "NOT_CONFIGURED",
    },
    { status: 501 }
  );
}
