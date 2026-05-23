import React, { useState, useEffect } from "react";
import { fetchMyDocuments, fetchCollegeDocuments } from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";
import DocumentCard from "../../../components/DocumentCard/DocumentCard";
import styles from "../../CollegeProfile/tabs/DocumentsTab.module.css";
import { Info, Loader2 } from "lucide-react";

// Required documents for Annexure II
const ANNEXURE_II_DOCUMENTS = [
  {
    type: "ability_enhancement",
    label: "Ability Enhancement / Value Added / Skill Courses",
    criteriaRef: "Criterion 1 · S.No. 4",
    acceptedFormats: ["pdf", "doc", "docx", "xls", "xlsx"],
    acceptAttr: ".pdf,.doc,.docx,.xls,.xlsx",
    maxSizeMB: 5,
  },
  {
    type: "nss_list",
    label: "NSS Extension Activities List",
    criteriaRef: "Criterion 3 · S.No. 22",
    acceptedFormats: ["pdf", "doc", "docx", "xls", "xlsx"],
    acceptAttr: ".pdf,.doc,.docx,.xls,.xlsx",
    maxSizeMB: 5,
  },
  {
    type: "ncc_list",
    label: "NCC Extension Activities List",
    criteriaRef: "Criterion 3 · S.No. 22",
    acceptedFormats: ["pdf", "doc", "docx", "xls", "xlsx"],
    acceptAttr: ".pdf,.doc,.docx,.xls,.xlsx",
    maxSizeMB: 5,
  },
  {
    type: "infrastructure_list",
    label: "Infrastructure and Other Facilities",
    criteriaRef: "Criterion 4 · S.No. 25",
    acceptedFormats: ["pdf", "doc", "docx", "xls", "xlsx"],
    acceptAttr: ".pdf,.doc,.docx,.xls,.xlsx",
    maxSizeMB: 5,
  },
  {
    type: "vision_mission",
    label: "Vision and Mission Statement",
    criteriaRef: "Criterion 6 · S.No. 40",
    acceptedFormats: ["pdf", "doc", "docx"],
    acceptAttr: ".pdf,.doc,.docx",
    maxSizeMB: 5,
  },
];

const SupportingDocumentsTab = ({ data, onChange, readOnly, collegeUserId }) => {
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
      const filtered = prev.filter((d) => d.document_type !== newDoc.document_type);
      return [...filtered, newDoc];
    });
    onChange({ ...data, _last_doc_update: Date.now() });
  };

  const handleDeleteSuccess = (docType) => {
    setDocuments((prev) => prev.filter((d) => d.document_type !== docType));
    onChange({ ...data, _last_doc_update: Date.now() });
  };

  const getDocRecord = (type) => documents.find((d) => d.document_type === type);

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
          Upload the mandatory evidence files required for the Self-Assessment (Annexure II).
        </p>
      </div>

      {error && (
        <div className={styles.globalError}>
          <Info size={20} />
          {error}
        </div>
      )}

      <div className={styles.grid}>
        {ANNEXURE_II_DOCUMENTS.map((config) => (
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

      <div style={{ marginTop: '2rem', padding: '1.25rem', border: '1px solid #e2e8f0', borderRadius: '8px', background: '#f8fafc' }}>
        <span className={styles.fieldHelpText} style={{ display: 'block', fontSize: '0.8rem', color: '#64748b' }}>
          <strong>Self-Assessment Documentation Notice:</strong> Uploaded evidence sheets, lists, and certifications directly support your Annexure II self-evaluation scores. Ensure every PDF is clearly stamped and approved by the respective committee heads before scanning. Standardized spreadsheet rosters must follow the layout specifications exactly.
        </span>
      </div>
    </div>
  );
};

export default SupportingDocumentsTab;
