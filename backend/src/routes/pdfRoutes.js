import { Router } from "express";
import {
  getPdf,
  listPdfs,
  removePdf,
  updatePdfDetails,
  uploadPdf,
} from "../controllers/pdfController.js";
import { authenticateRequest, requirePdfUploader } from "../middleware/auth.js";
import { receiveResourceFile } from "../middleware/resourceUpload.js";

const router = Router();

router.get("/", authenticateRequest, listPdfs);
router.get("/:id", authenticateRequest, getPdf);
router.post("/", authenticateRequest, requirePdfUploader, receiveResourceFile, uploadPdf);
router.patch("/:id", authenticateRequest, requirePdfUploader, receiveResourceFile, updatePdfDetails);
router.delete("/:id", authenticateRequest, requirePdfUploader, removePdf);

export default router;
