/**
 * Util: validateUpload — valida uploads no servidor por tipo File, tamanho máximo e magic bytes.
 *
 * Rejeita FormData strings e cabeçalhos falsificados (ex.: AVIF/HEIC disfarçados de MP4).
 *
 * Usado em: api/admin/products/[id]/images, products/[id]/video, home-stories/upload, site-highlight/upload.
 */
import { NextResponse } from "next/server";

interface UploadConfig {
  allowedTypes: string[];
  maxBytes: number;
  label?: string;
}

type ValidatedUploadResult =
  | { ok: true; bytes: Uint8Array; mime: string; ext: string }
  | { ok: false; response: NextResponse };

const MP4_BRANDS = new Set(["mp41", "mp42", "isom", "iso2", "iso5", "iso6", "M4V ", "avc1", "dash"]);

function detectMagicFileType(bytes: Uint8Array): { mime: string; ext: string } | null {
  if (bytes.length < 12) return null;

  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mime: "image/png", ext: "png" };
  }
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mime: "image/webp", ext: "webp" };
  }
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38 &&
    (bytes[4] === 0x37 || bytes[4] === 0x39) &&
    bytes[5] === 0x61
  ) {
    return { mime: "image/gif", ext: "gif" };
  }
  if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) {
    return { mime: "video/webm", ext: "webm" };
  }
  if (bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
    const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    if (brand === "qt  ") {
      return { mime: "video/quicktime", ext: "mov" };
    }
    if (MP4_BRANDS.has(brand)) {
      return { mime: "video/mp4", ext: "mp4" };
    }
    return null;
  }
  return null;
}

export async function validateUploadContent(
  file: FormDataEntryValue | null | undefined,
  config: UploadConfig,
): Promise<ValidatedUploadResult> {
  if (file === null || file === undefined) {
    return { ok: false, response: NextResponse.json({ error: "No file provided" }, { status: 400 }) };
  }
  if (!(file instanceof File)) {
    return { ok: false, response: NextResponse.json({ error: "Arquivo inválido." }, { status: 400 }) };
  }

  const maxMB = Math.round(config.maxBytes / (1024 * 1024));
  if (file.size <= 0 || file.size > config.maxBytes) {
    return {
      ok: false,
      response: NextResponse.json({ error: `Arquivo inválido ou acima de ${maxMB} MB.` }, { status: 400 }),
    };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const detected = detectMagicFileType(bytes);

  if (!detected || !config.allowedTypes.includes(detected.mime)) {
    const types = config.allowedTypes.join(", ");
    return {
      ok: false,
      response: NextResponse.json({ error: `Tipo inválido. Use: ${types}.` }, { status: 400 }),
    };
  }

  return { ok: true, bytes, mime: detected.mime, ext: detected.ext };
}
