const MEDIA_TYPE_BY_MIME = new Map([
  ["application/pdf", "pdf"],
  ["video/mp4", "video"],
  ["video/webm", "video"],
]);

export const getMediaTypeFromMime = (mimeType) => MEDIA_TYPE_BY_MIME.get(mimeType);

export const isValidMediaFile = (file, mediaType) => {
  if (!file?.buffer || getMediaTypeFromMime(file.mimetype) !== mediaType) return false;

  if (mediaType === "pdf") {
    return file.buffer.subarray(0, 1024).toString("latin1").includes("%PDF-");
  }

  if (file.mimetype === "video/mp4") {
    return file.buffer.length >= 12 && file.buffer.toString("ascii", 4, 8) === "ftyp";
  }

  if (file.mimetype === "video/webm") {
    return file.buffer.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]));
  }

  return false;
};
