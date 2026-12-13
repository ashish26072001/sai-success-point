import {
  authenticate,
  createAccount,
  listUsers as getUsers,
  sendPasswordReset,
  updatePassword,
} from "../models/User.js";
import { isPasswordWithinBcryptLimit } from "../utils/password.js";

const isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;

export const signup = async (req, res) => {
  const { name, emailId, className, password } = req.body ?? {};

  if (
    !isNonEmptyString(name) ||
    !isNonEmptyString(emailId) ||
    !isNonEmptyString(className) ||
    typeof password !== "string"
  ) {
    return res.status(400).json({
      message: "name, emailId, className, and password are required.",
    });
  }

  if (password.length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters." });
  }

  if (!isPasswordWithinBcryptLimit(password)) {
    return res.status(400).json({ message: "Password must not exceed 72 UTF-8 bytes." });
  }

  let account;
  try {
    account = await createAccount({ name, emailId, className, password });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.emailId) {
      return res.status(409).json({
        message: "This email is already registered. Please sign in instead.",
      });
    }

    throw error;
  }

  return res.status(201).json({
    message: "Account created successfully.",
    ...account,
  });
};

export const signin = async (req, res) => {
  const { emailId, password } = req.body ?? {};

  if (!isNonEmptyString(emailId) || typeof password !== "string") {
    return res.status(400).json({ message: "emailId and password are required." });
  }

  if (!isPasswordWithinBcryptLimit(password)) {
    return res.status(400).json({ message: "Password must not exceed 72 UTF-8 bytes." });
  }

  const account = await authenticate({ emailId, password });
  if (!account) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  return res.status(200).json({
    message: "Signed in successfully.",
    ...account,
  });
};

export const listUsers = async (req, res) => {
  const page = Number(req.query.page ?? 1);
  const pageSize = Number(req.query.pageSize ?? 10);
  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(pageSize) ||
    pageSize < 1 ||
    pageSize > 100
  ) {
    return res.status(400).json({
      message: "page must be a positive integer and pageSize must be between 1 and 100.",
    });
  }

  const { users, totalUsers } = await getUsers({ page, pageSize });
  return res.status(200).json({
    users,
    totalUsers,
    page,
    pageSize,
    totalPages: Math.ceil(totalUsers / pageSize),
  });
};

export const forgotPassword = async (req, res) => {
  const { emailId } = req.body ?? {};
  if (!isNonEmptyString(emailId)) {
    return res.status(400).json({ message: "A valid emailId is required." });
  }

  await sendPasswordReset(emailId);
  return res.status(200).json({
    message: "If an account exists for that email, a 4-digit reset code has been emailed.",
  });
};

export const resetPassword = async (req, res) => {
  const { emailId, otp, newPassword } = req.body ?? {};
  if (
    !isNonEmptyString(emailId) ||
    typeof otp !== "string" ||
    typeof newPassword !== "string"
  ) {
    return res.status(400).json({ message: "emailId, otp, and newPassword are required." });
  }

  if (!/^\d{4}$/.test(otp)) {
    return res.status(400).json({ message: "OTP must be a 4-digit code." });
  }

  if (newPassword.length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters." });
  }

  if (!isPasswordWithinBcryptLimit(newPassword)) {
    return res.status(400).json({ message: "Password must not exceed 72 UTF-8 bytes." });
  }

  const updated = await updatePassword({ emailId, otp, newPassword });
  if (!updated) {
    return res.status(400).json({
      message: "The OTP is invalid, expired, or has too many attempts.",
    });
  }

  return res.status(200).json({ message: "Password reset successfully." });
};
