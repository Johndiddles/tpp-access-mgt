import { NextFunction, Request, Response } from "express";
import { Role } from "../../generated/prisma/enums";
import { AuthUser } from "../types/user";

export const authorize = (role: Role[]) => (req: Request, res: Response, next: NextFunction) => {
  const user = req.user;
  if (!user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  if (user.role !== Role.ADMIN && !role.includes(user.role)) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  next();
};