import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useWatch } from "react-hook-form";
import type { Control, FieldPath } from "react-hook-form";
import { expect, test } from "vitest";
import { render } from "vitest-browser-react";

import type { Routes } from "@/test/apiStub";
import { stubRoutes } from "@/test/apiStub.vitest";
import { Form, useZodForm } from "@ui/Form";

import {
  createSupplyBatchFormSchema,
  supplyBatchFormDefaults,
  supplyRowDefaults,
} from "../../supplyForm";
import type {
  SupplyBatchDraft,
  SupplyBatchFormValues,
  SupplyBatchRowValues,
} from "../../supplyForm";

import TargetPickers from ".";

const supplyFormSchema = createSupplyBatchFormSchema();
const createdAt = "2026-01-01T00:00:00Z";

const types = [
  { id: 1, name: "Пиломатериал", created_at: createdAt },
  { id: 2, name: "Химия", created_at: createdAt },
  { id: 3, name: "Упаковка", created_at: createdAt, deleted_at: createdAt },
];
const materials = [
  { id: 10, name: "Дуб", material_type_id: 1, created_at: createdAt },
  { id: 11, name: "Ясень", material_type_id: 1, created_at: createdAt },
  { id: 20, name: "Краситель", material_type_id: 2, created_at: createdAt },
  {
    id: 12,
    name: "Дуб скрытый",
    material_type_id: 1,
    created_at: createdAt,
    deleted_at: createdAt,
  },
];
const variants = [
  {
    id: 100,
    name: "Доска 40 мм",
    material_id: 10,
    unit: "meters" as const,
    created_at: createdAt,
    has_photo: false,
  },
  {
    id: 102,
    name: "Рейка 20 × 40",
    material_id: 10,
    unit: "pieces" as const,
    created_at: createdAt,
    has_photo: false,
  },
  {
    id: 103,
    name: "Доска 50 мм",
    material_id: 12,
    unit: "meters" as const,
    created_at: createdAt,
    has_photo: false,
  },
  {
    id: 104,
    name: "Скрытая рейка",
    material_id: 10,
    unit: "pieces" as const,
    created_at: createdAt,
    has_photo: false,
    deleted_at: createdAt,
  },
];

interface Rows {
  types: typeof types;
  materials: typeof materials;
  variants: typeof variants;
}

interface ProbeProps {
  control: Control<SupplyBatchFormValues, unknown, SupplyBatchDraft>;
  name: FieldPath<SupplyBatchFormValues>;
  testId: string;
}

const Probe = ({ control, name, testId }: ProbeProps) => {
  const value = useWatch({ control, name });

  return (
    <input
      data-testid={testId}
      value={typeof value === "string" ? value : ""}
      readOnly
    />
  );
};

interface HarnessProps {
  defaults?: Partial<SupplyBatchFormValues>;
  rowDefaults?: Partial<SupplyBatchRowValues>;
  rows?: Rows;
}

const Harness = ({ defaults, rowDefaults }: HarnessProps) => {
  const form = useZodForm({
    schema: supplyFormSchema,
    defaultValues: {
      ...supplyBatchFormDefaults,
      ...defaults,
      rows: [
        {
          ...supplyRowDefaults,
          ...(rowDefaults ?? {}),
          ...(defaults?.rows?.[0] ?? {}),
        },
        ...(defaults?.rows?.slice(1) ?? []),
      ],
    },
  });
  const { control } = form;

  return (
    <Form
      form={form}
      onSubmit={() => undefined}
      className="flex flex-col gap-8"
    >
      <TargetPickers rowId={0} />
      <Probe control={control} name="rows.0.typeId" testId="typeId" />
      <Probe control={control} name="rows.0.materialId" testId="materialId" />
      <Probe control={control} name="rows.0.variantId" testId="variantId" />
      <Probe control={control} name="rows.0.unit" testId="unit" />
      <button type="submit">Сохранить</button>
    </Form>
  );
};

const defaultRows: Rows = { types, materials, variants };

const pickerRoutes = (rows: Rows): Routes => ({
  "/api/material-type": { get: () => rows.types },
  "/api/material": { get: () => rows.materials },
  "/api/material-variant": { get: () => rows.variants },
});

const renderPickers = (props?: HarnessProps) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });

  stubRoutes(pickerRoutes(props?.rows ?? defaultRows));

  return render(
    <QueryClientProvider client={queryClient}>
      <Harness {...props} />
    </QueryClientProvider>,
  );
};

type Screen = Awaited<ReturnType<typeof renderPickers>>;

const pickType = async (screen: Screen, name: string) => {
  await screen.getByLabelText("Тип").click();
  await screen.getByRole("option", { name }).click();
};

const pickMaterial = async (screen: Screen, name: string) => {
  await screen.getByLabelText("Материал").click();
  await screen.getByRole("option", { name }).click();
};

const pickVariant = async (screen: Screen, name: string) => {
  await screen.getByLabelText("Вариант").click();
  await screen.getByRole("option", { name }).click();
};

const commitChain = async (screen: Screen) => {
  await pickType(screen, "Пиломатериал");
  await pickMaterial(screen, "Дуб");
  await pickVariant(screen, "Доска 40 мм");
};

const changeType = async (screen: Screen, name: string) => {
  await screen.getByLabelText("Тип").fill(name);
  const option = screen.getByRole("option", { name });
  await expect.element(option).toBeVisible();
  await option.click();
};

const changeMaterial = async (screen: Screen, name: string) => {
  await screen.getByLabelText("Материал").fill(name);
  const option = screen.getByRole("option", { name });
  await expect.element(option).toBeVisible();
  await option.click();
};

test("offers no create row for an unknown material", async () => {
  const screen = await renderPickers();

  const material = screen.getByLabelText("Материал");
  await material.click();
  await material.fill("Новый материал");

  await expect
    .element(screen.getByRole("option", { name: "Создать Новый материал" }))
    .not.toBeInTheDocument();
  await expect.element(screen.getByTestId("materialId")).toHaveValue("");
});

test("commits a picked result and drops it on edit", async () => {
  const screen = await renderPickers();

  await pickType(screen, "Пиломатериал");

  await expect
    .element(screen.getByLabelText("Тип"))
    .toHaveValue("Пиломатериал");
  await expect.element(screen.getByTestId("typeId")).toHaveValue("1");

  await screen.getByLabelText("Тип").fill("Пиломатериал 2");

  await expect.element(screen.getByTestId("typeId")).toHaveValue("");
});

test("scopes materials to the picked type", async () => {
  const screen = await renderPickers();

  await screen.getByLabelText("Материал").click();
  await expect.element(screen.getByRole("option")).not.toBeInTheDocument();

  await pickType(screen, "Пиломатериал");

  await screen.getByLabelText("Материал").click();
  await expect
    .element(screen.getByRole("option", { name: "Дуб" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("option", { name: "Ясень" }))
    .toBeInTheDocument();

  await screen.getByRole("option", { name: "Дуб" }).click();
  await expect.element(screen.getByTestId("materialId")).toHaveValue("10");
});

test("scopes variants to the picked material and seeds the unit", async () => {
  const screen = await renderPickers();

  await pickType(screen, "Пиломатериал");
  await pickMaterial(screen, "Дуб");

  await screen.getByLabelText("Вариант").click();
  await expect
    .element(screen.getByRole("option", { name: "Доска 40 мм" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("option", { name: "Рейка 20 × 40" }))
    .toBeInTheDocument();

  await screen.getByRole("option", { name: "Доска 40 мм" }).click();

  await expect.element(screen.getByTestId("variantId")).toHaveValue("100");
  await expect.element(screen.getByTestId("unit")).toHaveValue("meters");
});

test("marks hidden types", async () => {
  const screen = await renderPickers();

  await screen.getByLabelText("Тип").click();

  await expect
    .element(screen.getByRole("option", { name: "Упаковка (скрыт)" }))
    .toBeInTheDocument();
});

test("marks hidden materials and keeps their variants reachable", async () => {
  const screen = await renderPickers();

  await pickType(screen, "Пиломатериал");
  await screen.getByLabelText("Материал").click();

  await expect
    .element(screen.getByRole("option", { name: "Дуб скрытый (скрыт)" }))
    .toBeInTheDocument();

  await screen.getByRole("option", { name: "Дуб скрытый (скрыт)" }).click();

  await expect.element(screen.getByTestId("materialId")).toHaveValue("12");
  await expect
    .element(screen.getByLabelText("Материал"))
    .toHaveValue("Дуб скрытый (скрыт)");

  await pickVariant(screen, "Доска 50 мм");
  await expect.element(screen.getByTestId("variantId")).toHaveValue("103");
});

test("does not offer hidden variants", async () => {
  const screen = await renderPickers();

  await pickType(screen, "Пиломатериал");
  await pickMaterial(screen, "Дуб");
  await screen.getByLabelText("Вариант").click();

  await expect
    .element(screen.getByRole("option", { name: "Скрытая рейка" }))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("option", { name: "Доска 40 мм" }))
    .toBeInTheDocument();
});

test("type change clears material and variant", async () => {
  const screen = await renderPickers();
  await commitChain(screen);

  await changeType(screen, "Химия");

  await expect.element(screen.getByTestId("materialId")).toHaveValue("");
  await expect.element(screen.getByTestId("variantId")).toHaveValue("");
  await expect.element(screen.getByLabelText("Материал")).toHaveValue("");
  await expect.element(screen.getByLabelText("Вариант")).toHaveValue("");
  await expect.element(screen.getByTestId("unit")).toHaveValue("");
  await expect
    .element(screen.getByRole("combobox", { name: /Единица/ }))
    .toBeDisabled();
});

test("material change clears the variant only", async () => {
  const screen = await renderPickers();
  await commitChain(screen);

  await changeMaterial(screen, "Ясень");

  await expect.element(screen.getByTestId("materialId")).toHaveValue("11");
  await expect.element(screen.getByTestId("variantId")).toHaveValue("");
  await expect.element(screen.getByTestId("typeId")).toHaveValue("1");
  await expect.element(screen.getByLabelText("Вариант")).toHaveValue("");
});

test("locks the unit for a committed existing variant", async () => {
  const screen = await renderPickers();
  await commitChain(screen);

  await expect.element(screen.getByTestId("unit")).toHaveValue("meters");
  await expect
    .element(screen.getByRole("combobox", { name: /Единица/ }))
    .toBeDisabled();
});

test("revalidates after a failed submit", async () => {
  const screen = await renderPickers();

  await screen.getByRole("button", { name: "Сохранить" }).click();
  await expect.element(screen.getByText("Выберите")).toBeInTheDocument();

  await commitChain(screen);

  await expect.element(screen.getByText("Выберите")).not.toBeInTheDocument();
});
