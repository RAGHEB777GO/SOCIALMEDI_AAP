import { AppError } from "../../utils/classError";
import { v4 as uuidv4 } from "uuid";
import { Types, UpdateQuery, Model } from "mongoose";
import { uploadFiles, deleteFiles } from "../../utils/s3.config";
import postModel, { IPost } from "../../DB/model/post.model";
import userModel from "../../DB/model/user.model";

export enum AvailabilityEnum {
  PUBLIC = "public",
  PRIVATE = "private",
  FRIENDS = "friends",
}

export enum ActionEnum {
  LIKE = "like",
  UNLIKE = "unlike",
}

class PostService {
  private _postModel: Model<IPost> = postModel;
  private _userModel = userModel;

  // ✅ Get all posts
  getAllPosts = async () => {
    const posts = await this._postModel
      .find({})
      .populate("createdBy", "username email")
      .exec();
    return posts;
  };

  // ✅ Get one post by ID
  getOnePost = async (postId: string) => {
    const post = await this._postModel
      .findById(postId)
      .populate("createdBy", "username email")
      .exec();

    if (!post) throw new AppError("Post not found", 404);
    return post;
  };

  // ✅ Create post
  createPost = async ({
    body,
    files,
    user,
  }: {
    body: any;
    files?: Express.Multer.File[];
    user?: { _id: string };
  }) => {
    if (
      body?.tags?.length &&
      (await this._userModel.find({ _id: { $in: body?.tags } })).length !==
        body?.tags.length
    ) {
      throw new AppError("Invalid user id", 400);
    }

    const assetFolderId = uuidv4();
    let attachments: string[] = [];

    if (files?.length) {
      attachments = await uploadFiles({
        files,
        path: `users/${user?._id}/posts/${assetFolderId}`,
      });
    }

    const createdBy = user?._id ? new Types.ObjectId(user._id) : undefined;

    const postDoc = new this._postModel({
      ...body,
      attachments,
      assetFolderId,
      createdBy,
    });

    const post = await postDoc.save();

    if (!post && attachments.length) {
      await deleteFiles({ urls: attachments });
      throw new AppError("Failed to create post", 500);
    }

    return post;
  };

  // ✅ Update post
  updatePost = async (postId: string, body: any, userId: string) => {
    const postDoc = await this._postModel.findById(postId).exec();
    if (!postDoc) throw new AppError("Post not found", 404);

    if (postDoc.createdBy.toString() !== userId) {
      throw new AppError("You cannot update this post", 403);
    }

    if (body.content) postDoc.content = body.content;
    if (body.allowComment !== undefined)
      postDoc.allowComment = body.allowComment;
    if (body.availability) postDoc.availability = body.availability;
    if (body.tags) postDoc.tags = body.tags;

    if (body.files?.length) {
      await deleteFiles({ urls: postDoc.attachments || [] });
      postDoc.attachments = await uploadFiles({
        files: body.files as Express.Multer.File[],
        path: `users/${userId}/posts/${postDoc.assetFolderId}`,
      });
    }

    const updated = await postDoc.save();
    return updated;
  };

  // ✅ Like post
  likePost = async (postId: string, userId: string, friends: string[] = []) => {
    const updateQuery: UpdateQuery<IPost> = { $addToSet: { likes: userId } };

    const post = await this._postModel
      .findOneAndUpdate(
        {
          _id: postId,
          $or: [
            { availability: AvailabilityEnum.PUBLIC },
            { availability: AvailabilityEnum.PRIVATE, createdBy: userId },
            {
              availability: AvailabilityEnum.FRIENDS,
              createdBy: { $in: [...friends, userId] },
            },
          ],
        },
        updateQuery,
        { new: true }
      )
      .exec();

    if (!post) throw new AppError("Failed to like post", 404);

    return post;
  };

  // ✅ Unlike post
  unlikePost = async (
    postId: string,
    userId: string,
    friends: string[] = []
  ) => {
    const updateQuery: UpdateQuery<IPost> = { $pull: { likes: userId } };

    const post = await this._postModel
      .findOneAndUpdate(
        {
          _id: postId,
          $or: [
            { availability: AvailabilityEnum.PUBLIC },
            { availability: AvailabilityEnum.PRIVATE, createdBy: userId },
            {
              availability: AvailabilityEnum.FRIENDS,
              createdBy: { $in: [...friends, userId] },
            },
          ],
        },
        updateQuery,
        { new: true }
      )
      .exec();

    if (!post) throw new AppError("Failed to unlike post", 404);

    return post;
  };
}

export default new PostService();
