import {
  PHOTO_TOO_LARGE_MESSAGE,
  PHOTO_TYPE_MESSAGE,
} from "@/api/api-error-message";
import { REQUEST_TIMEOUT_MS } from "@/api/helpers";

export const PHOTO_LINK_MESSAGE = "Не удалось загрузить изображение по ссылке.";

const PHOTO_MEDIA_TYPES = ["image/jpeg", "image/png", "image/webp"];
const PHOTO_MAX_BYTES = 5 * 1024 * 1024;

const contentTypeOf = (response: Response) =>
  response.headers.get("Content-Type")?.split(";")[0]?.trim().toLowerCase();

export async function resolvePhotoSource(source: File | string): Promise<Blob> {
  if (source instanceof File) return source;

  let response: Response;
  try {
    response = await fetch(source, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw new Error(PHOTO_LINK_MESSAGE);
  }

  const contentType = contentTypeOf(response);
  if (!contentType || !PHOTO_MEDIA_TYPES.includes(contentType)) {
    throw new Error(PHOTO_TYPE_MESSAGE);
  }

  const blob = await response.blob();
  if (blob.size > PHOTO_MAX_BYTES) throw new Error(PHOTO_TOO_LARGE_MESSAGE);

  return blob.slice(0, blob.size, contentType);
}

export async function resolvePhotoValue(
  value: File | string | null | undefined,
): Promise<Blob | undefined> {
  if (value === null || value === undefined) return undefined;
  return resolvePhotoSource(value);
}
