import React, { useState, useEffect } from "react";
import { 
  Eye, Clock, Search, 
  MessageSquare, X, CheckCircle2, ShieldAlert, AlertCircle,
  ThumbsUp, ThumbsDown
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { fetchMentorAssignments, updateApplicationStatus, saveMentorReview, getMentorReview } from "../../../services/api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { getRoleRoutePrefix } from "../../../utils/auth";
import styles from "../MentorDashboard.module.css";

const STATUS_STYLES = {
  'Draft': { bg: '#f8fafc', color: '#475569', border: '1px solid #cbd5e1', dot: '#94a3b8' },
  'Submitted': { bg: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', dot: '#10b981' },
  'Pending Review': { bg: '#fffbeb', color: '#b45309', border: '1px solid #fde68a', dot: '#f59e0b' },
  'Under Review': { bg: '#fffbeb', color: '#b45309', border: '1px solid #fde68a', dot: '#f59e0b' },
  'Shortlisted': { bg: '#fff7ed', color: '#c2410c', border: '1px solid #fed7aa', dot: '#f97316' },
  'Recommended': { bg: '#fff7ed', color: '#c2410c', border: '1px solid #fed7aa', dot: '#f97316' },
  'Approved': { bg: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', dot: '#3b82f6' },
  'Rejected': { bg: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca', dot: '#ef4444' },
  'Not Recommended': { bg: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca', dot: '#ef4444' },
  'Not Started': { bg: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', dot: '#94a3b8' },
  'Resubmitted': { bg: '#f0f9ff', color: '#0284c7', border: '1px solid #bae6fd', dot: '#0ea5e9' },
  'resubmitted': { bg: '#f0f9ff', color: '#0284c7', border: '1px solid #bae6fd', dot: '#0ea5e9' },
};

const REVIEW_STATUS_COLORS = {
  "Not Started": "#94a3b8",
  "In Progress": "#f97316",
  "Completed": "#22c55e",
  "Revision Requested": "#ef4444",
};

const MentorCollegesTab = ({ triggerToast }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Review Modal State
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [reviewData, setReviewData] = useState({
    overall_observations: '',
    recommendations: '',
    decision: 'shortlisted',
    section_feedback: {},
  });
  const [reviewLoading, setReviewLoading] = useState(false);
  const [remarksError, setRemarksError] = useState('');

  const loadColleges = async () => {
    setLoading(true);
    try {
      const data = await fetchMentorAssignments();
      setColleges(data || []);
    } catch (err) {
      setError(err.message || "Failed to load assigned colleges.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadColleges();
  }, []);


  const openReviewModal = async (app) => {
    setSelectedApp(app);
    setReviewLoading(true);
    setReviewModalOpen(true);
    setRemarksError('');
    
    try {
      const existing = await getMentorReview(app.college_user_id);
      if (existing?.exists) {
        setReviewData({
          overall_observations: existing.overall_observations || '',
          recommendations: existing.recommendations || '',
          decision: 'shortlisted',
          section_feedback: existing.section_feedback || {},
        });
      } else {
        setReviewData({
          overall_observations: '',
          recommendations: '',
          decision: 'shortlisted',
          section_feedback: {},
        });
      }
    } catch {
      setReviewData({
        overall_observations: '',
        recommendations: '',
        decision: 'shortlisted',
        section_feedback: {},
      });
    } finally {
      setReviewLoading(false);
    }
  };

  const submitReview = async () => {
    if (!reviewData.overall_observations.trim()) {
      setRemarksError('Remarks are mandatory. Please provide your observations before submitting.');
      return;
    }
    setRemarksError('');
    try {
      setReviewLoading(true);
      const reviewStatus = reviewData.decision === 'shortlisted' ? 'completed' : 'revision_requested';
      await saveMentorReview(selectedApp.college_user_id, {
        ...reviewData,
        status: reviewStatus,
      });
      await updateApplicationStatus(
        selectedApp.college_user_id,
        reviewData.decision,
        reviewData.overall_observations
      );
      triggerToast(
        reviewData.decision === 'shortlisted'
          ? 'Application recommended successfully.'
          : 'Application marked as not recommended.'
      );
      setReviewModalOpen(false);
      await loadColleges();
    } catch (err) {
      alert(err.message || "Failed to save review.");
    } finally {
      setReviewLoading(false);
    }
  };

  const statusLabelMap = {
    'draft': 'Draft',
    'submitted': 'Pending Review',
    'under_review': 'Under Review',
    'shortlisted': 'Recommended',
    'rejected': 'Not Recommended',
    'approved': 'Approved',
    'not_started': 'Not Started'
  };

  const filteredColleges = colleges.filter((c) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = (
      c.college_name?.toLowerCase().includes(q) ||
      c.district?.toLowerCase().includes(q) ||
      c.college_code?.toLowerCase().includes(q)
    );
    const matchesFilter = statusFilter === "all" || c.review_status === statusFilter;
    return matchesSearch && matchesFilter;
  });

  if (loading && colleges.length === 0) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "20px", width: "100%" }}>
        <div className={styles.leaderboardCard} style={{ padding: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px", alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <div className={`${styles.skeleton} ${styles.skeletonText}`} style={{ width: "100px", height: "12px" }} />
              <div className={`${styles.skeleton} ${styles.skeletonText}`} style={{ width: "220px", height: "22px" }} />
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <div className={`${styles.skeleton}`} style={{ width: "240px", height: "38px", borderRadius: "8px" }} />
              <div className={`${styles.skeleton}`} style={{ width: "120px", height: "38px", borderRadius: "8px" }} />
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className={`${styles.skeleton} ${styles.skeletonRow}`} style={{ height: "48px", borderRadius: "8px" }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      style={{ display: "flex", flexDirection: "column", gap: "20px", width: "100%" }}
    >
      {error && (
        <div style={{ background: '#fef2f2', color: '#ef4444', padding: '1rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}

      <div className={styles.leaderboardCard}>
        <div className={styles.leaderboardHeader} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
          <div>
            <div className={styles.leaderboardLabel}>MY COLLEGES</div>
            <div className={styles.leaderboardTitle}>Assigned Institutions</div>
          </div>

          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            {/* Search */}
            <div className={styles.searchBox} style={{ margin: 0 }}>
              <Search size={15} className={styles.searchIcon} />
              <input
                type="text"
                className={styles.searchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by code, name, district..."
              />
            </div>

            {/* Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1.5px solid #e2e8f0",
                fontSize: "13.5px",
                outline: "none",
                background: "#fff",
                color: "#334155"
              }}
            >
              <option value="all">All Reviews</option>
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Revision Requested">Revision Requested</option>
            </select>
          </div>
        </div>

        <table className={styles.leaderboardTable}>
          <thead>
            <tr>
              <th>College Name</th>
              <th>District</th>
              <th>Application</th>
              <th>Review Status</th>
              <th style={{ minWidth: '260px' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredColleges.length > 0 ? filteredColleges.map((c, idx) => {
              const displayAppStatus = statusLabelMap[c.application_status] || c.application_status;
              return (
                <tr key={`${c.college_code}-${idx}`}>
                  <td className={styles.collegeNameCell} style={{ fontWeight: 600 }}>
                    {c.college_name}
                    <div style={{ fontSize: "11px", color: "#94a3b8", fontWeight: 400, marginTop: "2px" }}>
                      AISHE: {c.college_code}
                    </div>
                  </td>
                  <td>{c.district}</td>
                  <td>
                    {(() => {
                      const statusStyle = STATUS_STYLES[displayAppStatus] || STATUS_STYLES['Not Started'];
                      return (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '4px 10px',
                            borderRadius: '12px',
                            fontSize: '11px',
                            fontWeight: 700,
                            background: statusStyle.bg,
                            color: statusStyle.color,
                            border: statusStyle.border,
                            textTransform: 'uppercase',
                            letterSpacing: '0.02em',
                          }}
                        >
                          <span
                            style={{
                              width: '6px',
                              height: '6px',
                              borderRadius: '50%',
                              background: statusStyle.dot,
                              display: 'inline-block'
                            }}
                          />
                          {displayAppStatus}
                        </span>
                      );
                    })()}
                  </td>
                  <td>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: '4px',
                      fontSize: '0.75rem', fontWeight: 600, padding: '3px 10px',
                      borderRadius: '12px', color: REVIEW_STATUS_COLORS[c.review_status] || '#94a3b8',
                      background: `${REVIEW_STATUS_COLORS[c.review_status] || '#94a3b8'}15`,
                    }}>
                      {c.review_status === 'Completed' ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                      {c.review_status}
                    </span>
                  </td>
                  <td>
                    <div className={styles.actionGroup}>
                      <button 
                        className={styles.reviewBtn}
                        onClick={() => {
                          if (!c.college_user_id || c.application_status === 'not_started') {
                            alert('This institution has not started their application yet.');
                            return;
                          }
                          navigate(`/mentor/dashboard/applications/${c.college_user_id}`);
                        }}
                        title="View Application Details"
                      >
                        <Eye size={14} /> View
                      </button>
                      {c.college_user_id && c.application_status !== 'not_started' && c.application_status !== 'draft' && (
                      <button
                        className={styles.reviewBtn}
                        style={{ background: '#8b5cf6', color: '#fff' }}
                        onClick={() => openReviewModal(c)}
                        title="Submit Review & Recommendation"
                      >
                        <MessageSquare size={14} /> Review
                      </button>
                    )}
                    </div>
                  </td>
                </tr>
              );
            }) : (
              <tr>
                <td colSpan="5" style={{ textAlign: "center", padding: "2rem", color: "#94a3b8" }}>
                  No colleges match the filters or search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>



      {/* Review & Recommendation Modal */}
      <AnimatePresence>
        {reviewModalOpen && (
          <motion.div 
            className={styles.modalOverlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div 
              className={styles.modalContent} 
              style={{ maxWidth: '640px' }}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", duration: 0.25 }}
            >
              <div className={styles.modalHeader}>
                <h3>Review & Recommendation — {selectedApp?.college_name}</h3>
                <button className={styles.closeBtn} onClick={() => setReviewModalOpen(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className={styles.modalBody} style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                {reviewLoading ? (
                  <p style={{ textAlign: 'center', padding: '2rem' }}>Loading review data...</p>
                ) : (
                  <>
                    {/* Decision */}
                    <div style={{ marginBottom: '1.25rem' }}>
                      <label style={{ fontWeight: 600, fontSize: '0.85rem', color: '#374151', display: 'block', marginBottom: '8px' }}>
                        Your Decision *
                      </label>
                      <div style={{ display: 'flex', gap: '12px' }}>
                        <button
                          type="button"
                          onClick={() => setReviewData(prev => ({ ...prev, decision: 'shortlisted' }))}
                          style={{
                            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                            padding: '12px 16px', borderRadius: '10px', cursor: 'pointer', fontWeight: 600,
                            fontSize: '0.88rem', transition: 'all 0.2s',
                            border: reviewData.decision === 'shortlisted' ? '2px solid #22c55e' : '1.5px solid #e5e7eb',
                            background: reviewData.decision === 'shortlisted' ? '#f0fdf4' : '#fafafa',
                            color: reviewData.decision === 'shortlisted' ? '#15803d' : '#6b7280',
                          }}
                        >
                          <ThumbsUp size={16} /> Recommend
                        </button>
                        <button
                          type="button"
                          onClick={() => setReviewData(prev => ({ ...prev, decision: 'rejected' }))}
                          style={{
                            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                            padding: '12px 16px', borderRadius: '10px', cursor: 'pointer', fontWeight: 600,
                            fontSize: '0.88rem', transition: 'all 0.2s',
                            border: reviewData.decision === 'rejected' ? '2px solid #ef4444' : '1.5px solid #e5e7eb',
                            background: reviewData.decision === 'rejected' ? '#fef2f2' : '#fafafa',
                            color: reviewData.decision === 'rejected' ? '#b91c1c' : '#6b7280',
                          }}
                        >
                          <ThumbsDown size={16} /> Not Recommend
                        </button>
                      </div>
                    </div>

                    {/* Remarks (mandatory) */}
                    <div style={{ marginBottom: '1.25rem' }}>
                      <label style={{ fontWeight: 600, fontSize: '0.85rem', color: '#374151', display: 'block', marginBottom: '6px' }}>
                        Remarks & Observations <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <textarea
                        className={styles.reasonTextarea}
                        placeholder="Provide your observations, rationale for your decision, and any feedback for the institution..."
                        value={reviewData.overall_observations}
                        onChange={(e) => {
                          setReviewData(prev => ({ ...prev, overall_observations: e.target.value }));
                          if (e.target.value.trim()) setRemarksError('');
                        }}
                        rows={4}
                        style={remarksError ? { borderColor: '#ef4444' } : {}}
                      />
                      {remarksError && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', color: '#ef4444', fontSize: '0.78rem', fontWeight: 500 }}>
                          <AlertCircle size={12} />
                          <span>{remarksError}</span>
                        </div>
                      )}
                    </div>

                    {/* Recommendations for Improvement */}
                    <div style={{ marginBottom: '1.25rem' }}>
                      <label style={{ fontWeight: 600, fontSize: '0.85rem', color: '#374151', display: 'block', marginBottom: '6px' }}>
                        Recommendations for Improvement
                      </label>
                      <textarea
                        className={styles.reasonTextarea}
                        placeholder="Suggest improvements the college should make..."
                        value={reviewData.recommendations}
                        onChange={(e) => setReviewData(prev => ({ ...prev, recommendations: e.target.value }))}
                        rows={3}
                      />
                    </div>

                    {/* Section Feedback */}
                    <div style={{ marginBottom: '0.5rem' }}>
                      <label style={{ fontWeight: 600, fontSize: '0.85rem', color: '#374151', display: 'block', marginBottom: '8px' }}>
                        Section-Level Feedback (Optional)
                      </label>
                      {['annexure_1', 'annexure_2', 'action_plan', 'documents'].map((section) => {
                        const labels = {
                          annexure_1: 'Institutional Profile (Annexure I)',
                          annexure_2: 'Self-Assessment (Annexure II)',
                          action_plan: 'Action Plan (Annexure III)',
                          documents: 'Supporting Documents',
                        };
                        return (
                          <div key={section} style={{ marginBottom: '10px' }}>
                            <label style={{ fontSize: '0.78rem', color: '#6b7280', display: 'block', marginBottom: '4px' }}>
                              {labels[section]}
                            </label>
                            <input
                              type="text"
                              placeholder={`Comments on ${labels[section]}...`}
                              value={reviewData.section_feedback?.[section]?.comments || ''}
                              onChange={(e) => setReviewData(prev => ({
                                ...prev,
                                section_feedback: {
                                  ...prev.section_feedback,
                                  [section]: {
                                    ...prev.section_feedback?.[section],
                                    comments: e.target.value,
                                  },
                                },
                              }))}
                              style={{
                                width: '100%', padding: '8px 12px', borderRadius: '6px',
                                border: '1.5px solid #e5e7eb', fontSize: '0.82rem', outline: 'none',
                                background: '#fafafa',
                              }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
              <div className={styles.modalFooter}>
                <button className={styles.cancelBtn} onClick={() => setReviewModalOpen(false)}>Cancel</button>
                <button
                  className={styles.submitDeclineBtn}
                  style={{ background: reviewData.decision === 'shortlisted' ? '#22c55e' : '#ef4444' }}
                  onClick={submitReview}
                  disabled={reviewLoading}
                >
                  {reviewLoading ? 'Submitting...' : (reviewData.decision === 'shortlisted' ? 'Submit — Recommend' : 'Submit — Not Recommend')}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default MentorCollegesTab;
