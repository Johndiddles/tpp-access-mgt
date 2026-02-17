import { Router } from "express";
import authenticate from "../middlewares/authenticate.middleware";
import { createOrder, deleteOrder, getOrders, updateOrder } from "../controllers/order.controller";
import { Role } from "../../generated/prisma/client";
import { authorize } from "../middlewares/authorize.middleware";
import { validate } from "../middlewares/validation.middleware";
import { createOrderDtoSchema, deleteOrderDtoSchema, updateOrderDtoSchema } from "../dtos/order.dto";

const orderRoutes = Router();

orderRoutes.get("/", 
    authenticate, 
    authorize([Role.LOCATION_MANAGER, Role.PRODUCT_MANAGER, Role.CUSTOMER]), 
    getOrders
);

orderRoutes.post("/", 
    authenticate, 
    authorize([Role.CUSTOMER]), 
    validate(createOrderDtoSchema), 
    createOrder
);

orderRoutes.put("/:id", 
    authenticate, 
    authorize([Role.LOCATION_MANAGER, Role.PRODUCT_MANAGER, Role.CUSTOMER]), 
    validate(updateOrderDtoSchema), 
    updateOrder
);

orderRoutes.delete("/:id", 
    authenticate, 
    authorize([Role.LOCATION_MANAGER, Role.PRODUCT_MANAGER, Role.CUSTOMER]), 
    validate(deleteOrderDtoSchema), 
    deleteOrder
);

export default orderRoutes;