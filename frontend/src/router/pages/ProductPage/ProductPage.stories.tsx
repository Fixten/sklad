import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router";
import { screen, userEvent } from "storybook/test";

import AppLayout from "@/layout/App.layout";

import { catalogFixtures, stubCatalogApi } from "./catalogFixtures";
import ProductCardPage from "./ProductCardPage";
import CreateProductForm from "./ProductForm/CreateProductForm";

import ProductPage from "./index";

const meta = {
  component: ProductPage,
  decorators: [
    (Story, context) => {
      const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false, gcTime: 0 } },
      });
      const entry =
        (context.parameters.initialEntry as string | undefined) ?? "/products";

      return (
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={[entry]}>
            <Routes>
              <Route element={<AppLayout />}>
                <Route path="/products" element={<Story />} />
                <Route path="/products/new" element={<CreateProductForm />} />
                <Route path="/products/:id" element={<ProductCardPage />} />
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
} satisfies Meta<typeof ProductPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  beforeEach: () => stubCatalogApi({ ...catalogFixtures, templates: [] }),
};

export const FilteredEmpty: Story = {
  play: async () => {
    await userEvent.type(screen.getByLabelText("Поиск"), "нет такого");
  },
};

export const ArchivedList: Story = {
  beforeEach: () =>
    stubCatalogApi({
      ...catalogFixtures,
      templates: [
        ...catalogFixtures.templates,
        {
          id: 3,
          name: "Архивный стенд",
          description: "Архивный",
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
      screen.getByRole("button", { name: "Показать архивные" }),
    );
  },
};

export const CreateForm: Story = {
  render: () => <CreateProductForm />,
  parameters: { initialEntry: "/products/new" },
};

export const EditForm: Story = {
  render: () => <ProductCardPage />,
  parameters: { initialEntry: "/products/1" },
  play: async () => {
    await userEvent.click(
      screen.getByRole("button", { name: "Редактировать" }),
    );
  },
};

export const DetailWithMaterials: Story = {
  render: () => <ProductCardPage />,
  parameters: { initialEntry: "/products/1" },
};

export const DetailWithHiddenVariant: Story = {
  render: () => <ProductCardPage />,
  parameters: { initialEntry: "/products/3" },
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
  render: () => <ProductCardPage />,
  parameters: { initialEntry: "/products/999" },
};
