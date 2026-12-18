import { describe, expect, it } from "vitest";
import zod from "zod";

import {
  createSupplyBatchFormSchema,
  createSupplyFormSchema,
  supplyBatchFormDefaults,
  supplyFormDefaults,
  supplyRowDefaults,
  withDimensionFields,
} from "./supplyForm";
import type {
  SupplyBatchFormValues,
  SupplyBatchRowValues,
  SupplyFormValues,
} from "./supplyForm";

const base: SupplyFormValues = {
  ...supplyFormDefaults,
  typeId: "1",
  materialId: "10",
  variantId: "100",
  unit: "meters",
  quantity: "8",
  price: "24000",
  supplierId: "5",
};

const parse = (patch: Partial<SupplyFormValues> = {}) =>
  createSupplyFormSchema().safeParse({
    ...base,
    ...patch,
  });

const errorsOf = (
  result: ReturnType<typeof parse>,
): Record<string, string[]> =>
  result.success ? {} : zod.flattenError(result.error).fieldErrors;

describe("createSupplyFormSchema", () => {
  it("maps valid form values into a draft", () => {
    const result = parse();

    expect(result.data?.variantId).toBe(100);
    expect(result.data?.quantity).toBe(8);
    expect(result.data?.purchasePrice).toBe(24000);
    expect(result.data?.supplierId).toBe(5);
    expect(result.data?.description).toBeUndefined();
    expect(result.data?.url).toBeUndefined();
  });

  it("requires a variant", () => {
    const result = parse({ variantId: "" });

    expect(errorsOf(result).variantId).toEqual(["Выберите"]);
  });

  it("accepts an empty supplier", () => {
    const result = parse({ supplierId: "" });

    expect(result.data?.supplierId).toBeUndefined();
  });

  it("trims optional details", () => {
    const result = parse({
      description: "  Партия  ",
      url: "  https://example.com  ",
    });

    expect(result.data?.description).toBe("Партия");
    expect(result.data?.url).toBe("https://example.com");
  });

  it("reports every missing detail value at once", () => {
    const result = parse({ quantity: "", price: "" });

    expect(errorsOf(result)).toEqual({
      quantity: ["Укажите количество"],
      price: ["Укажите цену закупки"],
    });
  });

  it("rejects a zero or negative quantity", () => {
    expect(errorsOf(parse({ quantity: "0" })).quantity).toEqual([
      "Укажите количество",
    ]);
    expect(errorsOf(parse({ quantity: "-3" })).quantity).toEqual([
      "Укажите количество",
    ]);
  });

  it("requires whole pieces", () => {
    expect(
      errorsOf(parse({ unit: "pieces", quantity: "2.5" })).quantity,
    ).toEqual(["Количество в штуках должно быть целым"]);
    expect(parse({ unit: "pieces", quantity: "2" }).data?.quantity).toBe(2);
  });

  it("limits meters to three decimal places", () => {
    expect(parse({ quantity: "2.123" }).data?.quantity).toBe(2.123);
    expect(errorsOf(parse({ quantity: "2.1234" })).quantity).toEqual([
      "Не больше трёх знаков после запятой",
    ]);
  });

  it("accepts a square-meter quantity with three decimals", () => {
    expect(
      parse({ unit: "square_meters", quantity: "2.123" }).data?.quantity,
    ).toBe(2.123);
  });

  it("rejects a square-meter quantity with four decimals", () => {
    expect(
      errorsOf(parse({ unit: "square_meters", quantity: "2.1234" })).quantity,
    ).toEqual(["Не больше трёх знаков после запятой"]);
  });

  it("submits the calculated area when dimensions are entered", () => {
    const result = parse({
      unit: "square_meters",
      quantity: "",
      length: "1.111",
      width: "1.111",
    });

    expect(result.data?.quantity).toBe(1.234);
  });

  it("keeps the saved square-meter quantity when dimensions are empty", () => {
    const result = parse({ unit: "square_meters", quantity: "2.5" });

    expect(result.data?.quantity).toBe(2.5);
  });

  it("blocks a partially filled dimension pair", () => {
    const result = parse({
      unit: "square_meters",
      quantity: "2.5",
      length: "2",
      width: "",
    });

    expect(errorsOf(result).width).toEqual([
      "Укажите длину и ширину до трёх знаков",
    ]);
  });

  it("ignores leftover dimensions when the unit is not square meters", () => {
    const result = parse({
      unit: "meters",
      quantity: "8",
      length: "2",
      width: "2.5",
    });

    expect(result.data?.quantity).toBe(8);
  });

  it("rejects an area that rounds to zero", () => {
    const result = parse({
      unit: "square_meters",
      quantity: "",
      length: "0.001",
      width: "0.001",
    });

    expect(errorsOf(result).length).toEqual([
      "Площадь должна быть больше нуля",
    ]);
  });

  it("rejects an over-precise dimension", () => {
    const result = parse({
      unit: "square_meters",
      quantity: "2.5",
      length: "1.0001",
      width: "2",
    });

    expect(errorsOf(result).length).toEqual([
      "Укажите длину и ширину до трёх знаков",
    ]);
  });

  it("accepts a free lot and comma decimals", () => {
    expect(parse({ price: "0" }).data?.purchasePrice).toBe(0);
    expect(parse({ quantity: "2,5" }).data?.quantity).toBe(2.5);
  });

  it("rejects empty, non-numeric and negative prices", () => {
    expect(errorsOf(parse({ price: "" })).price).toEqual([
      "Укажите цену закупки",
    ]);
    expect(errorsOf(parse({ price: "abc" })).price).toEqual(["Введите число"]);
    expect(errorsOf(parse({ price: "-1" })).price).toEqual([
      "Укажите цену закупки",
    ]);
  });

  it("accepts a price with thousands separators", () => {
    expect(parse({ price: "1 000,50" }).data?.purchasePrice).toBe(1000.5);
    expect(parse({ price: "1.500,50" }).data?.purchasePrice).toBe(1500.5);
  });

  it("requires the per-unit value only in per-unit mode", () => {
    expect(errorsOf(parse({ priceMode: "per_unit", price: "" }))).toEqual({
      pricePerUnit: ["Укажите цену закупки"],
    });
    expect(
      errorsOf(
        parse({ priceMode: "per_unit", price: "", pricePerUnit: "625" }),
      ),
    ).toEqual({});
  });

  it("submits the derived total when per-unit mode is active", () => {
    const result = parse({
      priceMode: "per_unit",
      price: "",
      pricePerUnit: "625.999",
      quantity: "2",
    });

    expect(result.data?.purchasePrice).toBe(1251.99);
  });
});

const batchBase: SupplyBatchFormValues = {
  ...supplyBatchFormDefaults,
  supplierId: "5",
  description: "  Партия  ",
  rows: [
    {
      ...supplyRowDefaults,
      typeId: "1",
      materialId: "10",
      variantId: "100",
      unit: "meters",
      quantity: "8",
      price: "24000",
      url: "  https://example.com  ",
    },
  ],
};

const parseBatch = (patch: Partial<SupplyBatchFormValues> = {}) =>
  createSupplyBatchFormSchema().safeParse({
    ...batchBase,
    ...patch,
  });

describe("createSupplyBatchFormSchema", () => {
  it("maps a valid batch into a draft", () => {
    const result = parseBatch();

    expect(result.success).toBe(true);
    expect(result.data?.supplierId).toBe(5);
    expect(result.data?.description).toBe("Партия");
    expect(result.data?.rows).toEqual([
      {
        variantId: 100,
        quantity: 8,
        purchasePrice: 24000,
        url: "https://example.com",
      },
    ]);
  });

  const messagesAt = (
    result: ReturnType<typeof parseBatch>,
    path: (string | number)[],
  ) =>
    result.success
      ? []
      : result.error.issues
          .filter((issue) => issue.path.join(".") === path.join("."))
          .map((issue) => issue.message);

  it("reports missing values per row", () => {
    const result = parseBatch({
      rows: [
        {
          ...supplyRowDefaults,
          typeId: "1",
          materialId: "10",
          variantId: "",
          unit: "",
          quantity: "",
          price: "",
          url: "",
        },
      ],
    });

    expect(result.success).toBe(false);
    expect(messagesAt(result, ["rows", 0, "variantId"])).toEqual(["Выберите"]);
    expect(messagesAt(result, ["rows", 0, "quantity"])).toEqual([
      "Укажите количество",
    ]);
    expect(messagesAt(result, ["rows", 0, "price"])).toEqual([
      "Укажите цену закупки",
    ]);
  });

  it("validates row-level unit rules", () => {
    const pieces = parseBatch({
      rows: [
        {
          ...(batchBase.rows[0] ?? supplyRowDefaults),
          unit: "pieces",
          quantity: "2.5",
        },
      ],
    });
    expect(messagesAt(pieces, ["rows", 0, "quantity"])).toEqual([
      "Количество в штуках должно быть целым",
    ]);

    const meters = parseBatch({
      rows: [
        {
          ...(batchBase.rows[0] ?? supplyRowDefaults),
          unit: "meters",
          quantity: "2.1234",
        },
      ],
    });
    expect(messagesAt(meters, ["rows", 0, "quantity"])).toEqual([
      "Не больше трёх знаков после запятой",
    ]);
  });

  it("validates the square-meter row rule inside a batch", () => {
    const result = parseBatch({
      rows: [
        {
          ...(batchBase.rows[0] ?? supplyRowDefaults),
          unit: "square_meters",
          quantity: "2.1234",
        },
      ],
    });
    expect(messagesAt(result, ["rows", 0, "quantity"])).toEqual([
      "Не больше трёх знаков после запятой",
    ]);
  });

  it("submits the calculated area for a square-meter row", () => {
    const result = parseBatch({
      rows: [
        {
          ...(batchBase.rows[0] ?? supplyRowDefaults),
          unit: "square_meters",
          quantity: "",
          length: "2",
          width: "2.5",
        },
      ],
    });

    expect(result.data?.rows[0]?.quantity).toBe(5);
  });

  it("trims shared description and accepts empty optional link", () => {
    const result = parseBatch({
      description: "  примечание  ",
      rows: [{ ...(batchBase.rows[0] ?? supplyRowDefaults), url: "   " }],
    });

    expect(result.success).toBe(true);
    expect(result.data?.description).toBe("примечание");
    expect(result.data?.rows[0]?.url).toBeUndefined();
  });

  it("requires at least one row", () => {
    const result = parseBatch({ rows: [] });

    expect(result.success).toBe(false);
  });

  it("submits a row's derived total when its mode is per-unit", () => {
    const result = parseBatch({
      rows: [
        {
          ...(batchBase.rows[0] ?? supplyRowDefaults),
          price: "",
          pricePerUnit: "625",
          priceMode: "per_unit",
        },
      ],
    });

    expect(result.data?.rows[0]?.purchasePrice).toBe(5000);
  });

  it("derives a per-unit total from a square-meter row's area", () => {
    const result = parseBatch({
      rows: [
        {
          ...(batchBase.rows[0] ?? supplyRowDefaults),
          unit: "square_meters",
          quantity: "",
          length: "2",
          width: "2.5",
          price: "",
          pricePerUnit: "100",
          priceMode: "per_unit",
        },
      ],
    });

    expect(result.data?.rows[0]?.quantity).toBe(5);
    expect(result.data?.rows[0]?.purchasePrice).toBe(500);
  });
});

describe("withDimensionFields", () => {
  it("fills missing dimensions of a legacy square-meter row", () => {
    const legacy = {
      ...supplyRowDefaults,
      unit: "square_meters",
      quantity: "2.5",
    } as SupplyBatchRowValues;

    expect(withDimensionFields(legacy)).toMatchObject({
      quantity: "2.5",
      length: "",
      width: "",
      pricePerUnit: "",
      priceMode: "total",
    });
  });
});
