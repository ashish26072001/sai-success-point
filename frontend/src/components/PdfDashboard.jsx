import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDownToLine,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Download,
  FileText,
  GraduationCap,
  LogOut,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { apiRequest } from "../api.js";
import Brand from "./Brand.jsx";
import PdfEditor from "./PdfEditor.jsx";
import UserManagement from "./UserManagement.jsx";

const displayClass = (value) => (/^class\s/i.test(value) ? value : `Class ${value}`);

const formatSize = (bytes = 0) => {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export default function PdfDashboard({ token, user, isAdmin, onLogout, onHome }) {
  const [pdfs, setPdfs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [editorPdf, setEditorPdf] = useState(undefined);
  const [reader, setReader] = useState(null);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [notice, setNotice] = useState(null);
  const [adminTab, setAdminTab] = useState("library");

  const loadPdfs = useCallback(async () => {
    setLoading(true);
    try {
      const result = await apiRequest("/pdfs", { token });
      setPdfs(result.pdfs || []);
    } catch (error) {
      if (error.status === 401) {
        onLogout();
        return;
      }
      setNotice({ type: "error", text: error.message });
    } finally {
      setLoading(false);
    }
  }, [token, onLogout]);

  useEffect(() => {
    loadPdfs();
  }, [loadPdfs]);

  const availableClasses = useMemo(
    () => [...new Set(pdfs.map((pdf) => pdf.className))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true })),
    [pdfs]
  );

  const visiblePdfs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return pdfs.filter((pdf) => {
      const matchesClass = classFilter === "all" || pdf.className === classFilter;
      const matchesSearch =
        !query ||
        pdf.title.toLowerCase().includes(query) ||
        pdf.description.toLowerCase().includes(query);
      return matchesClass && matchesSearch;
    });
  }, [pdfs, search, classFilter]);

  const savePdf = async ({ title, description, className, file }) => {
    setBusy(true);
    const body = new FormData();
    body.append("title", title);
    body.append("description", description);
    body.append("className", className);
    if (file) body.append("file", file);

    try {
      if (editorPdf) {
        await apiRequest(`/pdfs/${editorPdf.id}`, { token, method: "PATCH", body });
        setNotice({ type: "success", text: "Your changes have been saved." });
      } else {
        await apiRequest("/pdfs", { token, method: "POST", body });
        setNotice({ type: "success", text: "Your PDF is ready for students." });
      }
      setEditorPdf(undefined);
      await loadPdfs();
    } catch (error) {
      setNotice({ type: "error", text: error.message });
    } finally {
      setBusy(false);
    }
  };

  const removePdf = async (pdf) => {
    if (!window.confirm(`Delete “${pdf.title}”? This will remove the PDF for students too.`)) return;

    try {
      await apiRequest(`/pdfs/${pdf.id}`, { token, method: "DELETE" });
      setNotice({ type: "success", text: "The PDF has been removed." });
      await loadPdfs();
    } catch (error) {
      setNotice({ type: "error", text: error.message });
    }
  };

  const readPdf = async (pdf) => {
    setReader({ pdf, loading: true });
    try {
      const result = await apiRequest(`/pdfs/${pdf.id}`, { token });
      setReader({ pdf, url: result.pdf.downloadUrl, loading: false });
    } catch (error) {
      setReader(null);
      setNotice({ type: "error", text: error.message });
    }
  };

  const downloadPdf = async (pdf) => {
    try {
      const result = await apiRequest(`/pdfs/${pdf.id}`, { token });
      const response = await fetch(result.pdf.downloadUrl);
      if (!response.ok) throw new Error("Could not download this PDF. Please try again.");
      const blobUrl = URL.createObjectURL(await response.blob());
      const anchor = document.createElement("a");
      anchor.href = blobUrl;
      anchor.download = pdf.fileName || `${pdf.title}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    } catch (error) {
      setNotice({ type: "error", text: error.message });
    }
  };

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div className="dashboard-header-inner">
          <Brand />
          <div className="dashboard-header-right">
            {isAdmin && <span className="admin-pill"><ShieldCheck size={14} /> Teacher workspace</span>}
            <span className="user-avatar">{user.name?.trim()?.[0]?.toUpperCase() || "S"}</span>
            <div className="user-meta"><strong>{user.name}</strong><span>{displayClass(user.className)}</span></div>
            <button className="icon-button signout-button" onClick={onLogout} aria-label="Sign out" title="Sign out">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="dashboard-welcome">
          <div>
            <div className="eyebrow"><span className="eyebrow-dot" /> YOUR LEARNING SPACE</div>
            <h1>{isAdmin ? "Your study library." : <>Welcome back, <em>{user.name?.split(" ")[0] || "learner"}.</em></>}</h1>
            <p>
              {isAdmin
                ? "Share thoughtful resources with students, one concept at a time."
                : `Explore notes and practice PDFs for ${displayClass(user.className)}.`}
            </p>
          </div>
          <div className="welcome-sticker"><GraduationCap size={22} /><span>Learn at<br /><strong>your pace</strong></span></div>
        </div>

        {isAdmin && (
          <nav className="admin-tabs" aria-label="Admin dashboard">
            <button
              className={adminTab === "library" ? "admin-tab active" : "admin-tab"}
              type="button"
              onClick={() => setAdminTab("library")}
              aria-current={adminTab === "library" ? "page" : undefined}
            >
              <BookOpen size={16} /> PDF library
            </button>
            <button
              className={adminTab === "users" ? "admin-tab active" : "admin-tab"}
              type="button"
              onClick={() => setAdminTab("users")}
              aria-current={adminTab === "users" ? "page" : undefined}
            >
              <Users size={16} /> Users
            </button>
          </nav>
        )}

        {notice && (
          <div className={`dashboard-notice ${notice.type === "error" ? "dashboard-notice-error" : ""}`} role="status">
            {notice.type === "error" ? <X size={17} /> : <CheckCircle2 size={17} />}
            <span>{notice.text}</span>
            <button onClick={() => setNotice(null)} aria-label="Dismiss message"><X size={16} /></button>
          </div>
        )}

        {(!isAdmin || adminTab === "library") && <section className="library-section">
          <div className="library-heading">
            <div>
              <div className="eyebrow">{isAdmin ? "YOUR RESOURCES" : "PICK UP A NEW IDEA"}</div>
              <h2>{isAdmin ? "PDF library" : "Made for your class."}</h2>
            </div>
            {isAdmin && (
              <button className="button button-primary" onClick={() => setEditorPdf(null)}>
                <Plus size={18} /> Upload a PDF
              </button>
            )}
          </div>

          <div className="library-toolbar">
            <div className="search-field">
              <Search size={17} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search notes and topics"
                aria-label="Search PDFs"
              />
            </div>
            {isAdmin && availableClasses.length > 1 && (
              <select
                className="class-filter"
                value={classFilter}
                onChange={(event) => setClassFilter(event.target.value)}
                aria-label="Filter by class"
              >
                <option value="all">All classes</option>
                {availableClasses.map((className) => (
                  <option key={className} value={className}>{displayClass(className)}</option>
                ))}
              </select>
            )}
            <span className="resource-count">{visiblePdfs.length} {visiblePdfs.length === 1 ? "resource" : "resources"}</span>
          </div>

          {loading ? (
            <div className="pdf-grid">
              {[1, 2, 3].map((item) => <div className="pdf-skeleton" key={item} />)}
            </div>
          ) : visiblePdfs.length ? (
            <div className="pdf-grid">
              {visiblePdfs.map((pdf, index) => (
                <article className="pdf-card" key={pdf.id}>
                  <div className={`pdf-card-art pdf-card-art-${index % 3}`}>
                    <span className="pdf-file-icon"><FileText size={23} /></span>
                    <span className="pdf-class-chip">{displayClass(pdf.className)}</span>
                    <span className="pdf-art-doodle">{index % 2 === 0 ? "÷" : "π"}</span>
                  </div>
                  <div className="pdf-card-body">
                    <div className="pdf-card-kicker"><BookOpen size={14} /> MATHEMATICS</div>
                    <h3>{pdf.title}</h3>
                    <p className="pdf-description">{pdf.description}</p>
                    <div className="pdf-card-meta">
                      <span>PDF · {formatSize(pdf.fileSize)}</span>
                      <span>{new Date(pdf.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
                    </div>
                    <div className="pdf-card-actions">
                      <button className="button button-primary button-read" onClick={() => readPdf(pdf)}>
                        <BookOpen size={16} /> Read
                      </button>
                      <button className="button button-outline button-download" onClick={() => downloadPdf(pdf)} title="Download PDF">
                        <Download size={16} /><span>Download</span>
                      </button>
                      {isAdmin && (
                        <>
                          <button className="icon-button card-edit" onClick={() => setEditorPdf(pdf)} aria-label={`Edit ${pdf.title}`} title="Edit">
                            <Pencil size={16} />
                          </button>
                          <button className="icon-button card-delete" onClick={() => removePdf(pdf)} aria-label={`Delete ${pdf.title}`} title="Delete">
                            <Trash2 size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-library">
              <div className="empty-library-icon"><ArrowDownToLine size={24} /></div>
              <h3>{search ? "No matching resources" : "Your class library is ready to grow."}</h3>
              <p>{search ? "Try another topic or clear your search." : isAdmin ? "Upload a PDF to share the first resource with your students." : "New class notes and practice resources will appear here."}</p>
              {isAdmin && !search && (
                <button className="button button-primary" onClick={() => setEditorPdf(null)}><Plus size={17} /> Upload a PDF</button>
              )}
            </div>
          )}
        </section>}

        {isAdmin && adminTab === "users" && (
          <UserManagement token={token} onLogout={onLogout} />
        )}

        <section className="dashboard-bottom-note">
          <span className="bottom-note-icon"><GraduationCap size={20} /></span>
          <p>Good maths happens one question at a time.<br /><strong>Keep being curious.</strong></p>
          <button className="text-link" onClick={onHome}>About Sai Success Point <ArrowLeft size={15} /></button>
        </section>
      </main>

      <footer className="dashboard-footer">
        <div className="container"><Brand compact /><span>Mathematics for Classes 5–12 · CBSE · ICSE · IGCSE</span></div>
      </footer>

      {editorPdf !== undefined && (
        <PdfEditor
          key={editorPdf?.id || "new-pdf"}
          pdf={editorPdf || null}
          busy={busy}
          onClose={() => !busy && setEditorPdf(undefined)}
          onSave={savePdf}
        />
      )}

      {reader && (
        <div className="modal-backdrop reader-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setReader(null)}>
          <section className="reader-modal" role="dialog" aria-modal="true" aria-label={`Reading ${reader.pdf.title}`}>
            <header className="reader-header">
              <div><FileText size={18} /><strong>{reader.pdf.title}</strong></div>
              <button className="icon-button" onClick={() => setReader(null)} aria-label="Close PDF reader"><X size={20} /></button>
            </header>
            {reader.loading ? (
              <div className="reader-loading">Preparing your PDF…</div>
            ) : (
              <iframe src={reader.url} title={reader.pdf.title} className="pdf-frame" />
            )}
          </section>
        </div>
      )}
    </div>
  );
}
