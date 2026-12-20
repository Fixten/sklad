import { afterEach, expect, test, vi } from "vitest";

import {
  PHOTO_TOO_LARGE_MESSAGE,
  PHOTO_TYPE_MESSAGE,
} from "@/api/api-error-message";

import {
  PHOTO_LINK_MESSAGE,
  resolvePhotoSource,
  resolvePhotoValue,
} from "./photoSource";

afterEach(() => {
  vi.unstubAllGlobals();
});

const imageResponse = (body: BodyInit, type = "image/png") =>
  new Response(body, { headers: { "Content-Type": type } });

test("passes a file through", async () => {
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  const file = new File(["image"], "photo.png", { type: "image/png" });

  await expect(resolvePhotoSource(file)).resolves.toBe(file);
  expect(fetchMock).not.toHaveBeenCalled();
});

test("downloads a linked image with a content-type parameter", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(() => imageResponse("image-bytes", "image/png; charset=binary")),
  );

  const blob = await resolvePhotoSource("https://images.example.com/cat.png");

  expect(blob.type).toBe("image/png");
  expect(blob.size).toBe("image-bytes".length);
});

test("rejects an unsupported image type", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(() => imageResponse("image-bytes", "image/gif")),
  );

  await expect(
    resolvePhotoSource("https://images.example.com/cat.gif"),
  ).rejects.toThrow(PHOTO_TYPE_MESSAGE);
});

test("rejects a non-image content type", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(() => imageResponse("<p>not an image</p>", "text/html")),
  );

  await expect(
    resolvePhotoSource("https://images.example.com/page"),
  ).rejects.toThrow(PHOTO_TYPE_MESSAGE);
});

test("rejects an image larger than 5 MB", async () => {
  const tooLarge = new Blob([new ArrayBuffer(5 * 1024 * 1024 + 1)]);
  vi.stubGlobal(
    "fetch",
    vi.fn(() => imageResponse(tooLarge)),
  );

  await expect(
    resolvePhotoSource("https://images.example.com/big.png"),
  ).rejects.toThrow(PHOTO_TOO_LARGE_MESSAGE);
});

test("rejects a failed download", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(() => {
      throw new TypeError("network error");
    }),
  );

  await expect(
    resolvePhotoSource("https://images.example.com/cat.png"),
  ).rejects.toThrow(PHOTO_LINK_MESSAGE);
});

test("resolves undefined when no photo is set", async () => {
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);

  await expect(resolvePhotoValue(null)).resolves.toBeUndefined();
  await expect(resolvePhotoValue(undefined)).resolves.toBeUndefined();
  expect(fetchMock).not.toHaveBeenCalled();
});
