import { Router } from "express";
import authenticate from "../middlewares/authenticate.middleware";
import { _getProducts } from "../services/product.service";
import { getProducts, createProduct } from "../controllers/product.controller";
import { authorize } from "../middlewares/authorize.middleware";
import { Role } from "../../generated/prisma/enums";

const productRoutes = Router();

productRoutes.get("/", authenticate, getProducts);
productRoutes.post("/", authenticate, authorize([Role.ADMIN]), createProduct);

export default productRoutes;
