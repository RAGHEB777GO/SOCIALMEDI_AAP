import ChatModel from "../../DB/model/chat.model";
import { io } from "../../utils/socketInstance";

class ChatService {
  
  static async sendMessage(senderId: string, receiverId: string, message: string) {
    const newMessage = await ChatModel.create({ senderId, receiverId, message });

    
    io.to(receiverId).emit("receiveMessage", newMessage);

    return newMessage;
  }

  
  static async getChat(user1: string, user2: string) {
    const messages = await ChatModel.find({
      $or: [
        { senderId: user1, receiverId: user2 },
        { senderId: user2, receiverId: user1 },
      ],
    }).sort({ createdAt: 1 });
    return messages;
  }
}

export default ChatService;
