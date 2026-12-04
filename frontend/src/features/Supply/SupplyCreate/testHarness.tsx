import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { render } from "vitest-browser-react";

import { supplyPageRoutes } from "@/features/Supply/testFixtures";
import type { RecordedRequest, Routes as StubRoutes } from "@/test/apiStub";
import { stubRoutes } from "@/test/apiStub.vitest";
import { Form, useZodForm } from "@ui/Form";

import {
  createSupplyBatchFormSchema,
  supplyBatchFormDefaults,
  supplyRowDefaults,
} from "./supplyForm";
import type { SupplyBatchFormValues, SupplyBatchRowValues } from "./supplyForm";

const supplyFormSchema = createSupplyBatchFormSchema();

interface HarnessProps {
  children: ReactNode;
  defaults?: Partial<SupplyBatchFormValues>;
  rowDefaults?: Partial<SupplyBatchRowValues>;
  submit: boolean;
}

function Harness(props: HarnessProps) {
  const form = useZodForm({
    schema: supplyFormSchema,
    defaultValues: {
      ...supplyBatchFormDefaults,
      ...props.defaults,
      rows: [
        {
          ...supplyRowDefaults,
          ...(props.rowDefaults ?? {}),
          ...(props.defaults?.rows?.[0] ?? {}),
        },
        ...(props.defaults?.rows?.slice(1) ?? []),
      ],
    },
  });

  return (
    <Form
      form={form}
      onSubmit={() => undefined}
      className="flex flex-col gap-8"
    >
      {props.children}
      {props.submit && <button type="submit">Сохранить</button>}
    </Form>
  );
}

interface RenderOptions {
  defaults?: Partial<SupplyBatchFormValues>;
  rowDefaults?: Partial<SupplyBatchRowValues>;
  form?: boolean;
  submit?: boolean;
  routes?: StubRoutes;
  initialEntry?: string;
}

export async function renderSupply(
  children: ReactNode,
  options: RenderOptions = {},
) {
  const requests: RecordedRequest[] = stubRoutes(
    options.routes ?? supplyPageRoutes,
  );

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });

  const content =
    options.form === false ? (
      children
    ) : (
      <Harness
        defaults={options.defaults}
        rowDefaults={options.rowDefaults}
        submit={options.submit ?? true}
      >
        {children}
      </Harness>
    );

  const router = createMemoryRouter(
    [
      { path: "/materials/supply", element: content },
      { path: "/materials", element: <div>Материалы</div> },
    ],
    { initialEntries: [options.initialEntry ?? "/materials/supply"] },
  );

  const screen = await render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );

  return Object.assign(screen, { requests });
}

export type Screen = Awaited<ReturnType<typeof renderSupply>>;

export async function selectDoska(screen: Screen) {
  await screen.getByLabelText("Поиск").fill("Дуб");
  await screen.getByRole("option", { name: /Доска 40 мм/ }).click();
}
