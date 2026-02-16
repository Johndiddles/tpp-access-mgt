import { Router } from 'express';
import userRoutes from "./user.routes";

const AppRouter = Router();

AppRouter.use('/users', userRoutes);

export { AppRouter };