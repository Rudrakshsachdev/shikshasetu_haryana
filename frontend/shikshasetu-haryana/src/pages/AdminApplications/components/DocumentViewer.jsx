import React, { useState, useEffect } from 'react';
import { FileText, Download, ExternalLink, RefreshCw, FolderOpen, AlertCircle } from 'lucide-react';
import { fetchCollegeDocuments } from '../../../services/api';
import styles from '../ApplicationDetail.module.css';

// Helper mapping database names to descriptive titles
const DOCUMENT_TYPE_LABELS = {
  'basicInfo_registration_cert': 'College Registration Certificate',
  'basicInfo_affiliation_letter': 'University Affiliation Letter',
  'institutional_ugc_2f_cert': 'UGC Section 2(f) Certification',
  'institutional_ugc_12b_cert': 'UGC Section 12(B) Certification',
  'location_land_deed': 'Campus Land Deed Document',
  'location_safety_cert': 'Building Structural Safety Certificate',
  'staff_sanction_order': 'Government Staff Sanction Order',
  'staff_verif_credentials': 'Nodal Officer Verified Staff Qualifications',
  'nep_syllabus_list': ' NEP Integrated Ability/Skill Course Syllabus',
  'self_assessment_criteria_sheet': 'Self Assessment Criteria Validation',
  'supporting_docs': 'General Supporting Document',
};

const DocumentViewer = ({ collegeUserId }) => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDocuments = async () => {
    if (!collegeUserId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCollegeDocuments(collegeUserId);
      setDocuments(data || []);
    } catch (err) {
      console.error("Error loading college documents:", err);
      setError("Failed to load uploaded attachments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, [collegeUserId]);

  const getFriendlyType = (type) => {
    return DOCUMENT_TYPE_LABELS[type] || type.replace(/_/g, ' ');
  };

  return (
    <div className={styles.documentsViewerContainer}>
      <div className={styles.sectionHeaderLine}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FolderOpen size={20} className={styles.sectionHeaderIcon} />
          <h2 className={styles.sectionPanelTitle}>Uploaded Attachments & Declarations</h2>
        </div>
        <button className={styles.refreshBtn} onClick={loadDocuments} disabled={loading}>
          <RefreshCw size={14} className={loading ? styles.spin : ''} />
          <span>Reload Files</span>
        </button>
      </div>

      {loading ? (
        <div className={styles.innerLoading}>
          <RefreshCw size={24} className={styles.spin} style={{ color: '#f47920' }} />
          <p>Fetching files from Cloudinary storage registry...</p>
        </div>
      ) : error ? (
        <div className={styles.innerError}>
          <AlertCircle size={24} style={{ color: 'var(--error-color)' }} />
          <p>{error}</p>
        </div>
      ) : documents.length === 0 ? (
        <div className={styles.emptyFilesState}>
          <FileText size={32} style={{ color: '#94a3b8', marginBottom: '8px' }} />
          <p>No supporting documents have been uploaded by this institution yet.</p>
        </div>
      ) : (
        <div className={styles.filesGrid}>
          {documents.map((doc) => {
            const uploadedDate = doc.created_at 
              ? new Date(doc.created_at).toLocaleDateString('en-IN', {
                  day: 'numeric', month: 'short', year: 'numeric'
                })
              : 'N/A';

            return (
              <div key={doc.id} className={styles.fileCard}>
                <div className={styles.fileIconWrapper}>
                  <FileText size={28} className={styles.fileCardIcon} />
                  <span className={styles.fileFormatTag}>{doc.file_format || 'pdf'}</span>
                </div>
                <div className={styles.fileDetails}>
                  <h4 className={styles.fileName} title={doc.original_name}>
                    {doc.original_name || 'Unnamed Document'}
                  </h4>
                  <span className={styles.fileTypeTag}>
                    {getFriendlyType(doc.document_type)}
                  </span>
                  <div className={styles.fileMetaRow}>
                    <span className={styles.fileSize}>{doc.file_size_display || 'N/A'}</span>
                    <span className={styles.metaDivider}>•</span>
                    <span className={styles.fileDate}>Uploaded: {uploadedDate}</span>
                  </div>
                </div>
                <div className={styles.fileActions}>
                  <a 
                    href={doc.cloudinary_url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className={styles.viewFileBtn}
                    title="View Document"
                  >
                    <ExternalLink size={14} />
                    <span>View</span>
                  </a>
                  <a 
                    href={doc.cloudinary_url} 
                    download={doc.original_name} 
                    className={styles.downloadFileBtn}
                    title="Download File"
                  >
                    <Download size={14} />
                    <span>Download</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DocumentViewer;
