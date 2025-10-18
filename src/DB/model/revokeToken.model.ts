import mongoose, { Schema, Document } from "mongoose";

export interface IRevokeToken extends Document {
  token: string;
  createdAt: Date;
}

const revokeTokenSchema = new Schema<IRevokeToken>({
  token: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now },
});

const RevokeTokenModel = mongoose.model<IRevokeToken>("RevokeToken", revokeTokenSchema);
export default RevokeTokenModel;
