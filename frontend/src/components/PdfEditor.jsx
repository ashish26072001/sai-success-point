import { useState } from "react";
import { FileUp, X } from "lucide-react";
import { CLASS_OPTIONS } from "../api.js";

const getClassValue = (className = "") => {
  const match = String(className).match(/\d+/);
  return match ? match[0] : "";
};

export default function PdfEditor({ pdf, onClose, onSave, busy }) {
  const [title, setTitle] = useState(pdf?.title || "");
  const [description, setDescription] = useState(pdf?.description || "");
  const [className, setClassName] = useState(getClassValue(pdf?.className));
  const [mediaType, setMediaType] = useState(pdf?.mediaType || "pdf");
  const [file, setFile] = useState(null);
  const requiresFile = !pdf || mediaType !== (pdf.mediaType || "pdf");

  const handleSubmit = (event) => {
    event.preventDefault();
    onSave({ title, description, className, mediaType, file });
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="editor-modal" role="dialog" aria-modal="true" aria-labelledby="editor-heading">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">{pdf ? "RESOURCE DETAILS" : "SHARE A RESOURCE"}</span>
            <h2 id="editor-heading">{pdf ? "Edit resource" : "Upload a resource"}</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={20} /></button>
        </div>
        <form className="editor-form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Resource type</span>
            <select
              value={mediaType}
              onChange={(event) => {
                setMediaType(event.target.value);
                setFile(null);
              }}
            >
              <option value="pdf">PDF document</option>
              <option value="video">Video (MP4 or WebM)</option>
            </select>
          </label>
          <label className="field">
            <span>Resource title</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Fractions: practice & review"
              maxLength={160}
              required
            />
          </label>
          <label className="field">
            <span>A short description</span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What will students learn from this PDF?"
              rows={3}
              maxLength={2000}
              required
            />
          </label>
          <label className="field">
            <span>For which class?</span>
            <select value={className} onChange={(event) => setClassName(event.target.value)} required>
              <option value="" disabled>Select a class</option>
              {CLASS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
          <label className="file-drop">
            <input
              key={mediaType}
              type="file"
              accept={mediaType === "pdf" ? ".pdf,application/pdf" : ".mp4,.webm,video/mp4,video/webm"}
              onChange={(event) => setFile(event.target.files?.[0] || null)}
              required={requiresFile}
            />
            <span className="file-drop-icon"><FileUp size={21} /></span>
            <span className="file-drop-copy">
              <strong>
                {file?.name ||
                  (pdf && !requiresFile
                    ? "Replace the file (optional)"
                    : `Choose a ${mediaType === "video" ? "video" : "PDF"} to upload`)}
              </strong>
              <small>
                {file
                  ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
                  : mediaType === "pdf"
                    ? "PDF only · Up to 50 MB"
                    : "MP4 or WebM video · Up to 50 MB"}
              </small>
            </span>
          </label>
          {pdf && (
            <p className="current-file">
              Current {pdf.mediaType === "video" ? "video" : "PDF"}: {pdf.fileName}
            </p>
          )}
          <div className="modal-actions">
            <button type="button" className="button button-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="button button-primary" disabled={busy}>
              {busy ? "Saving…" : pdf ? "Save changes" : "Upload resource"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
