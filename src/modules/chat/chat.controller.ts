import { Request, Response, NextFunction } from "express";
import ChatService from "./chat.service";

export class ChatController {
  
  static async sendMessage(req: Request, res: Response, next: NextFunction) {
    try {
      const senderId = req.body.senderId as string;
      const receiverId = req.body.receiverId as string;
      const message = req.body.message as string;

      
      if (!senderId || !receiverId || !message) {
        return res.status(400).json({
          error: "senderId, receiverId and message are required ⚠️",
        });
      }

      const chatMessage = await ChatService.sendMessage(senderId, receiverId, message);
      res.status(201).json({
        message: "Message sent successfully 💬",
        data: chatMessage,
      });
    } catch (err) {
      next(err);
    }
  }

  
  static async getChat(req: Request, res: Response, next: NextFunction) {
    try {
      const user1 = req.params.user1 as string;
      const user2 = req.params.user2 as string;

      if (!user1 || !user2) {
        return res.status(400).json({
          error: "user1 and user2 are required ⚠️",
        });
      }

      const chat = await ChatService.getChat(user1, user2);
      res.status(200).json({
        message: "Chat fetched successfully 📥",
        data: chat,
      });
    } catch (err) {
      next(err);
    }
  }
}
