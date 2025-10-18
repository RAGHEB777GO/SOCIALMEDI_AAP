import { compare, hash } from "bcrypt";

// ===== Hash password =====
export const Hash = async (plainText: string, saltRound: number = Number(process.env.SALT_ROUNDS)) => {
  return await hash(plainText, saltRound);
};

// ===== Compare password =====
export const Compare = async (plainText: string, cipherText: string) => {
  return await compare(plainText, cipherText);
};
