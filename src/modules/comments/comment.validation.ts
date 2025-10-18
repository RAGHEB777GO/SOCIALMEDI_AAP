import { z } from "zod";

export const createCommentSchema = z.object({
  body: z.object({
    content: z.string().min(1, "Content is required"),
    postId: z.string().min(1, "Post ID is required"),
    tags: z.array(z.string()).optional(),
  }),
});
