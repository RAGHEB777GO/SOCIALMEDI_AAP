import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "../utils/classError";
import RevokeTokenModel from "../DB/model/revokeToken.model";
import { RoleType } from "../DB/model/user.model"; 

interface JwtPayload {
  id: string;
  role?: RoleType; 
  iat: number;
  exp: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: {
        _id: string;
        role: RoleType;
      };
    }
  }
}

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next(new AppError("You are not logged in!", 401));
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      return next(new AppError("Token not provided", 401));
    }

    
    const isRevoked = await RevokeTokenModel.findOne({ token });
    if (isRevoked) {
      return next(
        new AppError("This token has been revoked. Please login again.", 401)
      );
    }

    const secret = process.env.ACCESS_TOKEN_SECRET;
    if (!secret) {
      return next(new AppError("ACCESS_TOKEN_SECRET is not set in .env", 500));
    }

    const decoded = jwt.verify(token, secret) as JwtPayload;

    if (!decoded || !decoded.id) {
      return next(new AppError("Invalid token payload", 401));
    }

    req.user = {
      _id: decoded.id,
      role: decoded.role || RoleType.user,
    };

    next();
  } catch (err) {
    return next(new AppError("Invalid or expired token", 401));
  }
};
