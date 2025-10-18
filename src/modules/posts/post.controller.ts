import { Request, Response, NextFunction } from "express";
import PostService from "./post.service";
import { AppError } from "../../utils/classError";

interface IUser {
  _id: string;
  role?: string;
  friends?: string[];
}

export default class PostController {
  static createPost = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.user as IUser;
      if (!user?._id) throw new AppError("User not authenticated", 401);

      const post = await PostService.createPost({
        body: req.body,
        files: req.files as Express.Multer.File[],
        user: { _id: user._id },
      });

      return res.status(201).json({ message: "success", post });
    } catch (err) {
      next(err);
    }
  };

  static updatePost = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.user as IUser;
      if (!user?._id) throw new AppError("User not authenticated", 401);

      const postId = req.params.postId;
      if (!postId) throw new AppError("Post ID is required", 400);

      const updatedPost = await PostService.updatePost(postId, req.body, user._id);

      return res.status(200).json({ message: "Post updated", post: updatedPost });
    } catch (err) {
      next(err);
    }
  };

  static likePost = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.user as IUser;
      if (!user?._id) throw new AppError("User not authenticated", 401);

      const postId = req.params.postId;
      if (!postId) throw new AppError("Post ID is required", 400);

      const post = await PostService.likePost(postId, user._id, user.friends || []);
      return res.status(201).json({ message: "liked", post });
    } catch (err) {
      next(err);
    }
  };

  static unlikePost = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.user as IUser;
      if (!user?._id) throw new AppError("User not authenticated", 401);

      const postId = req.params.postId;
      if (!postId) throw new AppError("Post ID is required", 400);

      const post = await PostService.unlikePost(postId, user._id, user.friends || []);
      return res.status(201).json({ message: "unliked", post });
    } catch (err) {
      next(err);
    }
  };
}
