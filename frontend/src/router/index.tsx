import { lazy } from "react";
import { createBrowserRouter } from "react-router";

import { isFeatureEnabled, isMaterialEnabled } from "@/config/features";
import AppLayout from "@/layout/App.layout";
import Home from "@/router/pages/Home";

import pathsRouter from "./paths.router";

const MaterialPage = lazy(() => import("./pages/MaterialPage"));
const CreateMaterialPage = lazy(
  () => import("./pages/MaterialPage/CreateMaterialPage"),
);
const CreateTypePage = lazy(
  () => import("./pages/MaterialPage/CreateTypePage"),
);
const CreateVariantPage = lazy(
  () => import("./pages/MaterialPage/CreateVariantPage"),
);
const MaterialCardPage = lazy(
  () => import("./pages/MaterialPage/MaterialCardPage"),
);
const CreateSupplierPage = lazy(
  () => import("./pages/MaterialPage/CreateSupplierPage"),
);
const SupplierPage = lazy(() => import("./pages/MaterialPage/SupplierPage"));
const SuppliersPage = lazy(() => import("./pages/MaterialPage/SuppliersPage"));
const SuppliesPage = lazy(() => import("./pages/MaterialPage/SuppliesPage"));
const SupplyCardPage = lazy(
  () => import("./pages/MaterialPage/SupplyCardPage"),
);
const SupplyPage = lazy(() => import("./pages/MaterialPage/SupplyPage"));
const TypePage = lazy(() => import("./pages/MaterialPage/TypePage"));
const VariantPage = lazy(() => import("./pages/MaterialPage/VariantPage"));
const ProductPage = lazy(() => import("./pages/ProductPage"));
const CreateProductPage = lazy(
  () => import("./pages/ProductPage/CreateProductPage"),
);
const ProductItemPage = lazy(
  () => import("./pages/ProductPage/ProductItemPage"),
);
const ProductTemplatePage = lazy(() => import("./pages/ProductTemplatePage"));
const CreateProductTemplatePage = lazy(
  () => import("./pages/ProductTemplatePage/CreateProductTemplatePage"),
);
const TemplateCardPage = lazy(
  () => import("./pages/ProductTemplatePage/TemplateCardPage"),
);
const SettingsPage = lazy(() => import("./pages/SettingsPage"));

const router = createBrowserRouter([
  {
    Component: AppLayout,
    children: [
      {
        path: pathsRouter.home,
        Component: Home,
      },
      ...(isFeatureEnabled("settings")
        ? [
            {
              path: pathsRouter.settings,
              Component: SettingsPage,
            },
          ]
        : []),
      ...(isMaterialEnabled()
        ? [
            {
              path: pathsRouter.material,
              Component: MaterialPage,
            },
            {
              path: pathsRouter.materialTypeNew,
              Component: CreateTypePage,
            },
            {
              path: pathsRouter.materialItemNew,
              Component: CreateMaterialPage,
            },
            {
              path: pathsRouter.materialVariantNew,
              Component: CreateVariantPage,
            },
            {
              path: pathsRouter.materialType,
              Component: TypePage,
            },
            {
              path: pathsRouter.materialItem,
              Component: MaterialCardPage,
            },
            {
              path: pathsRouter.materialVariant,
              Component: VariantPage,
            },
          ]
        : []),
      ...(isMaterialEnabled() && isFeatureEnabled("product")
        ? [
            {
              path: pathsRouter.products,
              Component: ProductPage,
            },
            {
              path: pathsRouter.productNew,
              Component: CreateProductPage,
            },
            {
              path: pathsRouter.productTemplates,
              Component: ProductTemplatePage,
            },
            {
              path: pathsRouter.productTemplateNew,
              Component: CreateProductTemplatePage,
            },
            {
              path: pathsRouter.productTemplate,
              Component: TemplateCardPage,
            },
            {
              path: pathsRouter.productItem,
              Component: ProductItemPage,
            },
          ]
        : []),
      ...(isMaterialEnabled() && isFeatureEnabled("supply")
        ? [
            {
              path: pathsRouter.supply,
              Component: SupplyPage,
            },
            {
              path: pathsRouter.supplies,
              Component: SuppliesPage,
            },
            {
              path: pathsRouter.supplyItem,
              Component: SupplyCardPage,
            },
          ]
        : []),
      ...(isMaterialEnabled() && isFeatureEnabled("supplier")
        ? [
            {
              path: pathsRouter.suppliers,
              Component: SuppliersPage,
            },
            {
              path: pathsRouter.supplierNew,
              Component: CreateSupplierPage,
            },
            {
              path: pathsRouter.supplierItem,
              Component: SupplierPage,
            },
          ]
        : []),
    ],
  },
]);
export default router;
