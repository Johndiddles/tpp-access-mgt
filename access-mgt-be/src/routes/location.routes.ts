import { Router } from "express";
import {
  getLocations,
  createLocation,
} from "../controllers/location.controller";
import authenticate from "../middlewares/authenticate.middleware";
import { authorize } from "../middlewares/authorize.middleware";
import { Role } from "../../generated/prisma/enums";

const locationRoutes = Router();

locationRoutes.get("/", authenticate, authorize([Role.ADMIN]), getLocations);
locationRoutes.post("/", authenticate, authorize([Role.ADMIN]), createLocation);

export default locationRoutes;
