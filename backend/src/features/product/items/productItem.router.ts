import { Request, Router } from "express";

import { IdParamsZ } from "@/openapi/common.zod.js";
import {
  sendDeleted,
  sendSpec,
  validateBody,
  validateParams,
  validateQuery,
} from "@/openapi/validation.js";

import { ProductItemService } from "./productItem.service.js";
import {
  productItemBatchCreateZ,
  productItemCreateZ,
  productItemDetailZ,
  productItemListQueryZ,
  productItemPatchZ,
  productItemRowListZ,
} from "./productItem.zod.js";

import type {
  ProductItemBatchCreate,
  ProductItemCreate,
  ProductItemPatch,
} from "./productItem.zod.js";

const productItemRouter = Router();

const service = ProductItemService.getSingleton();

const sendDetail = sendSpec(productItemDetailZ);
const sendList = sendSpec(productItemRowListZ);

type Id = Request<{ id: string }>;

productItemRouter.get(
  "/",
  validateQuery(productItemListQueryZ),
  (_req, res) => {
    sendList(res, service.getAll());
  },
);

productItemRouter.post(
  "/batch",
  validateBody(productItemBatchCreateZ),
  (
    req: Request<Record<string, string>, unknown, ProductItemBatchCreate>,
    res,
  ) => {
    sendList(res, service.createBatch(req.body));
  },
);

productItemRouter.post(
  "/",
  validateBody(productItemCreateZ),
  (req: Request<Record<string, string>, unknown, ProductItemCreate>, res) => {
    sendDetail(res, service.create(req.body));
  },
);

productItemRouter.get("/:id", validateParams(IdParamsZ), (req: Id, res) => {
  sendDetail(res, service.get(Number(req.params.id)));
});

productItemRouter.patch(
  "/:id",
  validateParams(IdParamsZ),
  validateBody(productItemPatchZ),
  (req: Request<{ id: string }, unknown, ProductItemPatch>, res) => {
    sendDetail(res, service.update(Number(req.params.id), req.body));
  },
);

productItemRouter.delete("/:id", validateParams(IdParamsZ), (req: Id, res) => {
  service.delete(Number(req.params.id));
  sendDeleted(res, req.params.id);
});

export default productItemRouter;
