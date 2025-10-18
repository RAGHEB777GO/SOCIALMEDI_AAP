import { Model, Types } from "mongoose";
import { DbRepository } from "./db.repository";
import { IChat } from "../model/chat.model";

export class ChatRepository extends DbRepository<IChat> {
  constructor(protected model: Model<IChat>) { 
    super(model);
  }


  async getUserChats(userId: string) {
    return this.model
      .find({ participants: new Types.ObjectId(userId) })
      .populate("participants", "username email")
      .populate("messages.createdBy", "username email")
      .sort({ updatedAt: -1 });
  }

  
  async getChatByRoom(roomId: string) {
    return this.model
      .findOne({ roomId })
      .populate("participants", "username email")
      .populate("messages.createdBy", "username email");
  }
}
