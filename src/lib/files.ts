const MAX_BYTES = 5 * 1024 * 1024;
const EICAR = "EICAR-STANDARD-ANTIVIRUS-TEST-FILE";

export type InspectedFile =
  | { ok: true; contentType: "application/pdf" | "image/jpeg" | "image/png" }
  | { ok: false; error: string };

export function inspectUpload(bytes: Uint8Array): InspectedFile {
  if (bytes.byteLength === 0) return { ok: false, error: "The file is empty." };
  if (bytes.byteLength > MAX_BYTES) return { ok: false, error: "Files must be 5 MB or smaller." };
  const sample = Buffer.from(bytes.subarray(0, Math.min(bytes.byteLength, 4096))).toString("utf8");
  if (sample.includes(EICAR)) return { ok: false, error: "The file was rejected by the scanner." };
  if (bytes.length >= 4 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) {
    return { ok: true, contentType: "application/pdf" };
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { ok: true, contentType: "image/jpeg" };
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { ok: true, contentType: "image/png" };
  }
  return { ok: false, error: "Upload a PDF, JPEG or PNG." };
}
