import bcrypt from "bcryptjs";
import { Buffer } from "node:buffer";

const SALT_ROUNDS = 12;

export const hashPassword = (password) => bcrypt.hash(password, SALT_ROUNDS);

export const comparePassword = (password, passwordHash) =>
  bcrypt.compare(password, passwordHash);

export const isPasswordWithinBcryptLimit = (password) =>
  Buffer.byteLength(password, "utf8") <= 72;
