import multer from "multer";
import { getMediaTypeFromMime } from "../utils/mediaFile.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, callback) => {
    if (!getMediaTypeFromMime(file.mimetype)) {
      return callback(new Error("Only PDF, MP4, or WebM files are allowed."));
    }

    return callback(null, true);
  },
});

export const receiveResourceFile = (req, res, next) => {
  upload.single("file")(req, res, (error) => {
    if (error) {
      const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
      return res.status(status).json({ message: error.message });
    }

    return next();
  });
};
