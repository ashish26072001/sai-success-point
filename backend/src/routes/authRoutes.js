import { Router } from "express";
import {
  forgotPassword,
  listUsers,
  resetPassword,
  signin,
  signup,
} from "../controllers/authController.js";
import { authenticateRequest, requirePdfUploader } from "../middleware/auth.js";

const router = Router();

router.post("/signup", signup);
router.post("/signin", signin);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.get("/users", authenticateRequest, requirePdfUploader, listUsers);

export default router;
