import React, { useState, useEffect } from "react";
import { 
  Eye, Clock, Search, FolderOpen,
  MessageSquare, X, CheckCircle2, ShieldAlert, AlertCircle,
  Star, ClipboardList, Send, FileText, ThumbsUp, ThumbsDown
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { fetchMentorDashboard, updateApplicationStatus, saveMentorReview, getMentorReview } from "../../../services/api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { getRoleRoutePrefix } from "../../../utils/auth";
import { formatToIST } from "../../../utils/date";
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
  'Resubmitted': { bg: '#f0f9ff', color: '#0284c7', border: '1px solid #bae6fd', dot: '#0ea5e9' },
  'resubmitted': { bg: '#f0f9ff', color: '#0284c7', border: '1px solid #bae6fd', dot: '#0ea5e9' },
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
    decision: 'shortlisted', // 'shortlisted' = Recommend, 'rejected' = Not Recommend
    section_feedback: {},
  });
  const [reviewLoading, setReviewLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState("success");
  const [remarksError, setRemarksError] = useState('');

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


  const openReviewModal = async (app) => {
    setSelectedApp(app);
    setReviewLoading(true);
    setReviewModalOpen(true);
    setRemarksError('');
    
    try {
      const existing = await getMentorReview(app.collegeUserId);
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
      // Determine review status based on decision
      const reviewStatus = reviewData.decision === 'shortlisted' ? 'completed' : 'revision_requested';
      await saveMentorReview(selectedApp.collegeUserId, {
        ...reviewData,
        status: reviewStatus,
      });
      // Also update the application status
      await updateApplicationStatus(
        selectedApp.collegeUserId,
        reviewData.decision,
        reviewData.overall_observations
      );
      triggerToast(
        reviewData.decision === 'shortlisted'
          ? 'Application recommended successfully.'
          : 'Application marked as not recommended.'
      );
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
                <td>{formatToIST(app.submittedOn)}</td>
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
                    {app.reviewStatus === 'Completed' ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                    {app.reviewStatus}
                  </span>
                </td>
                <td>
                  <div className={styles.actionGroup}>
                    <button 
                      className={styles.reviewBtn}
                      onClick={() => {
                        if (!app.collegeUserId) {
                          alert('This institution has not started their application yet.');
                          return;
                        }
                        navigate(`/mentor/dashboard/applications/${app.collegeUserId}`);
                      }}
                      title="View Application"
                    >
                      <Eye size={14} /> View
                    </button>
                    {app.collegeUserId && app.applicationStatus !== 'not_started' && app.applicationStatus !== 'draft' && (
                      <button
                        className={styles.reviewBtn}
                        style={{ background: '#8b5cf6', color: '#fff' }}
                        onClick={() => openReviewModal(app)}
                        title="Submit Review & Recommendation"
                      >
                        <MessageSquare size={14} /> Review
                      </button>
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
                <h3>Review & Recommendation — {selectedApp?.collegeName}</h3>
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

export default MentorDashboardTab;
