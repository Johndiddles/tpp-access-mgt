import { Router } from "express";
import userRoutes from "./user.routes";
import productRoutes from "./product.routes";
import orderRoutes from "./order.routes";
import locationRoutes from "./location.routes";

const AppRouter = Router();

AppRouter.use("/users", userRoutes);
AppRouter.use("/products", productRoutes);
AppRouter.use("/orders", orderRoutes);
AppRouter.use("/locations", locationRoutes);

export { AppRouter };
