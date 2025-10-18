import { Model } from "mongoose";
import { IComment } from "../model/comment.model";

// 🔹 Base Repository with common database operations
export class DbRepository<T> {
  constructor(protected model: Model<T>) {}

  async create(data: Partial<T>): Promise<T> {
    return await this.model.create(data);
  }

  async findById(id: string): Promise<T | null> {
    return await this.model.findById(id);
  }

  async findAll(): Promise<T[]> {
    return await this.model.find();
  }

  async update(id: string, data: Partial<T>): Promise<T | null> {
    return await this.model.findByIdAndUpdate(id, data, { new: true });
  }

  async delete(id: string): Promise<T | null> {
    return await this.model.findByIdAndDelete(id);
  }
}

// 🔹 Comment Repository extending the base DbRepository
export default class CommentRepository extends DbRepository<IComment> {
  // Add comment-specific methods here if needed later
}
