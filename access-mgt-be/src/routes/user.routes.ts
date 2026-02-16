import { Router } from "express";
import { createUser, getUsers, loginUser } from "../controllers/user.controller";
import { validate } from "../middlewares/validation.middleware";
import { createUserDtoSchema, loginUserDtoSchema } from "../dtos/user.dto";
import authenticate from "../middlewares/authenticate.middleware";
import { authorize } from "../middlewares/authorize.middleware";
import { Role } from "../../generated/prisma/enums";

const userRoutes = Router();

userRoutes.post("/", validate(createUserDtoSchema), createUser);
userRoutes.post("/login", validate(loginUserDtoSchema), loginUser);
userRoutes.get("/", authenticate, authorize([Role.LOCATION_MANAGER]), getUsers);
// userRoutes.get("/:id", getUser);
// userRoutes.put("/:id", updateUser);
// userRoutes.delete("/:id", deleteUser);

export default userRoutes;