import React, { useState, useEffect } from "react";
import { fetchMyDocuments, fetchCollegeDocuments } from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";
import DocumentCard from "../../../components/DocumentCard/DocumentCard";
import styles from "./DocumentsTab.module.css";
import { Info, Loader2 } from "lucide-react";

// Required documents for Annexure I
const ANNEXURE_I_DOCUMENTS = [
  {
    type: "affiliation_letter",
    label: "University Affiliation Letter",
    criteriaRef: "Annexure I · Basic Information",
    acceptedFormats: ["pdf", "doc", "docx"],
    acceptAttr: ".pdf,.doc,.docx",
    maxSizeMB: 5,
  },
  {
    type: "naac_certificate",
    label: "NAAC Accreditation Certificate",
    criteriaRef: "Annexure I · Institutional Details",
    acceptedFormats: ["pdf", "doc", "docx"],
    acceptAttr: ".pdf,.doc,.docx",
    maxSizeMB: 5,
  },
];

const DocumentsTab = ({ data, onChange, readOnly, collegeUserId }) => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDocuments();
  }, [collegeUserId, readOnly]);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      let docs;
      // Admin/committee viewing a specific college — fetch by the college owner's user ID
      if (readOnly && collegeUserId && user?.role !== "principal") {
        docs = await fetchCollegeDocuments(collegeUserId);
      } else {
        docs = await fetchMyDocuments();
      }
      setDocuments(docs || []);
      setError(null);
    } catch (err) {
      console.error("Failed to load documents", err);
      setError("Failed to load uploaded documents. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleUploadSuccess = (newDoc) => {
    setDocuments((prev) => {
      const filtered = prev.filter(
        (d) => d.document_type !== newDoc.document_type,
      );
      return [...filtered, newDoc];
    });
    // Trigger an onChange so the form knows something was updated (if needed)
    onChange({ ...data, _last_doc_update: Date.now() });
  };

  const handleDeleteSuccess = (docType) => {
    setDocuments((prev) => prev.filter((d) => d.document_type !== docType));
    onChange({ ...data, _last_doc_update: Date.now() });
  };

  const getDocRecord = (type) =>
    documents.find((d) => d.document_type === type);

  if (loading) {
    return (
      <div className={styles.loadingState}>
        <Loader2 size={32} className={styles.spinner} />
        <p>Loading documents...</p>
      </div>
    );
  }

  return (
    <div className={styles.tabContainer}>
      <div className={styles.header}>
        <h2 className={styles.title}>Supporting Documents</h2>
        <p className={styles.subtitle}>
          Upload mandatory evidence files required for the Institution Profile.
          All files must be clear, legible PDF or Word documents under 5MB,
          officially signed/stamped by the Principal before upload.
        </p>
      </div>

      {error && (
        <div className={styles.globalError}>
          <Info size={20} />
          {error}
        </div>
      )}

      <div className={styles.grid}>
        {ANNEXURE_I_DOCUMENTS.map((config) => (
          <DocumentCard
            key={config.type}
            config={config}
            document={getDocRecord(config.type)}
            userId={user?.id}
            readOnly={readOnly}
            applicationLocked={readOnly}
            onUploadSuccess={handleUploadSuccess}
            onDeleteSuccess={handleDeleteSuccess}
          />
        ))}
      </div>

      <div
        style={{
          marginTop: "2rem",
          padding: "1.25rem",
          border: "1px solid #e2e8f0",
          borderRadius: "8px",
          background: "#f8fafc",
        }}
      >
        <span
          className={styles.fieldHelpText}
          style={{ display: "block", fontSize: "0.8rem", color: "#64748b" }}
        >
          <strong>Mandatory Document Submission Notice:</strong> Ensure all
          uploads are scanned in high resolution (minimum 150 DPI) and are
          perfectly legible. File names should not contain any special
          characters or spaces. If a document consists of multiple pages (e.g.,
          multi-year affiliation letters), combine them into a single PDF before
          uploading. Any corrupted or unreadable documents may result in
          immediate verification rejection.
        </span>
      </div>
    </div>
  );
};

export default DocumentsTab;
