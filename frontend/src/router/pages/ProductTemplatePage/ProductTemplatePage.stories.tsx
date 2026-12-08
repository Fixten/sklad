import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router";
import { screen, userEvent } from "storybook/test";

import AppLayout from "@/layout/App.layout";

import { catalogFixtures, stubCatalogApi } from "./catalogFixtures";
import CreateProductTemplatePage from "./CreateProductTemplatePage";
import TemplateCardPage from "./TemplateCardPage";

import ProductTemplatePage from "./index";

const meta = {
  component: ProductTemplatePage,
  decorators: [
    (Story, context) => {
      const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false, gcTime: 0 } },
      });
      const entry =
        (context.parameters.initialEntry as string | undefined) ??
        "/products/templates";

      return (
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={[entry]}>
            <Routes>
              <Route element={<AppLayout />}>
                <Route path="/products/templates" element={<Story />} />
                <Route
                  path="/products/templates/new"
                  element={<CreateProductTemplatePage />}
                />
                <Route
                  path="/products/templates/:id"
                  element={<TemplateCardPage />}
                />
              </Route>
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>
      );
    },
  ],
  beforeEach: () => stubCatalogApi(catalogFixtures),
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof ProductTemplatePage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  beforeEach: () => stubCatalogApi({ ...catalogFixtures, templates: [] }),
};

export const HiddenList: Story = {
  beforeEach: () =>
    stubCatalogApi({
      ...catalogFixtures,
      templates: [
        ...catalogFixtures.templates,
        {
          id: 3,
          name: "Скрытый шаблон",
          description: "Скрытый",
          production_instructions: null,
          drawing_description: null,
          expected_production_work_hours: 1,
          development_work_hours: null,
          materials: [],
          created_at: "2026-01-01T00:00:00.000Z",
          deleted_at: "2026-01-02T00:00:00.000Z",
        },
      ],
    }),
  play: async () => {
    await userEvent.click(
      screen.getByRole("button", { name: "Показать скрытые" }),
    );
  },
};

export const CreateForm: Story = {
  render: () => <CreateProductTemplatePage />,
  parameters: { initialEntry: "/products/templates/new" },
};

export const EditForm: Story = {
  render: () => <TemplateCardPage />,
  parameters: { initialEntry: "/products/templates/1" },
  play: async () => {
    await userEvent.click(
      screen.getByRole("button", { name: "Редактировать" }),
    );
  },
};

export const DetailWithMaterials: Story = {
  render: () => <TemplateCardPage />,
  parameters: { initialEntry: "/products/templates/1" },
};

export const DetailWithHiddenVariant: Story = {
  render: () => <TemplateCardPage />,
  parameters: { initialEntry: "/products/templates/3" },
  beforeEach: () =>
    stubCatalogApi({
      ...catalogFixtures,
      templates: [
        {
          id: 3,
          name: "Стул",
          description: "Стул со скрытым вариантом",
          production_instructions: null,
          drawing_description: null,
          expected_production_work_hours: 1,
          development_work_hours: null,
          materials: [{ material_variant_id: 102, quantity: 2 }],
          created_at: "2026-01-01T00:00:00.000Z",
        },
      ],
    }),
};

export const NotFound: Story = {
  render: () => <TemplateCardPage />,
  parameters: { initialEntry: "/products/templates/999" },
};
