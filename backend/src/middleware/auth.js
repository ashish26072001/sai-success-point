import jwt from "jsonwebtoken";
import User from "../schemas/UserSchema.js";
import { getSecret } from "../utils/jwt.js";

const getUploaderEmail = () =>
  (process.env.PDF_UPLOAD_ADMIN_EMAIL || "ashuboura016@gmail.com").trim().toLowerCase();

export const authenticateRequest = async (req, res, next) => {
  const authorization = req.get("authorization") || "";
  const [scheme, token] = authorization.split(" ");

  if (scheme?.toLowerCase() !== "bearer" || !token) {
    return res.status(401).json({ message: "A bearer access token is required." });
  }

  let claims;
  try {
    claims = jwt.verify(token, getSecret("JWT_SECRET"), { algorithms: ["HS256"] });
  } catch {
    return res.status(401).json({ message: "The access token is invalid or expired." });
  }

  if (typeof claims === "string" || typeof claims.sub !== "string") {
    return res.status(401).json({ message: "The access token is invalid or expired." });
  }

  const user = await User.findById(claims.sub).select("+accessToken");
  if (!user || user.accessToken !== token) {
    return res.status(401).json({ message: "The access token is invalid or expired." });
  }

  req.authUser = {
    id: user.id,
    emailId: user.emailId,
    className: user.className.trim().toLowerCase(),
  };

  return next();
};

export const requirePdfUploader = (req, res, next) => {
  if (req.authUser.emailId.toLowerCase() !== getUploaderEmail()) {
    return res.status(403).json({ message: "Only the authorized uploader can manage PDFs." });
  }

  return next();
};
