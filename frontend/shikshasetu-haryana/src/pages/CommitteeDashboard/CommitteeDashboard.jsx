import React, { useState, useEffect } from "react";
import { 
  Eye, Send, FileText, ClipboardList, Star, AlertCircle, 
  CheckCircle, XCircle, X, Search, Bell, ChevronDown, 
  Menu, Users, Settings, LayoutDashboard, FolderOpen, 
  UserCircle, CheckCircle2, ShieldAlert
} from "lucide-react";
import { fetchCommitteeDashboard, updateApplicationStatus } from "../../services/api";
import { evaluationKPIs } from "../../data/mockSchemeData";
import { useNavigate } from "react-router-dom";
import styles from "./CommitteeDashboard.module.css";
import hshecLogo from '../../assets/hshec_logo.png';
import { useAuth } from '../../context/AuthContext';

const NAV_SECTIONS = [
  {
    label: 'OVERVIEW',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'assigned', label: 'My Assignments', icon: FolderOpen },
      { id: 'reviewed', label: 'Reviewed', icon: FileText },
      { id: 'myprofile', label: 'My Profile', icon: UserCircle },
    ],
  }
];

const STAT_COLORS = ["#f97316", "#3b82f6", "#22c55e", "#ef4444"];

const STATUS_CLASS = {
  "Pending Review": "cBadgePending",
  Reviewed: "cBadgeReviewed",
  Recommended: "cBadgeRecommended",
  "Not Recommended": "cBadgeNotRecommended",
};

const CommitteeDashboard = () => {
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
  
  // Modal State
  const [declineModalOpen, setDeclineModalOpen] = useState(false);
  const [selectedAppId, setSelectedAppId] = useState(null);
  const [declineReason, setDeclineReason] = useState("");

  const userFirstName = "Committee";
  const userFullName = user?.email || "committee@haryana.gov.in";
  const userInitials = "C";
  const userRole = "Screening Committee";
  const activeNav = 'dashboard';
  const activeAY = 'AY 2025–26';

  const triggerToast = (msg, type = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => {
      setToastMessage('');
    }, 4000);
  };

  const loadData = async () => {
    try {
      const result = await fetchCommitteeDashboard();
      setData(result);
    } catch (err) {
      setError(err.message || "Failed to load committee dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApprove = async (collegeUserId) => {
    if (!window.confirm("Are you sure you want to approve (recommend) this application?")) return;
    try {
      setLoading(true);
      await updateApplicationStatus(collegeUserId, "shortlisted", "Application recommended by screening committee.");
      triggerToast("Application approved successfully.");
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
            <span className={styles.brandSub}>HARYANA GOVT.</span>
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
                         navigate('/committee/dashboard');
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
              <div className={styles.dropdownItem} onClick={() => triggerToast('Profile restricted', 'warning')}>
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
            <h1 className={styles.topbarTitle}>Dashboard</h1>
          </div>
          <div className={styles.topbarRight}>
            <div className={styles.searchBox}>
              <Search size={15} className={styles.searchIcon} />
              <input
                type="text"
                className={styles.searchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search applications..."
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
              <div className={styles.greetingKicker}>Screening & Evaluation</div>
              <h2 className={styles.greetingTitle}>Screening Committee 👋</h2>
              <p className={styles.greetingSub}>
                Review assigned applications and submit evaluation recommendations.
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

          {/* Assigned Applications Table */}
          <div className={styles.leaderboardCard}>
            <div className={styles.leaderboardHeader}>
              <div>
                <div className={styles.leaderboardLabel}>ASSIGNMENTS</div>
                <div className={styles.leaderboardTitle}>Assigned Applications</div>
              </div>
            </div>
            <table className={styles.leaderboardTable}>
              <thead>
                <tr>
                  <th>College Name</th>
                  <th>District</th>
                  <th>Submitted On</th>
                  <th>Score</th>
                  <th>Status</th>
                  <th style={{ minWidth: '220px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {data?.assignments?.length > 0 ? data.assignments.map((app, idx) => (
                  <tr key={`${app.collegeName}-${idx}`}>
                    <td className={styles.collegeNameCell} style={{fontWeight: 600}}>{app.collegeName}</td>
                    <td>{app.district}</td>
                    <td>{app.submittedOn}</td>
                    <td>
                      <span className={styles.scoreLabel}>{app.score}</span>
                    </td>
                    <td>
                      <span className={`${styles.cBadge} ${styles[STATUS_CLASS[app.status]] || styles.cBadgePending}`}>
                        {app.status}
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
                          title="Review Application"
                        >
                          <Eye size={14} /> Review
                        </button>
                        <button 
                          className={styles.approveBtn}
                          onClick={() => handleApprove(app.collegeUserId)}
                          title="Approve / Recommend"
                        >
                          <CheckCircle size={14} /> Approve
                        </button>
                        <button 
                          className={styles.declineBtn}
                          onClick={() => handleDeclineClick(app.collegeUserId)}
                          title="Decline / Reject"
                        >
                          <XCircle size={14} /> Decline
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center", padding: "2rem" }}>No applications assigned.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Bottom Grid: Quick Actions + KPI Card */}
          <div className={styles.chartsRow}>
            <div className={styles.chartCard}>
              <h4 className={styles.cardSectionTitle}>Quick Actions</h4>
              <div className={styles.qaList}>
                <button className={styles.qaBtn}><ClipboardList size={18} /><span>Start Review</span></button>
                <button className={styles.qaBtn}><Send size={18} /><span>Submit Recommendations</span></button>
                <button className={styles.qaBtn}><FileText size={18} /><span>View Final Report</span></button>
              </div>
            </div>

            <div className={styles.chartCard}>
              <h4 className={styles.cardSectionTitle}>
                <Star size={16} style={{marginRight: '8px'}} /> Evaluation Criteria
              </h4>
              <p className={styles.kpiSubtitle}>Assess each college on the following 6 key performance indicators:</p>
              <ol className={styles.kpiList}>
                {evaluationKPIs.map((kpi, i) => (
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
    </div>
  );
};

export default CommitteeDashboard;
