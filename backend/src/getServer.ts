import { existsSync } from "node:fs";

import bodyParser from "body-parser";
import cors from "cors";
import express, { Router, static as expressStatic } from "express";

import { readFeatureFlags } from "./config/featureFlags.js";
import { ErrorMessages } from "./constants/Errors.js";
import { Urls } from "./constants/Urls.js";
import DbSingleton from "./db/index.js";
import { errorHandler } from "./errors.middleware.js";
import healthRouter from "./features/health/health.router.js";
import materialRouter from "./features/material/material.router.js";
import materialTypeRouter from "./features/materialType/materialType.router.js";
import materialVariantRouter from "./features/materialVariant/materialVariant.router.js";
import productTemplateRouter from "./features/product/productTemplate.router.js";
import settingsRouter from "./features/settings/settings.router.js";
import supplierRouter from "./features/supplier/supplier.router.js";
import supplyRouter from "./features/supply/supply.router.js";
import { specJsonPath } from "./openapi/specPath.js";
import { SWAGGER_UI_ASSETS, swaggerInitializer } from "./openapi/ui.js";

export default function getServer(features = readFeatureFlags()) {
  DbSingleton.init();

  const app = express();
  app.use(cors());
  app.use(bodyParser.json());

  const apiRouter = Router();
  apiRouter.get("/", (_, res) => {
    res.send("Hello World!");
  });
  apiRouter.use(Urls.health, healthRouter);
  apiRouter.get(Urls.docsSpec, (_req, res) => {
    if (!existsSync(specJsonPath)) {
      res.status(404).json({ error: ErrorMessages.OPENAPI_NOT_FOUND });
      return;
    }
    res.sendFile(specJsonPath, { dotfiles: "allow" });
  });
  apiRouter.get(`${Urls.docs}/swagger-initializer.js`, (_req, res) => {
    res.type("application/javascript").send(swaggerInitializer);
  });
  apiRouter.use(Urls.docs, expressStatic(SWAGGER_UI_ASSETS));

  if (features.settings) apiRouter.use(Urls.settings, settingsRouter);
  if (features.materialType)
    apiRouter.use(Urls.materialType, materialTypeRouter);
  if (features.materialVariant)
    apiRouter.use(Urls.materialVariant, materialVariantRouter);
  if (features.material) apiRouter.use(Urls.material, materialRouter);
  if (features.supply) apiRouter.use(Urls.supply, supplyRouter);
  if (features.supplier) apiRouter.use(Urls.supplier, supplierRouter);
  if (features.productTemplate)
    apiRouter.use(Urls.productTemplate, productTemplateRouter);

  app.use(Urls.apiBase, apiRouter);
  app.use(errorHandler);
  return app;
}
