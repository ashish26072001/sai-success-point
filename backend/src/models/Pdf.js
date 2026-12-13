import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import Pdf from "../schemas/PdfSchema.js";
import { getPdfStorage } from "../config/supabase.config.js";

const SIGNED_URL_EXPIRY_SECONDS = 5 * 60;
const FILE_EXTENSION_BY_MIME = {
  "application/pdf": "pdf",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

const normalizeClassName = (className) => className.trim().toLowerCase();

const publicPdf = (pdf) => ({
  id: pdf._id.toString(),
  title: pdf.title,
  description: pdf.description,
  className: pdf.className,
  mediaType: pdf.mediaType || "pdf",
  fileName: pdf.fileName,
  fileSize: pdf.fileSize,
  uploadedBy: pdf.uploadedBy,
  createdAt: pdf.createdAt,
  updatedAt: pdf.updatedAt,
});

const storageFailure = (message, cause) => {
  console.error(message, cause);
  const error = new Error(message);
  error.status = 502;
  return error;
};

const uploadFile = async (file) => {
  const storagePath = `${randomUUID()}.${FILE_EXTENSION_BY_MIME[file.mimetype] || "bin"}`;

  try {
    const { error } = await getPdfStorage().upload(storagePath, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });
    if (error) throw error;
  } catch (error) {
    throw storageFailure("Unable to upload the resource to Supabase Storage.", error);
  }

  return storagePath;
};

const deleteFile = async (storagePath) => {
  try {
    const { error } = await getPdfStorage().remove([storagePath]);
    if (error) throw error;
  } catch (error) {
    throw storageFailure("Unable to remove the PDF from Supabase Storage.", error);
  }
};

const removeUploadedFileAfterFailure = async (storagePath) => {
  try {
    await deleteFile(storagePath);
  } catch (error) {
    console.error("Could not clean up an unused Supabase PDF upload.", error);
  }
};

export const createPdf = async (details, file, uploadedBy) => {
  const storagePath = await uploadFile(file);

  try {
    const pdf = await Pdf.create({
      ...details,
      className: normalizeClassName(details.className),
      mediaType: details.mediaType || "pdf",
      storagePath,
      fileName: file.originalname.slice(0, 255),
      fileSize: file.size,
      uploadedBy,
    });

    return publicPdf(pdf);
  } catch (error) {
    await removeUploadedFileAfterFailure(storagePath);
    throw error;
  }
};

export const listPdfsForClass = async (className) => {
  const pdfs = await Pdf.find({ className: normalizeClassName(className) })
    .sort({ createdAt: -1 }) 
    .lean();

  return pdfs.map(publicPdf);
};

const addDownloadUrl = async (pdf) => {
  try {
    const { data, error } = await getPdfStorage().createSignedUrl(
      pdf.storagePath,
      SIGNED_URL_EXPIRY_SECONDS
    );
    if (error) throw error;

    return {
      ...publicPdf(pdf),
      downloadUrl: data.signedUrl,
      downloadUrlExpiresInSeconds: SIGNED_URL_EXPIRY_SECONDS,
    };
  } catch (error) {
    throw storageFailure("Unable to create a temporary resource link.", error);
  }
};

export const getPdfForClass = async (id, className) => {
  if (!mongoose.isValidObjectId(id)) return null;

  const pdf = await Pdf.findOne({
    _id: id,
    className: normalizeClassName(className),
  }).select("+storagePath");

  if (!pdf) return null;

  return addDownloadUrl(pdf);
};

export const updatePdf = async (id, changes, file) => {
  if (!mongoose.isValidObjectId(id)) return null;

  const pdf = await Pdf.findById(id).select("+storagePath");
  if (!pdf) return null;

  const oldStoragePath = pdf.storagePath;
  const newStoragePath = file ? await uploadFile(file) : null;

  if (changes.title !== undefined) pdf.title = changes.title.trim();
  if (changes.description !== undefined) pdf.description = changes.description.trim();
  if (changes.className !== undefined) {
    pdf.className = normalizeClassName(changes.className);
  }

  if (file) {
    pdf.storagePath = newStoragePath;
    pdf.mediaType = changes.mediaType || "pdf";
    pdf.fileName = file.originalname.slice(0, 255);
    pdf.fileSize = file.size;
  }

  try {
    await pdf.save();
  } catch (error) {
    if (newStoragePath) await removeUploadedFileAfterFailure(newStoragePath);
    throw error;
  }

  if (newStoragePath) await deleteFile(oldStoragePath);

  return publicPdf(pdf);
};

export const deletePdf = async (id) => {
  if (!mongoose.isValidObjectId(id)) return false;

  const pdf = await Pdf.findById(id).select("+storagePath");
  if (!pdf) return false;

  await deleteFile(pdf.storagePath);
  await Pdf.deleteOne({ _id: pdf._id });
  return true;
};
