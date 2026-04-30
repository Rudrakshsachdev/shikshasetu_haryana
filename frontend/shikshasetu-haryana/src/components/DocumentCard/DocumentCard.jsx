/**
 * DocumentCard — A single document slot card.
 *
 * Handles:
 *  - Empty (upload zone) state with drag-and-drop
 *  - Uploading state with progress bar
 *  - Uploaded state with file info + action buttons
 *  - Replace flow (confirmation modal → new upload)
 *  - Delete flow (confirmation modal → soft delete)
 */
import React, { useState, useRef, useCallback } from "react";
import {
  Upload,
  FileText,
  FileSpreadsheet,
  File,
  CheckCircle2,
  Trash2,
  RefreshCw,
  ExternalLink,
  AlertCircle,
  Loader2,
  Eye,
  X,
} from "lucide-react";
import { uploadToCloudinary, saveDocumentMetadata, deleteDocument } from "../../services/api";
import styles from "./DocumentCard.module.css";

/* ── File icon by format ── */
const FileIcon = ({ format, size = 32 }) => {
  const fmt = (format || "").toLowerCase();
  if (fmt === "pdf")
    return <FileText size={size} className={styles.iconPdf} />;
  if (["xls", "xlsx"].includes(fmt))
    return <FileSpreadsheet size={size} className={styles.iconXls} />;
  return <File size={size} className={styles.iconDoc} />;
};

/* ── Format bytes helper ── */
function formatBytes(bytes) {
  if (!bytes) return "—";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/* ── Format date ── */
function formatDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/* ── User-friendly Error Messages ── */
function getFriendlyErrorMessage(err) {
  if (!err) return "We couldn't upload your document. Please try again.";
  
  const status = err.status;
  const msg = err.message || "";
  
  if (status === 400) {
    return "The file couldn't be uploaded. Please ensure it's a valid document format and try again.";
  }
  if (status === 401 || status === 403) {
    return "Your session may have expired. Please log in again to upload documents.";
  }
  if (status >= 500) {
    return "Our servers are currently experiencing an issue. Please try again in a few minutes.";
  }
  if (msg.includes("Network error") || msg.includes("Failed to fetch")) {
    return "Please check your internet connection and try again.";
  }
  if (msg.includes("aborted")) {
    return "The upload was canceled.";
  }
  
  return "We couldn't upload your document at this time. Please try again.";
}

/* ── Inline ConfirmModal ── */
const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel, confirmLabel = "Confirm", danger = false }) => {
  if (!isOpen) return null;
  return (
    <div className={styles.modalOverlay} role="dialog" aria-modal="true" aria-labelledby="doc-modal-title">
      <div className={styles.modal}>
        <div className={styles.modalIcon}>
          <AlertCircle size={28} />
        </div>
        <h3 id="doc-modal-title" className={styles.modalTitle}>{title}</h3>
        <p className={styles.modalMessage}>{message}</p>
        <div className={styles.modalActions}>
          <button className={styles.modalCancel} onClick={onCancel} type="button">
            Cancel
          </button>
          <button
            className={`${styles.modalConfirm} ${danger ? styles.modalConfirmDanger : ""}`}
            onClick={onConfirm}
            type="button"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Inline PreviewModal ── */
const PreviewModal = ({ isOpen, title, url, onClose }) => {
  if (!isOpen) return null;

  // Use Google Docs Viewer for better cross-browser compatibility with Office files.
  // We check if it's a PDF and maybe serve directly, but Google Docs viewer handles PDFs too.
  const isPdf = url?.toLowerCase().endsWith(".pdf");
  const viewerUrl = isPdf ? url : `https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`;

  return (
    <div className={styles.modalOverlay} onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="preview-modal-title">
      <div className={styles.previewModal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.previewHeader}>
          <h3 id="preview-modal-title" className={styles.previewTitle}>{title}</h3>
          <button className={styles.closeButton} onClick={onClose} aria-label="Close Preview">
            <X size={20} />
          </button>
        </div>
        <iframe 
          src={viewerUrl} 
          className={styles.previewIframe}
          title="Document Preview"
        />
      </div>
    </div>
  );
};

const DocumentCard = ({
  config,          // { type, label, criteriaRef, acceptedFormats, acceptAttr, maxSizeMB }
  document,        // existing CollegeDocument record or null
  userId,          // authenticated user id (for Cloudinary folder)
  readOnly,        // true for Admin/Committee view
  applicationLocked, // true if submitted — disables write ops
  onUploadSuccess, // (docRecord) => void — called after save
  onDeleteSuccess, // (documentType) => void — called after delete
  onError,         // (message) => void — toast trigger
}) => {
  const [uploading, setUploading]   = useState(false);
  const [progress, setProgress]     = useState(0);
  const [dragOver, setDragOver]     = useState(false);
  const [localError, setLocalError] = useState("");
  const [modal, setModal]           = useState(null); // { type: 'replace'|'delete' }
  const fileInputRef                = useRef(null);

  const hasDoc = !!document && document.is_active !== false;

  /* ── Client-side file validation ── */
  const validateFile = useCallback(
    (file) => {
      const ext = file.name.split(".").pop().toLowerCase();
      const maxBytes = (config.maxSizeMB || 5) * 1024 * 1024;

      if (!config.acceptedFormats.includes(ext)) {
        return `Invalid format. Accepted: ${config.acceptedFormats.join(", ").toUpperCase()}`;
      }
      if (file.size > maxBytes) {
        return `File too large. Maximum size is ${config.maxSizeMB} MB.`;
      }
      return null;
    },
    [config]
  );

  /* ── Core upload handler ── */
  const processFile = useCallback(
    async (file) => {
      const validationError = validateFile(file);
      if (validationError) {
        setLocalError(validationError);
        onError && onError(validationError);
        return;
      }

      setLocalError("");
      setUploading(true);
      setProgress(0);

      try {
        // 1. Upload to Cloudinary directly
        const cloudRes = await uploadToCloudinary(file, userId, setProgress);

        // 2. Save metadata to Django
        const ext = file.name.split(".").pop().toLowerCase();
        const docRecord = await saveDocumentMetadata({
          document_type:        config.type,
          original_name:        file.name,
          cloudinary_url:       cloudRes.secure_url,
          cloudinary_public_id: cloudRes.public_id,
          file_size:            file.size,
          file_format:          ext,
        });

        onUploadSuccess && onUploadSuccess(docRecord);
      } catch (err) {
        const msg = getFriendlyErrorMessage(err);
        setLocalError(msg);
        onError && onError(msg);
      } finally {
        setUploading(false);
        setProgress(0);
      }
    },
    [config, userId, onUploadSuccess, onError, validateFile]
  );

  /* ── Input change ── */
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = ""; // reset so same file can be re-selected
  };

  /* ── Drag events ── */
  const handleDragOver = (e) => { e.preventDefault(); setDragOver(true); };
  const handleDragLeave = () => setDragOver(false);
  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  /* ── Delete ── */
  const handleDeleteConfirm = async () => {
    setModal(null);
    try {
      await deleteDocument(document.id);
      onDeleteSuccess && onDeleteSuccess(config.type);
    } catch (err) {
      const msg = err?.message || "Delete failed.";
      onError && onError(msg);
    }
  };

  const isLocked = readOnly || applicationLocked;

  return (
    <>
      <div className={`${styles.card} ${hasDoc ? styles.cardUploaded : ""}`}>
        {/* ── TOP: Labels + Badges ── */}
        <div className={styles.cardTop}>
          <div className={styles.metaRow}>
            <span className={styles.criteriaTag}>{config.criteriaRef}</span>
            {hasDoc && (
              <span className={styles.uploadedBadge}>
                <CheckCircle2 size={12} /> Uploaded
              </span>
            )}
          </div>
          <h3 className={styles.cardLabel}>{config.label}</h3>
          <div className={styles.formatRow}>
            <span className={styles.formatBadge}>
              {config.acceptedFormats.map((f) => f.toUpperCase()).join(" · ")}
            </span>
            <span className={styles.sizeBadge}>Max {config.maxSizeMB} MB</span>
          </div>
        </div>

        {/* ── MIDDLE: Upload zone or file info ── */}
        <div className={styles.cardMiddle}>
          {uploading ? (
            /* Progress state */
            <div className={styles.uploadingState}>
              <Loader2 size={28} className={styles.spinner} />
              <p className={styles.uploadingLabel}>Uploading…</p>
              <div className={styles.progressTrack}>
                <div className={styles.progressFill} style={{ width: `${progress}%` }} />
              </div>
              <span className={styles.progressPct}>{progress}%</span>
            </div>
          ) : hasDoc ? (
            /* Uploaded state */
            <div className={styles.fileInfo}>
              <FileIcon format={document.file_format} size={36} />
              <div className={styles.fileDetails}>
                <span className={styles.fileName} title={document.original_name}>
                  {document.original_name.length > 45
                    ? `${document.original_name.slice(0, 42)}…`
                    : document.original_name}
                </span>
                <span className={styles.fileMeta}>
                  {document.file_size_display || formatBytes(document.file_size)}
                  &nbsp;·&nbsp;
                  {formatDate(document.uploaded_at)}
                </span>
              </div>
            </div>
          ) : (
            /* Empty / drag-drop zone */
            <div
              className={`${styles.dropZone} ${dragOver ? styles.dropZoneActive : ""} ${isLocked ? styles.dropZoneLocked : ""}`}
              onDragOver={!isLocked ? handleDragOver : undefined}
              onDragLeave={!isLocked ? handleDragLeave : undefined}
              onDrop={!isLocked ? handleDrop : undefined}
              onClick={!isLocked ? () => fileInputRef.current?.click() : undefined}
              role={!isLocked ? "button" : undefined}
              tabIndex={!isLocked ? 0 : undefined}
              onKeyDown={!isLocked ? (e) => e.key === "Enter" && fileInputRef.current?.click() : undefined}
              aria-label={!isLocked ? `Upload ${config.label}` : undefined}
            >
              <Upload size={24} className={styles.dropIcon} />
              <p className={styles.dropLabel}>
                {isLocked ? "No document uploaded" : "Click to browse or drag & drop"}
              </p>
              {!isLocked && (
                <p className={styles.dropHint}>
                  {config.acceptedFormats.map((f) => f.toUpperCase()).join(", ")} — max {config.maxSizeMB} MB
                </p>
              )}
            </div>
          )}

          {/* Error message */}
          {localError && (
            <p className={styles.errorText}>
              <AlertCircle size={13} /> {localError}
            </p>
          )}
        </div>

        {/* ── BOTTOM: Actions ── */}
        <div className={styles.cardBottom}>
          {hasDoc ? (
            <div className={styles.actionRow}>
              {/* Preview */}
              <button
                type="button"
                className={styles.btnPreview}
                onClick={() => setModal({ type: "preview" })}
              >
                <Eye size={14} /> Preview
              </button>

              {!isLocked && (
                <>
                  {/* Replace */}
                  <button
                    type="button"
                    className={styles.btnReplace}
                    onClick={() => setModal({ type: "replace" })}
                  >
                    <RefreshCw size={14} /> Replace
                  </button>

                  {/* Delete */}
                  <button
                    type="button"
                    className={styles.btnDelete}
                    onClick={() => setModal({ type: "delete" })}
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </>
              )}
            </div>
          ) : !isLocked ? (
            <button
              type="button"
              className={styles.btnUpload}
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              <Upload size={15} />
              Upload File
            </button>
          ) : null}
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept={config.acceptAttr}
          onChange={handleFileChange}
          className={styles.hiddenInput}
          aria-hidden="true"
          tabIndex={-1}
        />
      </div>

      {/* Replace confirmation */}
      <ConfirmModal
        isOpen={modal?.type === "replace"}
        title="Replace Document?"
        message="This will permanently replace the existing document. The old file will no longer be accessible."
        confirmLabel="Replace"
        onCancel={() => setModal(null)}
        onConfirm={() => {
          setModal(null);
          fileInputRef.current?.click();
        }}
      />

      {/* Delete confirmation */}
      <ConfirmModal
        isOpen={modal?.type === "delete"}
        title="Delete Document?"
        message="Are you sure you want to delete this document? You will need to re-upload it before submitting."
        confirmLabel="Delete"
        danger
        onCancel={() => setModal(null)}
        onConfirm={handleDeleteConfirm}
      />

      {/* Preview Modal */}
      <PreviewModal
        isOpen={modal?.type === "preview"}
        title={document?.original_name || "Document Preview"}
        url={document?.cloudinary_url}
        onClose={() => setModal(null)}
      />
    </>
  );
};

export default DocumentCard;
