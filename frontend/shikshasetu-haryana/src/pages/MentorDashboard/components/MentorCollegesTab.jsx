import React, { useState, useEffect } from "react";
import { 
  Eye, CheckCircle, XCircle, Clock, Search, 
  MessageSquare, X, CheckCircle2, ShieldAlert, AlertCircle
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
    overall_rating: null,
    status: 'in_progress',
    section_feedback: {},
  });
  const [reviewLoading, setReviewLoading] = useState(false);

  // Decline Modal State
  const [declineModalOpen, setDeclineModalOpen] = useState(false);
  const [selectedAppId, setSelectedAppId] = useState(null);
  const [declineReason, setDeclineReason] = useState("");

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

  const handleApprove = async (collegeUserId) => {
    if (!window.confirm("Are you sure you want to recommend this application?")) return;
    try {
      setLoading(true);
      await updateApplicationStatus(collegeUserId, "shortlisted", "Application recommended by mentor.");
      triggerToast("Application recommended successfully.");
      await loadColleges();
    } catch (err) {
      alert(err.message || "Failed to recommend application.");
      setLoading(false);
    }
  };

  const handleDeclineClick = (collegeUserId) => {
    setSelectedAppId(collegeUserId);
    setDeclineReason("");
    setDeclineModalOpen(true);
  };

  const submitDecline = async () => {
    if (!declineReason.trim()) {
      alert("Please provide a reason for declining.");
      return;
    }
    try {
      setDeclineModalOpen(false);
      setLoading(true);
      await updateApplicationStatus(selectedAppId, "rejected", declineReason);
      triggerToast("Application returned/declined.");
      await loadColleges();
    } catch (err) {
      alert(err.message || "Failed to decline application.");
      setLoading(false);
    }
  };

  const openReviewModal = async (app) => {
    setSelectedApp(app);
    setReviewLoading(true);
    setReviewModalOpen(true);
    
    try {
      const existing = await getMentorReview(app.college_user_id);
      if (existing?.exists) {
        setReviewData({
          overall_observations: existing.overall_observations || '',
          recommendations: existing.recommendations || '',
          overall_rating: existing.overall_rating || null,
          status: existing.status || 'in_progress',
          section_feedback: existing.section_feedback || {},
        });
      } else {
        setReviewData({
          overall_observations: '',
          recommendations: '',
          overall_rating: null,
          status: 'in_progress',
          section_feedback: {},
        });
      }
    } catch {
      setReviewData({
        overall_observations: '',
        recommendations: '',
        overall_rating: null,
        status: 'in_progress',
        section_feedback: {},
      });
    } finally {
      setReviewLoading(false);
    }
  };

  const submitReview = async () => {
    if (!reviewData.overall_observations.trim()) {
      alert("Please add your observations before submitting.");
      return;
    }
    try {
      setReviewLoading(true);
      await saveMentorReview(selectedApp.college_user_id, reviewData);
      triggerToast("Review saved successfully.");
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
                      {c.review_status === 'Completed' ? <CheckCircle size={12} /> : <Clock size={12} />}
                      {c.review_status}
                    </span>
                  </td>
                  <td>
                    <div className={styles.actionGroup}>
                      <button 
                        className={styles.reviewBtn}
                        onClick={() => {
                          const navId = c.college_user_id || c.college_code;
                          if (!navId) {
                            alert('This institution has not started their application yet.');
                            return;
                          }
                          const prefix = getRoleRoutePrefix(user?.role);
                          navigate(`${prefix}/college-profile/${navId}/view`);
                        }}
                        title="View Application Details"
                      >
                        <Eye size={14} /> View
                      </button>
                      {c.college_user_id && c.application_status !== 'not_started' && c.application_status !== 'draft' && (
                        <>
                          <button
                            className={styles.reviewBtn}
                            style={{ background: '#8b5cf6', color: '#fff' }}
                            onClick={() => openReviewModal(c)}
                            title="Add Review & Feedback"
                          >
                            <MessageSquare size={14} /> Review
                          </button>
                          <button 
                            className={styles.approveBtn}
                            onClick={() => handleApprove(c.college_user_id)}
                            title="Recommend"
                          >
                            <CheckCircle size={14} /> Recommend
                          </button>
                          <button 
                            className={styles.declineBtn}
                            onClick={() => handleDeclineClick(c.college_user_id)}
                            title="Decline"
                          >
                            <XCircle size={14} /> Decline
                          </button>
                        </>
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

      {/* Decline Reason Modal */}
      <AnimatePresence>
        {declineModalOpen && (
          <motion.div 
            className={styles.modalOverlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div 
              className={styles.modalContent}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", duration: 0.25 }}
            >
              <div className={styles.modalHeader}>
                <h3>Decline Application</h3>
                <button className={styles.closeBtn} onClick={() => setDeclineModalOpen(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className={styles.modalBody}>
                <p>Please provide a reason for declining this application. This will be visible to the college.</p>
                <textarea
                  className={styles.reasonTextarea}
                  placeholder="Enter decline reason here..."
                  value={declineReason}
                  onChange={(e) => setDeclineReason(e.target.value)}
                  rows={5}
                />
              </div>
              <div className={styles.modalFooter}>
                <button className={styles.cancelBtn} onClick={() => setDeclineModalOpen(false)}>Cancel</button>
                <button className={styles.submitDeclineBtn} onClick={submitDecline}>Submit Decline</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Review & Feedback Modal */}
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
                <h3>Review — {selectedApp?.college_name}</h3>
                <button className={styles.closeBtn} onClick={() => setReviewModalOpen(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className={styles.modalBody} style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                {reviewLoading ? (
                  <p style={{ textAlign: 'center', padding: '2rem' }}>Loading review data...</p>
                ) : (
                  <>
                    {/* Rating */}
                    <div style={{ marginBottom: '1.25rem' }}>
                      <label style={{ fontWeight: 600, fontSize: '0.85rem', color: '#374151', display: 'block', marginBottom: '6px' }}>
                        Overall Rating
                      </label>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {[1, 2, 3, 4, 5].map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setReviewData(prev => ({ ...prev, overall_rating: r }))}
                            style={{
                              width: '40px', height: '40px', borderRadius: '8px', border: 'none',
                              cursor: 'pointer', fontSize: '1rem', fontWeight: 700,
                              background: reviewData.overall_rating >= r ? '#f97316' : '#f3f4f6',
                              color: reviewData.overall_rating >= r ? '#fff' : '#6b7280',
                              transition: 'all 0.2s',
                            }}
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Review Status */}
                    <div style={{ marginBottom: '1.25rem' }}>
                      <label style={{ fontWeight: 600, fontSize: '0.85rem', color: '#374151', display: 'block', marginBottom: '6px' }}>
                        Review Status
                      </label>
                      <select
                        value={reviewData.status}
                        onChange={(e) => setReviewData(prev => ({ ...prev, status: e.target.value }))}
                        style={{
                          width: '100%', padding: '10px 14px', borderRadius: '8px',
                          border: '1.5px solid #e5e7eb', fontSize: '0.85rem', color: '#374151',
                          background: '#fafafa', outline: 'none',
                        }}
                      >
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="revision_requested">Revision Requested</option>
                      </select>
                    </div>

                    {/* Observations */}
                    <div style={{ marginBottom: '1.25rem' }}>
                      <label style={{ fontWeight: 600, fontSize: '0.85rem', color: '#374151', display: 'block', marginBottom: '6px' }}>
                        Observations *
                      </label>
                      <textarea
                        className={styles.reasonTextarea}
                        placeholder="Enter your observations about this college's application..."
                        value={reviewData.overall_observations}
                        onChange={(e) => setReviewData(prev => ({ ...prev, overall_observations: e.target.value }))}
                        rows={4}
                      />
                    </div>

                    {/* Recommendations */}
                    <div style={{ marginBottom: '1.25rem' }}>
                      <label style={{ fontWeight: 600, fontSize: '0.85rem', color: '#374151', display: 'block', marginBottom: '6px' }}>
                        Recommendations for Improvement
                      </label>
                      <textarea
                        className={styles.reasonTextarea}
                        placeholder="Suggest improvements the college should make..."
                        value={reviewData.recommendations}
                        onChange={(e) => setReviewData(prev => ({ ...prev, recommendations: e.target.value }))}
                        rows={4}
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
                  style={{ background: '#8b5cf6' }}
                  onClick={submitReview}
                  disabled={reviewLoading}
                >
                  {reviewLoading ? 'Saving...' : 'Save Review'}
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
