import jwt from "jsonwebtoken";

const ACCESS_TOKEN_EXPIRY = "1d";

export const getSecret = (key) => {
  const secret = process.env[key];

  if (!secret || secret.length < 32) {
    throw new Error(`${key} must be set to a secret with at least 32 characters.`);
  }

  return secret;
};

export const createAccessToken = (user) =>
  jwt.sign(
    {
      name: user.name,
      emailId: user.emailId,
      className: user.className,
    },
    getSecret("JWT_SECRET"),
    {
      subject: user.id,
      expiresIn: ACCESS_TOKEN_EXPIRY,
      algorithm: "HS256",
    }
  );


