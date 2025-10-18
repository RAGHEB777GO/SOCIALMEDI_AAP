import mongoose, { Schema, model, models, Types } from "mongoose";

export interface IFriendRequest {
  createdBy: Types.ObjectId;
  sendTo: Types.ObjectId;
  acceptedAt?: Date;
  deletedAt?: Date;
}

const friendRequestSchema = new Schema<IFriendRequest>(
  {
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    sendTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    acceptedAt: { type: Date },
    deletedAt: { type: Date }
  },
  {
    timestamps: true,
    strictQuery: true,
  }
);

friendRequestSchema.pre(["findOne", "find", "findOneAndUpdate"], async function (next) {
  const { paranoid, ...rest } = this.getQuery();
  if (paranoid === false) {
    this.setQuery({ ...rest, deletedAt: { $exists: true } });
  } else {
    this.setQuery({ ...rest, deletedAt: { $exists: false } });
  }
  next();
});

const FriendRequest = models.FriendRequest || model<IFriendRequest>("FriendRequest", friendRequestSchema);
export default FriendRequest;
