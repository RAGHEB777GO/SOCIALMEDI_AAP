import { z } from "zod";

export const sendMessageSchema = z.object({
  senderId: z.string().min(1, "Sender ID is required"),
  receiverId: z.string().min(1, "Receiver ID is required"),
  message: z.string().min(1, "Message content is required"),
});

export const getChatSchema = z.object({
  user1: z.string().min(1, "User 1 ID is required"),
  user2: z.string().min(1, "User 2 ID is required"),
});
