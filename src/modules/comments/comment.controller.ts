import { Request, Response, NextFunction } from "express";
import { commentService } from "./comment.service";
import { AppError } from "../../utils/classError";

export class CommentController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?._id;
      if (!userId) {
        throw new AppError("User not authenticated", 401);
      }

    
      const comment = await commentService.createComment({
        body: req.body,
        files: req.files as Express.Multer.File[],
        userId: userId.toString(),
      });


      res.status(201).json({
        status: "success",
        message: "Comment created successfully",
        data: comment,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const commentController = new CommentController();
