import { Schema, model, models, Types } from "mongoose";

export enum AllowCommentEnum {
  allow = "allow",
  deny = "deny",
}

export enum AvailabilityEnum {
  public = "public",
  private = "private",
  friends = "friends",
}

export interface IPost {
  content?: string;
  attachments?: string[];
  assetFolderId?: string;
  createdBy: Types.ObjectId;
  tags: Types.ObjectId[];
  likes: Types.ObjectId[];
  allowComment: AllowCommentEnum;
  availability: AvailabilityEnum;
  deletedAt?: Date;
  deletedBy?: Types.ObjectId;
  restoredAt?: Date;
  restoredBy?: Types.ObjectId;
}

const postSchema = new Schema<IPost>(
  {
    content: {
      type: String,
      minlength: 5,
      maxlength: 10000,
      required: function () {
        return !this.attachments?.length;
      },
    },
    attachments: [String],
    assetFolderId: String,
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    tags: [{ type: Schema.Types.ObjectId, ref: "User" }],
    likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
    allowComment: {
      type: String,
      enum: Object.values(AllowCommentEnum),
      default: AllowCommentEnum.allow,
    },
    availability: {
      type: String,
      enum: Object.values(AvailabilityEnum),
      default: AvailabilityEnum.public,
    },
    deletedAt: { type: Date },
    deletedBy: { type: Schema.Types.ObjectId, ref: "User" },
    restoredAt: { type: Date },
    restoredBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
    strictQuery: true,
  }
);

postSchema.pre(["findOne", "find"], function (next) {
  const query = this.getQuery();
  const { paranoid, ...rest } = query;

  if (paranoid === false) {
    this.setQuery({ ...rest });
  } else {
    this.setQuery({ ...rest, deletedAt: { $exists: false } });
  }

  next();
});

const postModel = models.Post || model<IPost>("Post", postSchema);
export default postModel;
