import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

import { Urls } from "@/constants/Urls.js";
import { IdParamsDocZ } from "@/openapi/common.zod.js";
import {
  binaryContent,
  bodyOf,
  deletedContent,
  errors,
  itemPath,
  jsonContent,
  paramsOf,
  photoErrors,
  queryOf,
  restorePath,
} from "@/openapi/registry.js";
import { getFullPathname } from "@/utils/getFullPathname.js";

import {
  materialVariantCreateZ,
  materialVariantDetailZ,
  materialVariantListQueryZ,
  materialVariantPatchZ,
  materialVariantRowZ,
  PHOTO_MEDIA_TYPES,
  photoPresenceZ,
} from "./materialVariant.zod.js";

export function registerMaterialVariantOpenApi(registry: OpenAPIRegistry) {
  const materialVariant = registry.register(
    "MaterialVariant",
    materialVariantRowZ,
  );
  const materialVariantDetail = registry.register(
    "MaterialVariantDetail",
    materialVariantDetailZ,
  );
  const base = getFullPathname(Urls.materialVariant);
  const photoPath = `${itemPath(Urls.materialVariant)}/photo`;
  const photoContent = binaryContent(PHOTO_MEDIA_TYPES);

  registry.registerPath({
    method: "get",
    path: base,
    tags: ["Material Variant"],
    summary: "List material variants",
    request: queryOf(materialVariantListQueryZ),
    responses: {
      200: {
        description:
          "Material variants; includes soft-deleted ones when hidden=true",
        content: jsonContent(z.array(materialVariant)),
      },
      ...errors,
    },
  });
  registry.registerPath({
    method: "get",
    path: itemPath(Urls.materialVariant),
    tags: ["Material Variant"],
    summary: "Get a material variant by id",
    request: paramsOf(IdParamsDocZ),
    responses: {
      200: {
        description: "The material variant",
        content: jsonContent(materialVariantDetail),
      },
      ...errors,
    },
  });
  registry.registerPath({
    method: "post",
    path: base,
    tags: ["Material Variant"],
    summary: "Create a material variant",
    request: bodyOf(materialVariantCreateZ),
    responses: {
      200: {
        description: "The created material variant",
        content: jsonContent(materialVariantDetail),
      },
      ...errors,
    },
  });
  registry.registerPath({
    method: "patch",
    path: itemPath(Urls.materialVariant),
    tags: ["Material Variant"],
    summary: "Update a material variant",
    request: { ...paramsOf(IdParamsDocZ), ...bodyOf(materialVariantPatchZ) },
    responses: {
      200: {
        description: "The updated material variant",
        content: jsonContent(materialVariantDetail),
      },
      ...errors,
    },
  });
  registry.registerPath({
    method: "delete",
    path: itemPath(Urls.materialVariant),
    tags: ["Material Variant"],
    summary: "Delete a material variant",
    request: paramsOf(IdParamsDocZ),
    responses: {
      200: { description: "Delete confirmation", content: deletedContent },
      ...errors,
    },
  });
  registry.registerPath({
    method: "post",
    path: restorePath(Urls.materialVariant),
    tags: ["Material Variant"],
    summary: "Restore a soft-deleted material variant",
    request: paramsOf(IdParamsDocZ),
    responses: {
      200: {
        description: "The restored material variant",
        content: jsonContent(materialVariantDetail),
      },
      ...errors,
    },
  });
  registry.registerPath({
    method: "put",
    path: photoPath,
    tags: ["Material Variant"],
    summary: "Upload a material variant photo",
    request: {
      ...paramsOf(IdParamsDocZ),
      body: { required: true, content: photoContent },
    },
    responses: {
      200: {
        description: "Photo saved",
        content: jsonContent(photoPresenceZ),
      },
      ...photoErrors,
    },
  });
  registry.registerPath({
    method: "get",
    path: photoPath,
    tags: ["Material Variant"],
    summary: "Get a material variant photo",
    request: paramsOf(IdParamsDocZ),
    responses: {
      200: { description: "The photo bytes", content: photoContent },
      ...photoErrors,
    },
  });
  registry.registerPath({
    method: "delete",
    path: photoPath,
    tags: ["Material Variant"],
    summary: "Remove a material variant photo",
    request: paramsOf(IdParamsDocZ),
    responses: {
      200: {
        description: "Photo removed",
        content: jsonContent(photoPresenceZ),
      },
      ...photoErrors,
    },
  });
}
