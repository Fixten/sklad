import { expect, it } from "vitest";

import { produceItem, recordExistingItem } from "./detailFixtures";
import { detailToFormValues } from "./detailForm";

it("maps a produced item to edit form values", () => {
  expect(detailToFormValues(produceItem)).toMatchObject({
    mode: "produce",
    batch: false,
    templateId: "10",
    actualProductionWorkHours: "2",
    additionalCost: "100",
    notes: "Заметка",
    modifications: "Замена ножек",
    materials: [
      {
        materialVariantId: "100",
        actualQuantity: "2",
        supplyIds: ["200", "201"],
      },
    ],
  });
});

it("maps a recorded existing item without supply selections", () => {
  expect(detailToFormValues(recordExistingItem)).toMatchObject({
    mode: "record-existing",
    materials: [{ actualQuantity: "1.5", supplyIds: [] }],
  });
});
