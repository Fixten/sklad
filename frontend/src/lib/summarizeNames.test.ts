import { expect, test } from "vitest";

import summarizeNames from "./summarizeNames";

test("summarizes up to three names", () => {
  expect(summarizeNames(["A", "B"])).toBe("A, B");
  expect(summarizeNames(["A", "B", "C"])).toBe("A, B, C");
  expect(summarizeNames(["A", "B", "C", "D"])).toBe("A, B, C и ещё 1");
});
