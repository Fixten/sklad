import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { ErrorMessages } from "@/constants/Errors.js";

import { PHOTO_MAX_BYTES } from "../materialVariant.zod.js";

import {
  assertPhotoSize,
  assertPhotoType,
  getPhotosPath,
  PhotoFileWriter,
} from "./photoFile.js";

const relativeDir = "../data/photos-test";

describe("photoFile", () => {
  const original = process.env.PHOTOS;
  process.env.PHOTOS ??= relativeDir;
  const dir = resolve(import.meta.dirname, "../../../..", relativeDir);
  const writer = new PhotoFileWriter();

  beforeEach(() => {
    process.env.PHOTOS = relativeDir;
    rmSync(dir, { recursive: true, force: true });
  });

  afterAll(() => {
    rmSync(dir, { recursive: true, force: true });
    if (original === undefined) delete process.env.PHOTOS;
    else process.env.PHOTOS = original;
  });

  test("resolves PHOTOS from the module location, not the working directory", () => {
    const expected = resolve(import.meta.dirname, "../../../..", relativeDir);
    expect(getPhotosPath()).toBe(expected);
    const cwd = jest.spyOn(process, "cwd").mockReturnValue("/tmp/unrelated");
    expect(getPhotosPath()).toBe(expected);
    cwd.mockRestore();
  });

  test("requires PHOTOS to be configured", () => {
    delete process.env.PHOTOS;
    expect(() => getPhotosPath()).toThrow(ErrorMessages.NO_PHOTOS_PATH_IN_ENV);
  });

  test("writes, reads and deletes bytes under a generated name", () => {
    mkdirSync(dir, { recursive: true });
    const bytes = Buffer.from("image bytes");
    const file = writer.write("image/png", bytes);

    expect(file).toMatch(/^[0-9a-f-]+\.png$/u);
    expect(writer.read(file)).toEqual(bytes);
    writer.delete(file);
    expect(() => writer.read(file)).toThrow();
  });

  test("generates the extension from the declared image type", () => {
    expect(writer.write("image/jpeg", Buffer.from("a"))).toMatch(/\.jpg$/u);
    expect(writer.write("image/webp", Buffer.from("b"))).toMatch(/\.webp$/u);
  });

  test("rejects client-supplied paths and traversal names", () => {
    expect(() => writer.read("../../secret.png")).toThrow(
      ErrorMessages.ITEM_NOT_FOUND,
    );
    expect(() => {
      writer.delete("/etc/passwd");
    }).toThrow(ErrorMessages.ITEM_NOT_FOUND);
  });

  test("rejects unsupported types and oversized bodies", () => {
    expect(() => {
      assertPhotoType("application/pdf");
    }).toThrow(ErrorMessages.PHOTO_TYPE_NOT_SUPPORTED);
    expect(() => {
      assertPhotoType(undefined);
    }).toThrow(ErrorMessages.PHOTO_TYPE_NOT_SUPPORTED);
    expect(() => {
      assertPhotoSize(PHOTO_MAX_BYTES + 1);
    }).toThrow(ErrorMessages.PHOTO_TOO_LARGE);
    expect(() => {
      assertPhotoSize(PHOTO_MAX_BYTES);
    }).not.toThrow();
  });

  test("rejects unsupported types before creating a file", () => {
    expect(() => writer.write("image/gif", Buffer.from("x"))).toThrow(
      ErrorMessages.PHOTO_TYPE_NOT_SUPPORTED,
    );
  });

  test("uses the configured directory for a file written directly there", () => {
    mkdirSync(dir, { recursive: true });
    const bytes = Buffer.from("direct");
    const file = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa.png";
    writeFileSync(join(dir, file), bytes);
    expect(writer.read(file)).toEqual(bytes);
  });
});
