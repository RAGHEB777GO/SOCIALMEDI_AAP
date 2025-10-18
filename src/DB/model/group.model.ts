// src/DB/model/group.model.ts
import { Schema, model, Document, Types } from "mongoose";

export interface IGroup extends Document {
  name: string;
  description?: string;
  members: Types.ObjectId[]; // array of user IDs
  createdAt: Date;
  updatedAt: Date;
}

const groupSchema = new Schema<IGroup>(
  {
    name: { type: String, required: true },
    description: { type: String, default: "" },
    members: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

const groupModel = model<IGroup>("Group", groupSchema);

export default groupModel;
