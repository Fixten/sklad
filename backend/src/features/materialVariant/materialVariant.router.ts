import {
  NextFunction,
  raw as rawBody,
  Request,
  Response,
  Router,
} from "express";

import { ErrorMessages } from "@/constants/Errors.js";
import { IdParamsZ } from "@/openapi/common.zod.js";
import {
  queryOf,
  sendDeleted,
  sendSpec,
  validateBody,
  validateParams,
  validateQuery,
} from "@/openapi/validation.js";

import { MaterialVariantModel } from "./materialVariant.schema.js";
import { MaterialVariantService } from "./materialVariant.service.js";
import {
  materialVariantCreateZ,
  materialVariantDetailZ,
  materialVariantListQueryZ,
  materialVariantPatchZ,
  materialVariantRowListZ,
  PHOTO_MAX_BYTES,
  photoPresenceZ,
} from "./materialVariant.zod.js";
import { photoContentTypeOf } from "./utils/photoFile.js";

const materialVariantRouter = Router();

const service = MaterialVariantService.getSingleton();

const sendRow = sendSpec(materialVariantDetailZ);
const sendList = sendSpec(materialVariantRowListZ);
const sendPresence = sendSpec(photoPresenceZ);
const rawPhoto = rawBody({ type: () => true, limit: PHOTO_MAX_BYTES });

function validatePhotoType(req: Request, _res: Response, next: NextFunction) {
  if (!photoContentTypeOf(req.headers["content-type"])) {
    next(new Error(ErrorMessages.PHOTO_TYPE_NOT_SUPPORTED));
    return;
  }
  next();
}

type Id = Request<{ id: string }>;

materialVariantRouter.get(
  "/",
  validateQuery(materialVariantListQueryZ),
  (_req, res) => {
    const { hidden } = queryOf(res) as { hidden?: boolean };
    sendList(res, service.getAll({ includeHidden: hidden }));
  },
);

materialVariantRouter.get("/:id", validateParams(IdParamsZ), (req: Id, res) => {
  sendRow(res, service.get(Number(req.params.id)));
});

materialVariantRouter.post(
  "/",
  validateBody(materialVariantCreateZ),
  (
    req: Request<Record<string, string>, unknown, MaterialVariantModel>,
    res,
  ) => {
    sendRow(res, service.createVariant(req.body));
  },
);

materialVariantRouter.patch(
  "/:id",
  validateParams(IdParamsZ),
  validateBody(materialVariantPatchZ),
  (
    req: Request<{ id: string }, unknown, Partial<MaterialVariantModel>>,
    res,
  ) => {
    sendRow(res, service.updateVariant(Number(req.params.id), req.body));
  },
);

materialVariantRouter.delete(
  "/:id",
  validateParams(IdParamsZ),
  (req: Id, res) => {
    service.delete(Number(req.params.id));
    sendDeleted(res, req.params.id);
  },
);

materialVariantRouter.post(
  "/restore/:id",
  validateParams(IdParamsZ),
  (req: Id, res) => {
    sendRow(res, service.restore(Number(req.params.id)));
  },
);

materialVariantRouter.put(
  "/photo/:id",
  validateParams(IdParamsZ),
  validatePhotoType,
  rawPhoto,
  (req: Id, res) => {
    const contentType = photoContentTypeOf(req.headers["content-type"]);
    if (!contentType) throw new Error(ErrorMessages.PHOTO_TYPE_NOT_SUPPORTED);
    const bytes: unknown = req.body;
    if (!Buffer.isBuffer(bytes)) throw new Error(ErrorMessages.INVALID_REQUEST);
    sendPresence(
      res,
      service.setPhoto(Number(req.params.id), contentType, bytes),
    );
  },
);

materialVariantRouter.get(
  "/photo/:id",
  validateParams(IdParamsZ),
  (req: Id, res) => {
    const photo = service.getPhoto(Number(req.params.id));
    res.type(photo.contentType).send(photo.bytes);
  },
);

materialVariantRouter.delete(
  "/photo/:id",
  validateParams(IdParamsZ),
  (req: Id, res) => {
    sendPresence(res, service.deletePhoto(Number(req.params.id)));
  },
);

export default materialVariantRouter;
