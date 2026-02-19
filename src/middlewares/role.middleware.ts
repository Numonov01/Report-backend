import { NextFunction, Request, Response } from "express";
import { AppRole } from "../types/auth";

export const roleMiddleware = (allowedRoles: AppRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden: role not allowed" });
    }

    next();
  };
};
