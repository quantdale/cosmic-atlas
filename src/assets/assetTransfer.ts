/**
 * Progress-observable streaming response reader for Cosmic Atlas 2.5D asset loading.
 * Adapted from `src/phenomena/shared/assetTransfer.ts` (zero Three.js/physics coupling).
 */

export type BodyProgressCallback = (receivedBytes: number, totalBytes: number | null) => void;

export function contentLengthOf(response: Response): number | null {
  const raw = response.headers.get('content-length');
  if (raw === null) return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export async function readBodyWithProgress(
  response: Response,
  onProgress: BodyProgressCallback | null,
  fallbackTotalBytes: number | null = null
): Promise<ArrayBuffer> {
  if (onProgress === null || response.body === null) {
    return response.arrayBuffer();
  }

  const declared = contentLengthOf(response) ?? fallbackTotalBytes;
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value !== undefined && value.byteLength > 0) {
      chunks.push(value);
      received += value.byteLength;
      onProgress(received, declared);
    }
  }

  if (chunks.length === 1) {
    const only = chunks[0];
    if (!only) return new ArrayBuffer(0);
    return only.byteOffset === 0 && only.byteLength === only.buffer.byteLength
      ? (only.buffer as ArrayBuffer)
      : (only.slice().buffer as ArrayBuffer);
  }
  const merged = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return merged.buffer;
}
