import { z } from "zod";

import { ErrorMessages } from "../constants/Errors.js";
import { getFullPathname } from "../utils/getFullPathname.js";

import { DeletedMessageZ, ErrorResponseZ } from "./common.zod.js";

export const jsonContent = (schema: z.ZodType) => ({
  "application/json": { schema },
});

export const binaryContent = (mediaTypes: readonly string[]) =>
  Object.fromEntries(
    mediaTypes.map((mediaType) => [
      mediaType,
      { schema: z.string().openapi({ format: "binary" }) },
    ]),
  );

export const errors = {
  400: {
    description: ErrorMessages.INVALID_REQUEST,
    content: jsonContent(ErrorResponseZ),
  },
  404: {
    description: ErrorMessages.RESOURCE_NOT_FOUND,
    content: jsonContent(ErrorResponseZ),
  },
  409: {
    description: ErrorMessages.CONFLICT,
    content: jsonContent(ErrorResponseZ),
  },
  500: {
    description: ErrorMessages.INTERNAL_SERVER_ERROR,
    content: jsonContent(ErrorResponseZ),
  },
};

export const photoErrors = {
  400: errors[400],
  404: errors[404],
  413: {
    description: ErrorMessages.PHOTO_TOO_LARGE,
    content: jsonContent(ErrorResponseZ),
  },
  415: {
    description: ErrorMessages.PHOTO_TYPE_NOT_SUPPORTED,
    content: jsonContent(ErrorResponseZ),
  },
  500: errors[500],
};

export const deletedContent = jsonContent(DeletedMessageZ);

export const paramsOf = (schema: z.ZodObject) => ({ params: schema });

export const queryOf = (schema: z.ZodObject) => ({ query: schema });

export const bodyOf = (schema: z.ZodType) => ({
  body: { required: true, content: jsonContent(schema) },
});

export const itemPath = (url: string) => `${getFullPathname(url)}/{id}`;

export const restorePath = (url: string) =>
  `${getFullPathname(url)}/restore/{id}`;

export const photoPath = (url: string) => `${getFullPathname(url)}/photo/{id}`;
