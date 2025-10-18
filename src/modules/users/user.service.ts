// user.service.ts

import { Request } from "express";
import { HydratedDocument } from "mongoose";
import userModel, { TUser, GenderType } from "../../DB/model/user.model";
import postModel, { IPost } from "../../DB/model/post.model"; 
import { DbRepository } from "../../DB/repositories/db.repository";
import { signUpSchema } from "./user.validation";
import { z } from "zod";
import { AppError } from "../../utils/classError";
import { Hash, Compare } from "../../utils/hash";
import { generateAccessToken, generateRefreshToken } from "../../utils/token";
import { uploadLargeFile, StorageEnum, deleteFile } from "../../utils/s3.config";
import RevokeTokenModel from "../../DB/model/revokeToken.model";

type SignUpSchemaType = z.infer<typeof signUpSchema>;

class UserService {
  private _userModel = new DbRepository<TUser>(userModel);
  private _postModel = new DbRepository<IPost>(postModel);

  // ===== Upload Single Image =====
  uploadImage = async (req: Request) => {
    if (!req.file) throw new AppError("No file uploaded", 400);

    const uploadResult = await uploadLargeFile({
      file: req.file,
      path: `users/${(req.user as any)?._id}`,
      storeType: StorageEnum.cloud,
    });

    const key = typeof uploadResult === "string" ? uploadResult : (uploadResult.Key as string);
    return { message: "success", key };
  };

  // ===== Upload Multiple Files =====
  uploadMultipleFiles = async (req: Request) => {
    if (!req.files || (req.files as Express.Multer.File[]).length === 0)
      throw new AppError("No files uploaded", 400);

    const files = req.files as Express.Multer.File[];
    const uploadedKeys: string[] = [];

    for (const file of files) {
      const uploadResult = await uploadLargeFile({
        file,
        path: `users/${(req.user as any)?._id}`,
        storeType: StorageEnum.cloud,
      });

      const key = typeof uploadResult === "string" ? uploadResult : (uploadResult.Key as string);
      uploadedKeys.push(key);
    }

    return { message: "success", keys: uploadedKeys };
  };

  // ===== SignUp =====
  signUp = async (req: Request) => {
    const { name, email, password, cPassword, age, address, phone, gender }: SignUpSchemaType & { age: number; address?: string; phone?: string; gender?: string } = req.body;

    if (password !== cPassword) throw new AppError("Passwords do not match", 400);

    const existingUser = await this._userModel.findOne({ email });
    if (existingUser) throw new AppError("Email already exists", 400);

    const [fName, lName] = name.split(" ");
    const hashedPassword = await Hash(password);

    const user: HydratedDocument<TUser> = await this._userModel.create({
      fName: fName || "",
      lName: lName || "",
      email,
      password: hashedPassword,
      age,
      address: address ?? "",
      phone: phone ?? "",
      gender: (gender as GenderType) || GenderType.other,
    });

    return { message: "success", user };
  };

  // ===== SignIn =====
  signIn = async (req: Request) => {
    const { email, password }: { email: string; password: string } = req.body;

    const user = await this._userModel.findOne({ email });
    if (!user) throw new AppError("Invalid email or password", 400);

    const isMatch = await Compare(password, user.password);
    if (!isMatch) throw new AppError("Invalid email or password", 400);

    const accessToken = generateAccessToken({ id: (user._id as any).toString() });
    const refreshToken = generateRefreshToken({ id: (user._id as any).toString() });

    return { message: "success", accessToken, refreshToken };
  };

  // ===== Logout =====
  logout = async (req: Request) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(" ")[1];
    if (!token) throw new AppError("Token not provided", 401);

    await RevokeTokenModel.create({ token });
    return { message: "Logged out successfully" };
  };

  // ===== Get Me =====
  getMe = async (req: Request) => {
    const userId = (req.user as any)?._id;
    if (!userId) throw new AppError("User not authenticated", 401);

    const user = await this._userModel.findOne({ _id: userId });
    if (!user) throw new AppError("User not found", 404);

    return { message: "success", user };
  };

  // ===== Freeze Account =====
  freezeAccount = async (req: Request) => {
    const { userId } = req.params;
    const targetId = userId || (req.user as any)?._id;

    if (!targetId) throw new AppError("User ID is required", 400);
    if (userId && (req.user as any)?.role !== "admin") throw new AppError("Unauthorized", 401);

    const user = await this._userModel.update(targetId, {
      deletedAt: new Date(),
      deletedBy: (req.user as any)?._id,
      changeCredentials: new Date(),
    });

    if (!user) throw new AppError("User not found", 404);
    return { message: "Account freezed successfully" };
  };

  // ===== Update User Profile Image =====
  updateUserProfileImage = async (req: Request) => {
    const userId = (req.user as any)?._id;
    if (!userId) throw new AppError("User not authenticated", 401);
    if (!req.file) throw new AppError("No file uploaded", 400);

    const user = await this._userModel.findOne({ _id: userId });
    if (!user) throw new AppError("User not found", 404);

    if (user.profileImage) await deleteFile({ Key: user.profileImage });

    const uploadResult = await uploadLargeFile({
      file: req.file,
      path: `users/${userId}`,
      storeType: StorageEnum.cloud,
    });

    const key = typeof uploadResult === "string" ? uploadResult : (uploadResult.Key as string);
    await this._userModel.update(userId, { profileImage: key });

    return { message: "Profile image updated successfully", key };
  };

  // ===== Admin Dashboard =====
  dashBoard = async (req: Request) => {
    const results = await Promise.allSettled([
      this._userModel.findAll({}),
      this._postModel.findAll({})
    ]);

    const users = results[0].status === "fulfilled" ? results[0].value : [];
    const posts = results[1].status === "fulfilled" ? results[1].value : [];

    return { message: "success", results: { users, posts } };
  };

  // ===== Update Role =====
  updateRole = async (req: Request) => {
    const { userId } = req.params;
    const { role: newRole } = req.body;

    const user = await userModel.findOneAndUpdate(
      { _id: userId },
      { role: newRole },
      { new: true }
    );

    if (!user) throw new AppError("User not found", 404);
    return { message: "success", user };
  };

  // ===== GraphQL: Get One User by ID =====
  getUserById = async (id: string) => {
    const user = await this._userModel.findOne({ _id: id });
    if (!user) throw new AppError("User not found", 404);
    return {
      id: (user._id as any).toString(),
      username: `${user.fName} ${user.lName}`,
      email: user.email,
    };
  };

  // ===== GraphQL: Get All Users =====
  getAllUsers = async () => {
    const users = await this._userModel.findAll({});
    return users.map(user => ({
      id: (user._id as any).toString(),
      username: `${user.fName} ${user.lName}`,
      email: user.email,
    }));
  };
}

export default new UserService();
