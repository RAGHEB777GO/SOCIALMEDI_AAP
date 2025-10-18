import { z } from "zod";
import { AllowCommentEnum, AvailabilityEnum } from "../../DB/model/post.model";

export const createPostSchema = z.object({
  content: z.string().min(5).max(10000).optional(),
  attachments: z.array(
    z.object({
      filename: z.string().optional(),
      path: z.string().optional(),
      mimetype: z.string().optional(),
      size: z.number().optional(),
    })
  ).optional(),
  assetFolderId: z.string().optional(),
  allowComment: z.nativeEnum(AllowCommentEnum).default(AllowCommentEnum.allow).optional(),
  availability: z.nativeEnum(AvailabilityEnum).default(AvailabilityEnum.public).optional(),
  tags: z.array(z.string()).optional(),
}).superRefine((data, ctx) => {
  if (!data.content && (!data.attachments || data.attachments.length === 0)) {
    ctx.addIssue({
      code: "custom",
      path: ["content"],
      message: "content or attachments is required (at least one)",
    });
  }
});

export const updatePostSchema = z.object({
  content: z.string().min(5).max(10000).optional(),
  attachments: z.array(
    z.object({
      filename: z.string().optional(),
      path: z.string().optional(),
      mimetype: z.string().optional(),
      size: z.number().optional(),
    })
  ).optional(),
  allowComment: z.nativeEnum(AllowCommentEnum).optional(),
  availability: z.nativeEnum(AvailabilityEnum).optional(),
  tags: z.array(z.string()).optional(),
});
