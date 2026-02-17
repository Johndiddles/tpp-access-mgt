import { Router } from "express";
import authenticate from "../middlewares/authenticate.middleware";
import { createOrder, getOrders } from "../controllers/order.controller";
import { Role } from "../../generated/prisma/client";
import { authorize } from "../middlewares/authorize.middleware";
import { validate } from "../middlewares/validation.middleware";
import { createOrderDtoSchema } from "../dtos/order.dto";

const orderRoutes = Router();

orderRoutes.get("/", authenticate, authorize([Role.LOCATION_MANAGER, Role.PRODUCT_MANAGER, Role.CUSTOMER]), getOrders);
orderRoutes.post("/", authenticate, authorize([Role.CUSTOMER]), validate(createOrderDtoSchema), createOrder);

export default orderRoutes;