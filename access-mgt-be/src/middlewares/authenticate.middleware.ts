import { NextFunction, Request, Response } from "express";
import { verifyToken } from "../util/jwtUtil";

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  try {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  const decoded = await verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  req.user = decoded;
    return next();
  } catch (error) {
    if(error instanceof Error && error.message === "TokenExpiredError: jwt expired") {
      return res.status(299).json({
        redirectUrl: `${process.env.CLIENT_BASE_URL}/logout`,
        message: "Session expired, redirecting to logout page",
      });
    }
    return res.status(401).json({ message: 'Unauthorized' });
  }
};

export default authenticate;