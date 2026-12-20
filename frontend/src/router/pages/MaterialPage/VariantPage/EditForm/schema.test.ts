import { expect, test } from "vitest";

import { variantEditSchema } from "./schema";

const base = { name: "Доска", unit: "meters", materialId: "10" } as const;

const parseErrorOf = (photo: unknown) => {
  const result = variantEditSchema.safeParse({ ...base, photo });
  if (result.success) throw new Error("Expected a parse error");
  return result.error;
};

const hasPhotoIssue =
  (message: string) => (error: ReturnType<typeof parseErrorOf>) =>
    error.issues.some(
      (issue) => issue.path[0] === "photo" && issue.message === message,
    );

test("keeps a file photo", () => {
  const file = new File(["image"], "photo.png", { type: "image/png" });
  const draft = variantEditSchema.parse({ ...base, photo: file });

  expect(draft.photo).toBe(file);
});

test("trims a link photo", () => {
  const draft = variantEditSchema.parse({
    ...base,
    photo: "  https://images.example.com/cat.png  ",
  });

  expect(draft.photo).toBe("https://images.example.com/cat.png");
});

test("treats an empty link as no photo", () => {
  const draft = variantEditSchema.parse({ ...base, photo: "   " });

  expect(draft.photo).toBeUndefined();
});

test("keeps null as an explicit removal", () => {
  const draft = variantEditSchema.parse({ ...base, photo: null });

  expect(draft.photo).toBeNull();
});

test("treats a missing photo as empty", () => {
  const draft = variantEditSchema.parse(base);

  expect(draft.photo).toBeUndefined();
});

test("rejects a malformed link", () => {
  const error = parseErrorOf("не ссылка");

  expect(
    hasPhotoIssue("Введите корректную ссылку на изображение.")(error),
  ).toBe(true);
});

test("rejects a non-http link", () => {
  const error = parseErrorOf("ftp://images.example.com/cat.png");

  expect(
    hasPhotoIssue("Введите корректную ссылку на изображение.")(error),
  ).toBe(true);
});
