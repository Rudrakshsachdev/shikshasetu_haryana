import React, { useState, useEffect } from "react";
import { 
  Eye, Send, FileText, ClipboardList, Star, AlertCircle, 
  CheckCircle, XCircle, X, Search, Bell, ChevronDown, 
  Menu, Users, Settings, LayoutDashboard, FolderOpen, 
  UserCircle, CheckCircle2, ShieldAlert, MessageSquare,
  BookOpen, Activity, Clock
} from "lucide-react";
import { fetchMentorDashboard, updateApplicationStatus, saveMentorReview, getMentorReview } from "../../services/api";
import { useNavigate } from "react-router-dom";
import styles from "./MentorDashboard.module.css";
import hshecLogo from '../../assets/hshec_logo.png';
import { useAuth } from '../../context/AuthContext';

const NAV_SECTIONS = [
  {
    label: 'OVERVIEW',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'assigned', label: 'My Colleges', icon: FolderOpen },
      { id: 'reviewed', label: 'Reviewed', icon: FileText },
      { id: 'myprofile', label: 'My Profile', icon: UserCircle },
    ],
  }
];

const STAT_COLORS = ["#f97316", "#3b82f6", "#22c55e", "#ef4444"];

const STATUS_CLASS = {
  "Pending Review": "cBadgePending",
  "Under Review": "cBadgePending",
  "Draft": "cBadgePending",
  Reviewed: "cBadgeReviewed",
  Recommended: "cBadgeRecommended",
  Approved: "cBadgeRecommended",
  "Not Recommended": "cBadgeNotRecommended",
  "Not Started": "cBadgePending",
};

const REVIEW_STATUS_COLORS = {
  "Not Started": "#94a3b8",
  "In Progress": "#f97316",
  "Completed": "#22c55e",
  "Revision Requested": "#ef4444",
};

const MentorDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Shell State
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [isLive, setIsLive] = useState(true);
  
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

  const userFirstName = user?.first_name || "Mentor";
  const userFullName = user?.email || "mentor@haryana.gov.in";
  const userInitials = (user?.first_name?.[0] || "M").toUpperCase();
  const userRole = "Mentor";
  const activeNav = 'dashboard';
  const activeAY = data?.academic_year || 'AY 2025–26';

  const triggerToast = (msg, type = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => {
      setToastMessage('');
    }, 4000);
  };

  const loadData = async () => {
    try {
      const result = await fetchMentorDashboard();
      setData(result);
    } catch (err) {
      setError(err.message || "Failed to load mentor dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApprove = async (collegeUserId) => {
    if (!window.confirm("Are you sure you want to recommend this application?")) return;
    try {
      setLoading(true);
      await updateApplicationStatus(collegeUserId, "shortlisted", "Application recommended by mentor.");
      triggerToast("Application recommended successfully.");
      await loadData();
    } catch (err) {
      alert(err.message || "Failed to approve application.");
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
      await loadData();
    } catch (err) {
      alert(err.message || "Failed to decline application.");
      setLoading(false);
    }
  };

  // Review Modal handlers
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
      await loadData();
    } catch (err) {
      alert(err.message || "Failed to save review.");
    } finally {
      setReviewLoading(false);
    }
  };

  // Filter assignments by search query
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

  if (loading) {
    return <div style={{ padding: '2rem' }}>Loading dashboard data...</div>;
  }

  return (
    <div className={styles.dashboardRoot}>
      
      {/* ── TOAST NOTIFICATION ── */}
      {toastMessage && (
        <div className={`${styles.toastPopup} ${styles[toastType]}`}>
          {toastType === 'success' ? <CheckCircle2 size={18} /> : <ShieldAlert size={18} />}
          <span>{toastMessage}</span>
          <button className={styles.toastClose} onClick={() => setToastMessage('')}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* ── SIDEBAR ── */}
      <aside className={`${styles.sidebar} ${mobileMenuOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.sidebarHeader}>
          <div className={styles.brandIcon}>
            <img src={hshecLogo} alt="HSHEC Logo" className={styles.brandLogoImg} />
          </div>
          <div className={styles.brandText}>
            <span className={styles.brandName}>ShikshaSetu</span>
            <span className={styles.brandSub}>MENTOR PORTAL</span>
          </div>
        </div>

        <nav className={styles.sidebarNav}>
          {NAV_SECTIONS.map((section) => (
            <div key={section.label} className={styles.navGroup}>
              <div className={styles.navGroupLabel}>{section.label}</div>
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    className={`${styles.navItem} ${isActive ? styles.navItemActive : ''}`}
                    onClick={() => {
                      if (item.id === 'dashboard') {
                         navigate('/mentor/dashboard');
                      }
                      setMobileMenuOpen(false);
                    }}
                  >
                    <span className={styles.navItemIcon}>
                      <Icon size={18} />
                    </span>
                    <span className={styles.navItemLabel}>{item.label}</span>
                    {isActive && <span className={styles.activeDot} />}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className={styles.sidebarFooter} onClick={() => setShowProfileDropdown(!showProfileDropdown)}>
          <div className={styles.footerAvatar}>{userInitials}</div>
          <div className={styles.footerInfo}>
            <div className={styles.footerName}>{userFullName}</div>
            <div className={styles.footerRole}>{userRole}</div>
          </div>
          <ChevronDown size={14} className={styles.footerChevron} />
          
          {showProfileDropdown && (
            <div className={styles.profileDropdown}>
              <div className={styles.dropdownHeader}>
                <strong>{userRole}</strong>
                <span>{userFullName}</span>
              </div>
              <div className={styles.dropdownDivider} />
              <div className={styles.dropdownItem} onClick={() => triggerToast('Profile settings coming soon', 'warning')}>
                <UserCircle size={14} /> View Profile
              </div>
              <div className={`${styles.dropdownItem} ${styles.logout}`} onClick={async () => {
                await logout();
                navigate("/auth/login", { replace: true });
              }}>
                Exit Session
              </div>
            </div>
          )}
        </div>
      </aside>

      {mobileMenuOpen && (
        <div className={styles.mobileOverlay} onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* ── MAIN PANEL ── */}
      <div className={styles.mainPanel}>
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            <button className={styles.menuBtn} onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              <Menu size={20} />
            </button>
            <h1 className={styles.topbarTitle}>Mentor Dashboard</h1>
          </div>
          <div className={styles.topbarRight}>
            <div className={styles.searchBox}>
              <Search size={15} className={styles.searchIcon} />
              <input
                type="text"
                className={styles.searchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search colleges..."
              />
            </div>
            <span className={styles.ayBadge}>{activeAY}</span>
            <span className={styles.livePill} onClick={() => setIsLive(!isLive)}>
              <span className={`${styles.liveDot} ${isLive ? '' : styles.paused}`} />
              {isLive ? 'Live' : 'Paused'}
            </span>
             <div className={styles.topbarAvatar} onClick={() => setShowProfileDropdown(true)}>{userInitials}</div>
          </div>
        </header>

        <div className={styles.contentArea}>
          {error && <div style={{ background: '#fef2f2', color: '#ef4444', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}><AlertCircle size={16} /> {error}</div>}
          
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
              <div key={stat.title} className={styles.kpiCard}>
                <div className={styles.kpiCardAccent} style={{ background: STAT_COLORS[i % STAT_COLORS.length] }} />
                <div className={styles.kpiCardIcon} style={{ background: `${STAT_COLORS[i % STAT_COLORS.length]}1A`, color: STAT_COLORS[i % STAT_COLORS.length] }}>
                  <FolderOpen size={18} />
                </div>
                <div className={styles.kpiCardLabel}>{stat.title}</div>
                <div className={styles.kpiCardValue}>{stat.value}</div>
              </div>
            ))}
          </div>

          {/* Assigned Colleges Table */}
          <div className={styles.leaderboardCard}>
            <div className={styles.leaderboardHeader}>
              <div>
                <div className={styles.leaderboardLabel}>MY COLLEGES</div>
                <div className={styles.leaderboardTitle}>Assigned Institutions</div>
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
                    <td className={styles.collegeNameCell} style={{fontWeight: 600}}>{app.collegeName}</td>
                    <td>{app.district}</td>
                    <td>{app.submittedOn}</td>
                    <td>
                      <span className={`${styles.cBadge} ${styles[STATUS_CLASS[app.status]] || styles.cBadgePending}`}>
                        {app.status}
                      </span>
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
                            navigate(`/admin/dashboard/applications/college-profile/${navId}/view`);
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
                <button className={styles.qaBtn}><ClipboardList size={18} /><span>View All Colleges</span></button>
                <button className={styles.qaBtn}><Send size={18} /><span>Submit Reviews</span></button>
                <button className={styles.qaBtn}><FileText size={18} /><span>View Reports</span></button>
              </div>
            </div>

            <div className={styles.chartCard}>
              <h4 className={styles.cardSectionTitle}>
                <Star size={16} style={{marginRight: '8px'}} /> Mentor Review Guide
              </h4>
              <p className={styles.kpiSubtitle}>Evaluate each assigned college on the following dimensions:</p>
              <ol className={styles.kpiList}>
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
              </ol>
            </div>
          </div>

        </div>
      </div>

      {/* Decline Reason Modal */}
      {declineModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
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
          </div>
        </div>
      )}

      {/* Review & Feedback Modal */}
      {reviewModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent} style={{ maxWidth: '640px' }}>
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
          </div>
        </div>
      )}
    </div>
  );
};

export default MentorDashboard;
