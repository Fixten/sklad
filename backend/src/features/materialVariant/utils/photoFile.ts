import { randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { ErrorMessages } from "@/constants/Errors.js";
import { createSingleton } from "@/utils/createSingleton.js";

import { PHOTO_MAX_BYTES, PHOTO_MEDIA_TYPES } from "../materialVariant.zod.js";

const EXTENSIONS: Record<(typeof PHOTO_MEDIA_TYPES)[number], string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const SAFE_FILE_NAME = /^[0-9a-f-]+\.(?:jpg|png|webp)$/u;

const moduleRoot = resolve(import.meta.dirname, "../../../..");

export function getPhotosPath() {
  const { PHOTOS } = process.env;
  if (!PHOTOS) throw new Error(ErrorMessages.NO_PHOTOS_PATH_IN_ENV);
  return resolve(moduleRoot, PHOTOS);
}

function isPhotoMediaType(
  contentType: string | undefined,
): contentType is (typeof PHOTO_MEDIA_TYPES)[number] {
  return (
    contentType !== undefined &&
    PHOTO_MEDIA_TYPES.some((type) => type === contentType)
  );
}

export function photoContentTypeOf(header: string | undefined) {
  const contentType = header?.split(";")[0]?.trim().toLowerCase();
  return isPhotoMediaType(contentType) ? contentType : undefined;
}

export function assertPhotoType(contentType: string | undefined) {
  if (!isPhotoMediaType(contentType))
    throw new Error(ErrorMessages.PHOTO_TYPE_NOT_SUPPORTED);
}

export function assertPhotoSize(size: number) {
  if (size > PHOTO_MAX_BYTES) throw new Error(ErrorMessages.PHOTO_TOO_LARGE);
}

function photoPath(file: string) {
  if (!SAFE_FILE_NAME.test(file)) throw new Error(ErrorMessages.ITEM_NOT_FOUND);
  return join(getPhotosPath(), file);
}

export class PhotoFileWriter {
  static getSingleton = createSingleton(() => new PhotoFileWriter());

  write(contentType: string, bytes: Buffer) {
    if (!isPhotoMediaType(contentType))
      throw new Error(ErrorMessages.PHOTO_TYPE_NOT_SUPPORTED);
    assertPhotoSize(bytes.length);
    const file = `${randomUUID()}.${EXTENSIONS[contentType]}`;
    const dir = getPhotosPath();
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, file), bytes);
    return file;
  }

  read(file: string) {
    return readFileSync(photoPath(file));
  }

  delete(file: string) {
    rmSync(photoPath(file), { force: true });
  }
}
