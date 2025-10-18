import { z } from "zod";

// ===== Sign Up Schema =====
export const signUpSchema = z
  .object({
    name: z.string().min(2).max(100).trim(),
    email: z.string().email({ message: "Invalid email format" }),
    password: z
      .string()
      .regex(
        /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/,
        "Password must contain at least 8 characters, including uppercase, lowercase, and number"
      ),
    cPassword: z.string(),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.cPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["cPassword"],
        message: "Passwords do not match",
      });
    }
  });

// ===== Sign In Schema =====
export const signInSchema = z.object({
  email: z.string().email({ message: "Invalid email format" }),
  password: z.string().min(8, { message: "Password must be at least 8 characters" }),
});

// ===== Freeze Account Schema =====
export const freezeSchema = z.object({
  userId: z.string().optional(), 
});

// ===== Update Email Schema =====
export const updateEmailSchema = z.object({
  newEmail: z.string().email({ message: "Invalid email format" }),
  password: z.string(),
});

// ===== Update Password Schema =====
export const updatePasswordSchema = z.object({
  oldPassword: z.string(),
  newPassword: z
    .string()
    .regex(
      /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/,
      "Password must contain at least 8 characters, including uppercase, lowercase, and number"
    ),
  cNewPassword: z.string(),
}).superRefine((data, ctx) => {
  if (data.newPassword !== data.cNewPassword) {
    ctx.addIssue({
      code: "custom",
      path: ["cNewPassword"],
      message: "Passwords do not match",
    });
  }
});
