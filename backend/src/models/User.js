import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { Buffer } from "node:buffer";
import nodemailer from "nodemailer";
import User from "../schemas/UserSchema.js";
import { comparePassword, hashPassword } from "../utils/password.js";
import { createAccessToken, getSecret } from "../utils/jwt.js";

const RESET_OTP_EXPIRY_MS = 10 * 60 * 1000;
const MAX_RESET_OTP_ATTEMPTS = 5;

const normalizeEmail = (emailId) => emailId.trim().toLowerCase();
const createResetOtp = () => randomInt(0, 10000).toString().padStart(4, "0");
const hashResetOtp = (otp) =>
  createHmac("sha256", getSecret("JWT_RESET_SECRET")).update(otp).digest();

const isResetOtpMatch = (otp, storedHash) => {
  const expectedHash = hashResetOtp(otp);
  const actualHash = Buffer.from(storedHash, "hex");
  return actualHash.length === expectedHash.length && timingSafeEqual(actualHash, expectedHash);
};

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  emailId: user.emailId,
  className: user.className,
});

const getMailer = () => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM } = process.env;
  const missingConfig = [
    ["SMTP_HOST", SMTP_HOST],
    ["SMTP_PORT", SMTP_PORT],
    ["SMTP_USER", SMTP_USER],
    ["SMTP_PASSWORD", SMTP_PASSWORD],
    ["SMTP_FROM", SMTP_FROM],
  ]
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missingConfig.length > 0) {
    const error = new Error(`Missing email configuration: ${missingConfig.join(", ")}`);
    error.status = 503;
    throw error;
  }

  const port = Number(SMTP_PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    const error = new Error("SMTP_PORT must be a valid port number.");
    error.status = 503;
    throw error;
  }

  return {
    from: SMTP_FROM,
    transporter: nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      requireTLS: port !== 465,
      auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
    }),
  };
};

const createTokenResponse = async (user) => {
  const token = createAccessToken(user);
  user.accessToken = token;
  await user.save();

  return { token, user: publicUser(user) };
};

export const createAccount = async (account) => {
  const user = await User.create({
    ...account,
    emailId: normalizeEmail(account.emailId),
  });

  return createTokenResponse(user);
};

export const authenticate = async ({ emailId, password }) => {
  const user = await User.findOne({ emailId: normalizeEmail(emailId) }).select("+password");
  if (!user || !(await comparePassword(password, user.password))) return null;

  user.lastLoginAt = new Date();
  return createTokenResponse(user);
};

export const listUsers = async ({ page, pageSize }) => {
  const [users, totalUsers] = await Promise.all([
    User.aggregate([
      {
        $addFields: {
          lastActivityAt: { $ifNull: ["$lastLoginAt", "$createdAt"] },
        },
      },
      { $sort: { lastActivityAt: -1, _id: -1 } },
      { $skip: (page - 1) * pageSize },
      { $limit: pageSize },
      {
        $project: {
          name: 1,
          emailId: 1,
          className: 1,
          createdAt: 1,
          lastLoginAt: 1,
          lastActivityAt: 1,
        },
      },
    ]),
    User.countDocuments(),
  ]);

  return {
    users: users.map((user) => ({
      id: user._id.toString(),
      name: user.name,
      emailId: user.emailId,
      className: user.className,
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt,
      lastActivityAt: user.lastActivityAt,
    })),
    totalUsers,
  };
};

export const sendPasswordReset = async (emailId) => {
  const { from, transporter } = getMailer();
  const user = await User.findOne({ emailId: normalizeEmail(emailId) });
  if (!user) return;

  const otp = createResetOtp();
  user.passwordResetOtpHash = hashResetOtp(otp).toString("hex");
  user.passwordResetOtpExpiresAt = new Date(Date.now() + RESET_OTP_EXPIRY_MS);
  user.passwordResetOtpAttempts = 0;
  await user.save();

  try {
    await transporter.sendMail({
      from,
      to: user.emailId,
      subject: "Your password reset code",
      text: `Your password reset code is ${otp}. It expires in 10 minutes.`,
      html: `<p>Your password reset code is <strong>${otp}</strong>.</p><p>It expires in 10 minutes.</p>`,
    });
  } catch (error) {
    user.passwordResetOtpHash = undefined;
    user.passwordResetOtpExpiresAt = undefined;
    user.passwordResetOtpAttempts = undefined;
    await user.save();
    console.error("Password reset email could not be sent:", error);
    error.status = 503;
    throw error;
  }
};

export const updatePassword = async ({ emailId, otp, newPassword }) => {
  const user = await User.findOne({
    emailId: normalizeEmail(emailId),
    passwordResetOtpExpiresAt: { $gt: new Date() },
    passwordResetOtpAttempts: { $lt: MAX_RESET_OTP_ATTEMPTS },
  }).select("+passwordResetOtpHash +passwordResetOtpAttempts");

  if (!user || !user.passwordResetOtpHash) return false;

  const resetOtpFilter = {
    _id: user._id,
    passwordResetOtpHash: user.passwordResetOtpHash,
    passwordResetOtpExpiresAt: { $gt: new Date() },
    passwordResetOtpAttempts: { $lt: MAX_RESET_OTP_ATTEMPTS },
  };

  if (!isResetOtpMatch(otp, user.passwordResetOtpHash)) {
    await User.updateOne(resetOtpFilter, { $inc: { passwordResetOtpAttempts: 1 } });
    return false;
  }

  const result = await User.updateOne(resetOtpFilter, {
    $set: { password: await hashPassword(newPassword) },
    $unset: {
      accessToken: "",
      passwordResetOtpHash: "",
      passwordResetOtpExpiresAt: "",
      passwordResetOtpAttempts: "",
    }
  });

  return result.modifiedCount === 1;
};
