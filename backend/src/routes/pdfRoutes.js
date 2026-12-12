import { Router } from "express";
import {
  getPdf,
  listPdfs,
  removePdf,
  updatePdfDetails,
  uploadPdf,
} from "../controllers/pdfController.js";
import { authenticateRequest, requirePdfUploader } from "../middleware/auth.js";
import { receivePdf } from "../middleware/pdfUpload.js";

const router = Router();

router.get("/", authenticateRequest, listPdfs);
router.get("/:id", authenticateRequest, getPdf);
router.post("/", authenticateRequest, requirePdfUploader, receivePdf, uploadPdf);
router.patch("/:id", authenticateRequest, requirePdfUploader, receivePdf, updatePdfDetails);
router.delete("/:id", authenticateRequest, requirePdfUploader, removePdf);

export default router;
