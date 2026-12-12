import {
  createPdf,
  deletePdf,
  getPdfForClass,
  listPdfsForClass,
  updatePdf,
} from "../models/Pdf.js";

const isValidText = (value, maxLength) =>
  typeof value === "string" && value.trim().length > 0 && value.trim().length <= maxLength;

const isPdfFile = (file) =>
  file?.mimetype === "application/pdf" &&
  file.buffer?.subarray(0, 1024).toString("latin1").includes("%PDF-");

export const uploadPdf = async (req, res) => {
  const { title, description, className } = req.body ?? {};

  if (
    !isValidText(title, 160) ||
    !isValidText(description, 2000) ||
    !isValidText(className, 100)
  ) {
    return res.status(400).json({
      message: "title, description, and className are required and must be within their size limits.",
    });
  }

  if (!isPdfFile(req.file)) {
    return res.status(400).json({ message: "Choose a valid PDF file in the file field." });
  }

  const pdf = await createPdf(
    { title, description, className },
    req.file,
    req.authUser.id
  );

  return res.status(201).json({ message: "PDF uploaded successfully.", pdf });
};

export const listPdfs = async (req, res) => {
  const pdfs = await listPdfsForClass(req.authUser.className);
  return res.status(200).json({ pdfs });
};

export const getPdf = async (req, res) => {
  const pdf = await getPdfForClass(req.params.id, req.authUser.className);
  if (!pdf) return res.status(404).json({ message: "PDF not found for your class." });

  return res.status(200).json({ pdf });
};

export const updatePdfDetails = async (req, res) => {
  const { title, description, className } = req.body ?? {};

  if (title !== undefined && !isValidText(title, 160)) {
    return res.status(400).json({ message: "title must be a non-empty string up to 160 characters." });
  }
  if (description !== undefined && !isValidText(description, 2000)) {
    return res.status(400).json({
      message: "description must be a non-empty string up to 2000 characters.",
    });
  }
  if (className !== undefined && !isValidText(className, 100)) {
    return res.status(400).json({ message: "className must be a non-empty string up to 100 characters." });
  }
  if (!req.file && title === undefined && description === undefined && className === undefined) {
    return res.status(400).json({ message: "Provide metadata or a replacement PDF file." });
  }
  if (req.file && !isPdfFile(req.file)) {
    return res.status(400).json({ message: "Choose a valid PDF file in the file field." });
  }

  const pdf = await updatePdf(
    req.params.id,
    { title, description, className },
    req.file
  );

  if (!pdf) return res.status(404).json({ message: "PDF not found." });
  return res.status(200).json({ message: "PDF updated successfully.", pdf });
};

export const removePdf = async (req, res) => {
  const removed = await deletePdf(req.params.id);
  if (!removed) return res.status(404).json({ message: "PDF not found." });

  return res.status(200).json({ message: "PDF deleted successfully." });
};
