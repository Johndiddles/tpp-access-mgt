import { Router } from 'express';
import userRoutes from "./user.routes";
import productRoutes from './product.routes';
import orderRoutes from './order.routes';

const AppRouter = Router();

AppRouter.use('/users', userRoutes);
AppRouter.use('/products', productRoutes);
AppRouter.use('/orders', orderRoutes);

export { AppRouter };