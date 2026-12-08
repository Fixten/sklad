import { Router } from "express";

import itemRouter from "./items/productItem.router.js";
import { productSubpath } from "./productUrls.js";
import templateRouter from "./templates/productTemplate.router.js";

const productRouter = Router();

productRouter.use(productSubpath("templates"), templateRouter);
productRouter.use(productSubpath("items"), itemRouter);

export default productRouter;
