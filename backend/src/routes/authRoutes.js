import { Router } from "express";
import {
  forgotPassword,
  resetPassword,
  signin,
  signup,
} from "../controllers/authController.js";

const router = Router();

router.post("/signup", signup);
router.post("/signin", signin);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

export default router;
