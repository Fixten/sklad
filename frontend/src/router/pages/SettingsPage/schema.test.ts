import { describe, expect, it } from "vitest";

import { settingsSchema } from "./schema";

const parse = (value: string) =>
  settingsSchema.safeParse({ workHourCost: value });

describe("settingsSchema", () => {
  it("converts whole rubles to kopecks", () => {
    expect(parse("1500").data).toEqual({ work_hour_cost: 150000 });
  });

  it("requires a value", () => {
    expect(parse("").error?.issues[0]?.message).toBe("Укажите стоимость");
  });

  it("rejects fractional and negative values", () => {
    expect(parse("1.5").error?.issues[0]?.message).toBe(
      "Введите целое число рублей",
    );
    expect(parse("-1").error?.issues[0]?.message).toBe(
      "Введите целое число рублей",
    );
  });
});
