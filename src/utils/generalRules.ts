import mongoose from "mongoose";
import { z } from "zod";

export const generalRules = {
  id: z.string().refine((value) => {
    return mongoose.Types.ObjectId.isValid(value);
  }, { message: "Invalid user id" }),
  
  email: z.string().email(),

  password: z.string().regex(
    /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/,
    "Password must contain at least 1 digit, 1 lowercase, 1 uppercase, and be 8+ chars"
  ),

  otp: z.string().regex(/^[0-9]{6}$/),

  file: z.object({
    fieldname: z.string(),
    originalname: z.string(),
    encoding: z.string(),
    mimetype: z.string(),
    buffer: z.instanceof(Buffer).optional(),
    path: z.string().optional(),
    size: z.number(),
  }),
};
