import { Router } from "express";
import { createUser, loginUser } from "../controllers/user.controller";
import { validate } from "../middlewares/validation.middleware";
import { createUserDtoSchema, loginUserDtoSchema } from "../dtos/user.dto";

const userRoutes = Router();

userRoutes.post("/", validate(createUserDtoSchema), createUser);
userRoutes.post("/login", validate(loginUserDtoSchema), loginUser);
// userRoutes.get("/", getUsers);
// userRoutes.get("/:id", getUser);
// userRoutes.put("/:id", updateUser);
// userRoutes.delete("/:id", deleteUser);

export default userRoutes;