import React, { useState, useEffect } from "react";
import { 
  Eye, CheckCircle, XCircle, Clock, Search, FolderOpen,
  MessageSquare, X, CheckCircle2, ShieldAlert, AlertCircle,
  Star, ClipboardList, Send, FileText
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { fetchMentorDashboard, updateApplicationStatus, saveMentorReview, getMentorReview } from "../../../services/api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { getRoleRoutePrefix } from "../../../utils/auth";
import styles from "../MentorDashboard.module.css";

const STAT_COLORS = ["#f97316", "#3b82f6", "#22c55e", "#ef4444"];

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

const MentorDashboardTab = ({ setActiveNav }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  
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
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState("success");

  const userFirstName = user?.first_name || "Mentor";

  const triggerToast = (msg, type = "success") => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => {
      setToastMessage("");
    }, 4000);
  };

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const result = await fetchMentorDashboard();
      setData(result);
    } catch (err) {
      setError(err.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleApprove = async (collegeUserId) => {
    if (!window.confirm("Are you sure you want to recommend this application?")) return;
    try {
      setLoading(true);
      await updateApplicationStatus(collegeUserId, "shortlisted", "Application recommended by mentor.");
      triggerToast("Application recommended successfully.");
      await loadDashboardData();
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
      triggerToast("Application declined.");
      await loadDashboardData();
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
      const existing = await getMentorReview(app.collegeUserId);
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
      await saveMentorReview(selectedApp.collegeUserId, reviewData);
      triggerToast("Review saved successfully.");
      setReviewModalOpen(false);
      await loadDashboardData();
    } catch (err) {
      alert(err.message || "Failed to save review.");
    } finally {
      setReviewLoading(false);
    }
  };

  const filteredAssignments = data?.assignments?.filter((app) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      app.collegeName?.toLowerCase().includes(q) ||
      app.district?.toLowerCase().includes(q) ||
      app.collegeCode?.toLowerCase().includes(q) ||
      app.status?.toLowerCase().includes(q)
    );
  });

  if (loading && !data) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "24px", width: "100%" }}>
        {/* Shimmer Greeting */}
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <div className={`${styles.skeleton} ${styles.skeletonText}`} style={{ width: "140px", height: "14px" }} />
          <div className={`${styles.skeleton} ${styles.skeletonText}`} style={{ width: "320px", height: "32px" }} />
          <div className={`${styles.skeleton} ${styles.skeletonText}`} style={{ width: "480px", height: "16px" }} />
        </div>

        {/* Shimmer Stats KPI Cards */}
        <div className={styles.kpiRow}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className={`${styles.kpiCard} ${styles.skeleton}`} style={{ height: "110px", background: 'none' }} />
          ))}
        </div>

        {/* Shimmer Table */}
        <div className={styles.leaderboardCard} style={{ padding: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px", alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <div className={`${styles.skeleton} ${styles.skeletonText}`} style={{ width: "100px", height: "12px" }} />
              <div className={`${styles.skeleton} ${styles.skeletonText}`} style={{ width: "220px", height: "22px" }} />
            </div>
            <div className={`${styles.skeleton}`} style={{ width: "240px", height: "38px", borderRadius: "8px" }} />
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
      {toastMessage && (
        <div className={`${styles.toastPopup} ${styles[toastType]}`}>
          {toastType === 'success' ? <CheckCircle2 size={18} /> : <ShieldAlert size={18} />}
          <span>{toastMessage}</span>
          <button className={styles.toastClose} onClick={() => setToastMessage('')}>
            <X size={14} />
          </button>
        </div>
      )}

      {error && (
        <div style={{ background: '#fef2f2', color: '#ef4444', padding: '1rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}

      <section className={styles.greetingSection}>
        <div>
          <div className={styles.greetingKicker}>Mentor Review Portal</div>
          <h2 className={styles.greetingTitle}>Welcome, {userFirstName} 👋</h2>
          <p className={styles.greetingSub}>
            Review your assigned colleges, provide feedback, and submit evaluation recommendations.
          </p>
        </div>
      </section>

      {/* Stats Row */}
      <div className={styles.kpiRow}>
        {data?.stats?.map((stat, i) => (
          <motion.div 
            key={stat.title} 
            className={styles.kpiCard}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.08 }}
            whileHover={{ y: -4, boxShadow: "0 6px 16px rgba(0, 0, 0, 0.08)" }}
          >
            <div className={styles.kpiCardAccent} style={{ background: STAT_COLORS[i % STAT_COLORS.length] }} />
            <div className={styles.kpiCardIcon} style={{ background: `${STAT_COLORS[i % STAT_COLORS.length]}1A`, color: STAT_COLORS[i % STAT_COLORS.length] }}>
              <FolderOpen size={18} />
            </div>
            <div className={styles.kpiCardLabel}>{stat.title}</div>
            <div className={styles.kpiCardValue}>{stat.value}</div>
          </motion.div>
        ))}
      </div>

      {/* Assigned Colleges Table */}
      <div className={styles.leaderboardCard}>
        <div className={styles.leaderboardHeader} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
          <div>
            <div className={styles.leaderboardLabel}>MY COLLEGES</div>
            <div className={styles.leaderboardTitle}>Assigned Institutions</div>
          </div>
          
          <div className={styles.searchBox} style={{ margin: 0 }}>
            <Search size={15} className={styles.searchIcon} />
            <input
              type="text"
              className={styles.searchInput}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search colleges..."
            />
          </div>
        </div>

        <table className={styles.leaderboardTable}>
          <thead>
            <tr>
              <th>College Name</th>
              <th>District</th>
              <th>Submitted On</th>
              <th>Status</th>
              <th>Review</th>
              <th style={{ minWidth: '260px' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredAssignments?.length > 0 ? filteredAssignments.map((app, idx) => (
              <tr key={`${app.collegeName}-${idx}`}>
                <td className={styles.collegeNameCell} style={{fontWeight: 600}}>
                  {app.collegeName}
                  <div style={{ fontSize: "11px", color: "#94a3b8", fontWeight: 400, marginTop: "2px" }}>
                    AISHE: {app.collegeCode}
                  </div>
                </td>
                <td>{app.district}</td>
                <td>{app.submittedOn}</td>
                <td>
                  {(() => {
                    const statusStyle = STATUS_STYLES[app.status] || STATUS_STYLES['Not Started'];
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
                        {app.status}
                      </span>
                    );
                  })()}
                </td>
                <td>
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: '4px',
                    fontSize: '0.75rem', fontWeight: 600, padding: '3px 10px',
                    borderRadius: '12px', color: REVIEW_STATUS_COLORS[app.reviewStatus] || '#94a3b8',
                    background: `${REVIEW_STATUS_COLORS[app.reviewStatus] || '#94a3b8'}15`,
                  }}>
                    {app.reviewStatus === 'Completed' ? <CheckCircle size={12} /> : <Clock size={12} />}
                    {app.reviewStatus}
                  </span>
                </td>
                <td>
                  <div className={styles.actionGroup}>
                    <button 
                      className={styles.reviewBtn}
                      onClick={() => {
                        const navId = app.collegeUserId || app.collegeCode;
                        if (!navId) {
                          alert('This institution has not started their application yet.');
                          return;
                        }
                        const prefix = getRoleRoutePrefix(user?.role);
                        navigate(`${prefix}/college-profile/${navId}/view`);
                      }}
                      title="View Application"
                    >
                      <Eye size={14} /> View
                    </button>
                    {app.collegeUserId && app.applicationStatus !== 'not_started' && app.applicationStatus !== 'draft' && (
                      <>
                        <button
                          className={styles.reviewBtn}
                          style={{ background: '#8b5cf6', color: '#fff' }}
                          onClick={() => openReviewModal(app)}
                          title="Add Review & Feedback"
                        >
                          <MessageSquare size={14} /> Review
                        </button>
                        <button 
                          className={styles.approveBtn}
                          onClick={() => handleApprove(app.collegeUserId)}
                          title="Recommend"
                        >
                          <CheckCircle size={14} /> Recommend
                        </button>
                        <button 
                          className={styles.declineBtn}
                          onClick={() => handleDeclineClick(app.collegeUserId)}
                          title="Decline"
                        >
                          <XCircle size={14} /> Decline
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="6" style={{ textAlign: "center", padding: "2rem" }}>
                  {searchQuery ? 'No colleges match your search.' : 'No colleges assigned yet. Contact admin for assignments.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Bottom Grid: Quick Actions + Evaluation Info */}
      <div className={styles.chartsRow}>
        <div className={styles.chartCard}>
          <h4 className={styles.cardSectionTitle}>Quick Actions</h4>
          <div className={styles.qaList}>
            <button className={styles.qaBtn} onClick={() => setActiveNav('assigned')}><ClipboardList size={18} /><span>View All Colleges</span></button>
            <button className={styles.qaBtn} onClick={() => setActiveNav('assigned')}><Send size={18} /><span>Submit Reviews</span></button>
            <button className={styles.qaBtn} onClick={() => setActiveNav('reviewed')}><FileText size={18} /><span>View Reports</span></button>
          </div>
        </div>

        <div className={styles.chartCard}>
          <h4 className={styles.cardSectionTitle}>
            <Star size={16} style={{marginRight: '8px'}} /> Mentor Review Guide
          </h4>
          <p className={styles.kpiSubtitle}>Evaluate each assigned college on the following dimensions:</p>
          <ul className={styles.kpiList}>
            {[
              "Institutional Profile & Infrastructure",
              "Self-Assessment Compliance (NAAC Criteria)",
              "Action Plan Progress & Benchmarks",
              "Student Outcomes & Progression",
              "Faculty Development & Research",
              "Document Verification & Completeness",
            ].map((kpi, i) => (
              <li key={i} className={styles.kpiItem}>
                <span className={styles.kpiNumber}>{i + 1}</span>
                <span>{kpi}</span>
              </li>
            ))}
          </ul>
        </div>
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
                <h3>Review — {selectedApp?.collegeName}</h3>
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

export default MentorDashboardTab;
