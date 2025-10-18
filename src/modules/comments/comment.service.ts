import mongoose from "mongoose";
import { IComment } from "../../DB/model/comment.model";
import CommentRepository from "../../DB/repositories/comment.repository";
import { AppError } from "../../utils/classError";
import { FileService } from "../../utils/fileService";

export class CommentService {
  constructor(private commentRepository: CommentRepository) {}

  // 🟢 Create a new comment
  async createComment({
    body,
    files,
    userId,
  }: {
    body: any;
    files?: Express.Multer.File[];
    userId: string;
  }): Promise<IComment> {
    const { content, postId, tags } = body;

    if (!content || !postId) {
      throw new AppError("Content and Post ID are required", 400);
    }

    let uploadedFiles: string[] = [];

    // Upload attachments if provided
    if (files && files.length > 0) {
      const uploaded = await FileService.uploadFile({
        path: "comments",
        files,
      });
      uploadedFiles = uploaded.map((f: any) => f.url);
    }

    // Create the comment
    return await this.commentRepository.create({
      content,
      postId: new mongoose.Types.ObjectId(postId),
      createdBy: new mongoose.Types.ObjectId(userId),
      tags,
      attachments: uploadedFiles,
    });
  }

  // 🟢 Get a single comment by ID
  async getCommentById(id: string): Promise<IComment | null> {
    const comment = await this.commentRepository.findById(id);
    if (!comment) throw new AppError("Comment not found", 404);
    return comment;
  }

  // 🟢 Get all comments
  async getAllComments(): Promise<IComment[]> {
    return await this.commentRepository.findAll();
  }
}

// ✅ Export a ready-to-use instance
import commentModel from "../../DB/model/comment.model";
export const commentService = new CommentService(
  new CommentRepository(commentModel)
);
