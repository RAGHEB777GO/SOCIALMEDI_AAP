import { Router, Request, Response, NextFunction } from "express";
import UserService from "./user.service";
import { Validation } from "../../middleware/validation";
import { signUpSchema, freezeSchema, signInSchema } from "./user.validation";
import { authenticate } from "../../middleware/Authentication";
import { AppError } from "../../utils/classError";
import RevokeTokenModel from "../../DB/model/revokeToken.model";
import jwt from "jsonwebtoken";
import multer from "multer";
import { Authorization } from "../../middleware/Authorization";
import { RoleType } from "../../DB/model/user.model";

const userRouter = Router();

// ===== Multer config =====
const storage = multer.memoryStorage();
const upload = multer({ storage });

// ===== Signup route =====
userRouter.post(
  "/signUp",
  Validation({ body: signUpSchema }),
  UserService.signUp.bind(UserService)
);

// ===== Signin route =====
userRouter.post(
  "/signIn",
  Validation({ body: signInSchema }),
  UserService.signIn.bind(UserService)
);

// ===== Logout =====
userRouter.post("/logout", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(" ")[1];
    if (!token) return next(new AppError("Token not provided", 401));

    await RevokeTokenModel.create({ token });
    return res.status(200).json({ message: "Logged out successfully" });
  } catch (err) {
    next(err);
  }
});

// ===== Refresh Token =====
userRouter.post("/refresh-token", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return next(new AppError("Refresh token is required", 400));

    const secret = process.env.REFRESH_TOKEN_SECRET;
    if (!secret) return next(new AppError("REFRESH_TOKEN_SECRET is not set", 500));

    const decoded = jwt.verify(refreshToken, secret) as { id: string };

    const { generateAccessToken, generateRefreshToken } = require("../../utils/token");

    const newAccessToken = generateAccessToken({ id: decoded.id });
    const newRefreshToken = generateRefreshToken({ id: decoded.id });

    // Store the old refresh token in revoke list
    await RevokeTokenModel.create({ token: refreshToken });

    return res.status(200).json({
      message: "success",
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (err) {
    next(new AppError("Invalid or expired refresh token", 401));
  }
});

// ===== Upload Single Photo =====
userRouter.post(
  "/upload-photo",
  authenticate,
  upload.single("photo"),
  UserService.uploadImage.bind(UserService)
);

// ===== Update Profile Image =====
userRouter.put(
  "/profile-image",
  authenticate,
  upload.single("photo"),
  UserService.updateUserProfileImage.bind(UserService)
);

// ===== Freeze Account (self) =====
userRouter.patch(
  "/freeze",
  authenticate,
  UserService.freezeAccount.bind(UserService)
);

// ===== Freeze Account (admin with userId) =====
userRouter.patch(
  "/freeze/:userId",
  authenticate,
  Validation({ params: freezeSchema }),
  UserService.freezeAccount.bind(UserService)
);

// ===== Admin Dashboard =====
userRouter.get(
  "/dashboard",
  authenticate,
  Authorization({ accessRoles: [RoleType.admin] }),
  UserService.dashBoard.bind(UserService)
);

// ===== Get Logged-in User Data (me) =====
userRouter.get(
  "/me",
  authenticate,
  UserService.getMe.bind(UserService)
);

// ===== Update Role (admin only) =====
userRouter.patch(
  "/role/:userId",
  authenticate,
  Authorization({ accessRoles: [RoleType.admin] }),
  UserService.updateRole.bind(UserService)
);

export default userRouter;
