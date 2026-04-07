import bcrypt from "bcryptjs";
import env from "../config/env.js";

export const hashPassword = async (password) => {
  try {
    const saltRounds = parseInt(env.BCRYPT_SALT_ROUNDS) || 10;
    return await bcrypt.hash(password, saltRounds);
  } catch (error) {
    console.error("Password hashing error:", error.message);
    throw new Error("Failed to hash password");
  }
};
