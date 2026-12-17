import { expect, test } from "vitest";

import { productDeleteCaption } from "./productDeleteCaption";

test("explains that a product with units is archived", () => {
  expect(productDeleteCaption(2)).toBe(
    "У изделия есть экземпляры, поэтому оно будет перемещено в архив, а не удалено.",
  );
});

test("explains that a product without units is permanently deleted", () => {
  expect(productDeleteCaption(0)).toBe(
    "У изделия нет экземпляров, поэтому оно будет удалено навсегда.",
  );
});
