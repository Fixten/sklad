import { Urls } from "@/constants/Urls.js";

type ProductSubpath = "templates" | "items";

export const productSubpath = (part: ProductSubpath) => `/${part}`;

export const productPath = (part: ProductSubpath) =>
  `${Urls.product}${productSubpath(part)}`;
