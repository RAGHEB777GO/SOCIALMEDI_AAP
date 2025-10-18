import { RoleType } from "../DB/model/user.model";
import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/classError";

export const Authorization = ({ accessRoles }: { accessRoles: RoleType[] }) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError("Unauthorized: User not authenticated", 401));
    }

    if (!accessRoles.includes(req.user.role)) {
      return next(new AppError("Unauthorized: Insufficient role", 401));
    }

    next();
  };
};
