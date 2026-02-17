import { Router } from "express";
import authenticate from "../middlewares/authenticate.middleware";
import { _getProducts } from "../services/product.service";
import { getProducts } from "../controllers/product.controller";

const productRoutes = Router();

productRoutes.get("/", authenticate, getProducts);

export default productRoutes;