import mongoose, { Schema, Document } from "mongoose";

export interface IComment extends Document {
  content: string;
  postId: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  tags?: string[];
  attachments?: string[];
}

const commentSchema = new Schema<IComment>(
  {
    content: { type: String, required: true },
    postId: { type: Schema.Types.ObjectId, ref: "Post", required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    tags: [{ type: String }],
    attachments: [{ type: String }],
  },
  { timestamps: true }
);

const commentModel = mongoose.model<IComment>("Comment", commentSchema);
export default commentModel;
