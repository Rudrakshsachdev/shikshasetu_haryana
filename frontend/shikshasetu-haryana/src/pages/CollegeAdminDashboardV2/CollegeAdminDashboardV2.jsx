import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  LayoutDashboard, Building2, ListChecks,
  Settings, Search, Bell, ChevronDown,
  ArrowUpRight, TrendingUp,
  Menu, X, CheckCircle2, ShieldAlert, FileText,
  Download, Send, Calendar, Clock, FileSpreadsheet,
  LogOut, AlertCircle, BarChart3,
} from 'lucide-react';
import styles from './CollegeAdminDashboardV2.module.css';
import InstitutionsTab from './components/CollegesTab';
import ShortlistingTab from './components/ShortlistingTab';
import AdminFooter from './components/AdminFooter';
import ActionPlanStatusChart from './components/ActionPlanStatusChart';
import DistrictComplianceChart from './components/DistrictComplianceChart';
import RoadmapProjectionsChart from './components/RoadmapProjectionsChart';
import ComplianceHeatmap from './components/ComplianceHeatmap';
import NaacReadinessRadar from './components/NaacReadinessRadar';
import hshecLogo from '../../assets/hshec_logo.png';
import { useAuth } from '../../context/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchAdminDashboard } from '../../services/api';

/* ── Sidebar Navigation (only functional tabs) ── */
const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'performance', label: 'Institutional Performance', icon: BarChart3 },
  { id: 'institutions', label: 'Institutions', icon: Building2 },
  { id: 'applications', label: 'Applications', icon: FileSpreadsheet },
  { id: 'shortlisting', label: 'Shortlisting', icon: ListChecks },
  { id: 'settings', label: 'Settings', icon: Settings },
];

/* ── KPI Icon Map ── */
const KPI_ICON_MAP = {
  FileText,
  FlaskConical: Clock,
  BarChart3: TrendingUp,
  SlidersHorizontal: AlertCircle,
};

const KPI_COLOR_MAP = {
  'Total Applications': { accent: '#f97316', bg: 'rgba(249,115,22,0.12)', color: '#f97316' },
  'Under Review': { accent: '#3b82f6', bg: 'rgba(59,130,246,0.12)', color: '#3b82f6' },
  'Shortlisted': { accent: '#8b5cf6', bg: 'rgba(139,92,246,0.12)', color: '#8b5cf6' },
  'Rejected': { accent: '#ef4444', bg: 'rgba(239,68,68,0.12)', color: '#ef4444' },
};

/* ── Status Badge Styling ── */
const STATUS_STYLES = {
  'Submitted': { bg: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0' },
  'Under Review': { bg: '#fef3c7', color: '#d97706', border: '1px solid #fde68a' },
  'Shortlisted': { bg: '#fff7ed', color: '#f97316', border: '1px solid #fed7aa' },
  'Approved': { bg: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe' },
  'Rejected': { bg: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca' },
};


/* ── Main Component ── */
const CollegeAdminDashboardV2 = () => {
  const { user, logout } = useAuth();
  const { tab } = useParams();
  const navigate = useNavigate();

  // Map old tab names to new ones for backwards compat
  const tabMapping = {
    'colleges': 'institutions',
    'datasubmission': 'applications',
  };
  const activeNav = tabMapping[tab] || tab || 'dashboard';

  // Safe user variables
  const userFullName = user?.email || 'admin@haryana.gov.in';
  const userEmail = user?.email || 'admin@haryana.gov.in';
  const userInitials = 'A';
  const userRole = user?.role === 'admin' ? 'DHE Admin' : 'Admin';

  // UI State
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [isLive, setIsLive] = useState(true);
  const [livePulse, setLivePulse] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInstitution, setSelectedInstitution] = useState(null);

  // Backend data state
  const [backendData, setBackendData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Settings State
  const [reviewWindowOpen, setReviewWindowOpen] = useState(true);
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [notifications, setNotifications] = useState([]);

  // Toast helper
  const triggerToast = (msg, type = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => setToastMessage(''), 4000);
  };

  // Load backend data
  const loadBackendData = useCallback(async () => {
    try {
      const result = await fetchAdminDashboard();
      setBackendData(result);

      // Seed notifications from recent activity on first load
      if (!backendData && result?.recentActivity?.length) {
        setNotifications(
          result.recentActivity.map((act, i) => ({
            id: Date.now() + i,
            text: act.text,
            time: act.time ? formatRelativeTime(act.time) : 'Recently',
            unread: i < 2,
          }))
        );
      }
    } catch (err) {
      console.warn('Failed fetching admin dashboard data', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBackendData();
    const interval = setInterval(loadBackendData, 60000);
    return () => clearInterval(interval);
  }, [loadBackendData]);

  // Live pulse simulator
  useEffect(() => {
    if (!isLive) return;
    const interval = setInterval(() => setLivePulse((p) => p + 1), 8000);
    return () => clearInterval(interval);
  }, [isLive]);

  // Reset search when switching tabs
  useEffect(() => {
    setSearchQuery('');
  }, [activeNav]);

  // Notification helpers
  const unreadNotifsCount = notifications.filter((n) => n.unread).length;

  const handleBellClick = () => {
    setShowNotificationDropdown(!showNotificationDropdown);
    setShowProfileDropdown(false);
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  // Broadcast handler
  const handleSendBroadcast = (e) => {
    e.preventDefault();
    if (!broadcastMessage.trim()) return;
    const newNotif = {
      id: Date.now(),
      text: `DHE Broadcast: "${broadcastMessage.substring(0, 45)}${broadcastMessage.length > 45 ? '...' : ''}"`,
      time: 'Just now',
      unread: true,
    };
    setNotifications((prev) => [newNotif, ...prev]);
    setBroadcastMessage('');
    triggerToast('Broadcast bulletin dispatched to all Haryana institutions!', 'success');
  };

  // Derived data
  const activeAY = backendData?.academic_year || 'AY 2026–27';
  const kpiStats = backendData?.stats || [];
  const applications = backendData?.applications || [];
  const institutions = backendData?.institutions || [];
  const totalColleges = backendData?.total_colleges ?? institutions.length;
  const recentActivity = backendData?.recentActivity || [];
  const actionPlanStats = backendData?.action_plan_stats || { submitted: 0, draft: 0, not_started: 0, total: 0 };
  const districtCompliance = backendData?.district_compliance || [];
  const criteriaTrends = backendData?.criteria_trends || [];

  // Filtered applications for Applications tab
  const filteredApplications = useMemo(() => {
    if (!searchQuery) return applications;
    const q = searchQuery.toLowerCase();
    return applications.filter(
      (app) =>
        (app.collegeName || '').toLowerCase().includes(q) ||
        (app.district || '').toLowerCase().includes(q) ||
        (app.status || '').toLowerCase().includes(q)
    );
  }, [applications, searchQuery]);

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
            <span className={styles.brandSub}>Haryana Govt.</span>
          </div>
        </div>

        <nav className={styles.sidebarNav}>
          <div className={styles.navGroup}>
            <div className={styles.navGroupLabel}>Admin Portal</div>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  className={`${styles.navItem} ${isActive ? styles.navItemActive : ''}`}
                  onClick={() => {
                    if (item.id === 'dashboard') {
                      navigate('/admin/dashboard');
                    } else {
                      navigate(`/admin/dashboard/${item.id}`);
                    }
                    setMobileMenuOpen(false);
                    setShowNotificationDropdown(false);
                    setShowProfileDropdown(false);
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
        </nav>

        {/* Footer / User profile */}
        <div
          className={styles.sidebarFooter}
          onClick={() => {
            setShowProfileDropdown(!showProfileDropdown);
            setShowNotificationDropdown(false);
          }}
        >
          <div className={styles.footerAvatar}>{userInitials}</div>
          <div className={styles.footerInfo}>
            <div className={styles.footerName}>{userFullName}</div>
            <div className={styles.footerRole}>{userRole}</div>
          </div>
          <ChevronDown size={14} className={styles.footerChevron} />

          {showProfileDropdown && (
            <div className={styles.profileDropdown}>
              <div className={styles.dropdownHeader}>
                <strong>{user?.role === 'admin' ? 'DHE Admin Panel' : 'Admin Panel'}</strong>
                <span>{userEmail}</span>
              </div>
              <div className={styles.dropdownDivider} />
              <div
                className={styles.dropdownItem}
                onClick={() => {
                  navigate('/admin/dashboard/settings');
                  setShowProfileDropdown(false);
                }}
              >
                <Settings size={14} /> Portal Settings
              </div>
              <div className={styles.dropdownDivider} />
              <div
                className={`${styles.dropdownItem} ${styles.logout}`}
                onClick={async () => {
                  try {
                    await logout();
                    triggerToast('Logged out successfully', 'success');
                  } catch {
                    triggerToast('Exit session completed', 'success');
                  }
                }}
              >
                <LogOut size={14} /> Exit Session
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div className={styles.mobileOverlay} onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* ── MAIN PANEL ── */}
      <div className={styles.mainPanel}>
        {/* Top bar */}
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            <button
              className={styles.menuBtn}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              <Menu size={20} />
            </button>
            <h1 className={styles.topbarTitle}>
              {activeNav === 'dashboard'
                ? 'Admin Dashboard'
                : NAV_ITEMS.find((item) => item.id === activeNav)?.label || 'Dashboard'}
            </h1>
          </div>
          <div className={styles.topbarRight}>
            {/* Search Bar — visible on applications and institutions tabs */}
            {(activeNav === 'applications' || activeNav === 'institutions') && (
              <div className={styles.searchBox}>
                <Search size={15} className={styles.searchIcon} />
                <input
                  type="text"
                  className={styles.searchInput}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    activeNav === 'institutions'
                      ? 'Search institutions...'
                      : 'Search applications...'
                  }
                />
              </div>
            )}

            <span className={styles.ayBadge}>{activeAY}</span>

            <span
              className={styles.livePill}
              onClick={() => {
                setIsLive(!isLive);
                triggerToast(isLive ? 'Live data sync paused' : 'Live data sync resumed');
              }}
            >
              <span className={`${styles.liveDot} ${isLive ? '' : styles.paused}`} />
              {isLive ? 'Live' : 'Paused'}
            </span>

            {/* Notification Bell */}
            <div className={styles.notificationWrapper}>
              <button className={styles.bellBtn} onClick={handleBellClick} aria-label="Notifications">
                <Bell size={19} />
                {unreadNotifsCount > 0 && <span className={styles.bellDot} />}
              </button>

              {showNotificationDropdown && (
                <div className={styles.notificationDropdown}>
                  <div className={styles.notifHeader}>
                    <span>Statewide Notifications</span>
                    <span className={styles.notifCount}>{unreadNotifsCount} New</span>
                  </div>
                  <div className={styles.notifList}>
                    {notifications.length > 0 ? (
                      notifications.map((n) => (
                        <div key={n.id} className={`${styles.notifItem} ${n.unread ? styles.unreadItem : ''}`}>
                          <div className={styles.notifDot} />
                          <div className={styles.notifTextContainer}>
                            <p className={styles.notifText}>{n.text}</p>
                            <span className={styles.notifTime}>{n.time}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div style={{ padding: '24px 16px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
                        No notifications yet
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div
              className={styles.topbarAvatar}
              onClick={() => navigate('/admin/dashboard/settings')}
            >
              {userInitials}
            </div>
          </div>
        </header>

        {/* ── CONTENT AREA ── */}
        <div className={styles.contentArea}>
          {/* Loading State */}
          {loading && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
              <div style={{ textAlign: 'center', color: '#94a3b8' }}>
                <div className={styles.loadingSpinner} />
                <p style={{ marginTop: '16px', fontSize: '14px' }}>Loading dashboard data...</p>
              </div>
            </div>
          )}

          {/* TAB 1: DASHBOARD OVERVIEW */}
          {!loading && activeNav === 'dashboard' && (
            <>
              {/* Greeting */}
              <section className={styles.greetingSection}>
                <div>
                  <div className={styles.greetingKicker}>Statewide Overview · {activeAY}</div>
                  <h2 className={styles.greetingTitle}>Welcome Back, Administrator 👋</h2>
                  <p className={styles.greetingSub}>
                    {totalColleges} institution{totalColleges !== 1 ? 's' : ''} registered across Haryana.
                    {applications.length > 0 && ` ${applications.length} application${applications.length !== 1 ? 's' : ''} tracked.`}
                  </p>
                </div>
                <button
                  className={styles.generateBtn}
                  onClick={() => triggerToast('Compiling statewide compliance report...', 'success')}
                >
                  Generate Report
                  <span className={styles.generateBtnIcon}>
                    <ArrowUpRight size={16} />
                  </span>
                </button>
              </section>

              {/* KPI Cards representing real-time Action Plan metrics */}
              <div className={styles.kpiRow}>
                {/* KPI 1: Active Institutions */}
                <div className={styles.kpiCard}>
                  <div className={styles.kpiCardAccent} style={{ background: '#22c55e' }} />
                  <div className={styles.kpiCardIcon} style={{ background: 'rgba(34,197,94,0.12)', color: '#22c55e' }}>
                    <Building2 size={18} />
                  </div>
                  <div className={styles.kpiCardLabel}>Active Institutions</div>
                  <div className={styles.kpiCardValue}>{totalColleges}</div>
                  <div className={styles.kpiCardDelta}>
                    <CheckCircle2 size={13} className={styles.deltaIcon} style={{ color: '#22c55e' }} />
                    <span className={styles.deltaText}>Statewide Registered</span>
                  </div>
                </div>

                {/* KPI 2: Action Plans Submitted */}
                <div className={styles.kpiCard}>
                  <div className={styles.kpiCardAccent} style={{ background: '#f97316' }} />
                  <div className={styles.kpiCardIcon} style={{ background: 'rgba(249,115,22,0.12)', color: '#f97316' }}>
                    <FileText size={18} />
                  </div>
                  <div className={styles.kpiCardLabel}>Submitted Plans</div>
                  <div className={styles.kpiCardValue}>{actionPlanStats.submitted}</div>
                  <div className={styles.kpiCardDelta}>
                    <TrendingUp size={13} className={styles.deltaIcon} style={{ color: '#f97316' }} />
                    <span className={styles.deltaText}>Compliance Cycle</span>
                  </div>
                </div>

                {/* KPI 3: Plans in Draft */}
                <div className={styles.kpiCard}>
                  <div className={styles.kpiCardAccent} style={{ background: '#3b82f6' }} />
                  <div className={styles.kpiCardIcon} style={{ background: 'rgba(59,130,246,0.12)', color: '#3b82f6' }}>
                    <Clock size={18} />
                  </div>
                  <div className={styles.kpiCardLabel}>Draft Phase</div>
                  <div className={styles.kpiCardValue}>{actionPlanStats.draft}</div>
                  <div className={styles.kpiCardDelta}>
                    <Clock size={13} className={styles.deltaIcon} style={{ color: '#3b82f6' }} />
                    <span className={styles.deltaText}>Work In Progress</span>
                  </div>
                </div>

                {/* KPI 4: Not Started */}
                <div className={styles.kpiCard}>
                  <div className={styles.kpiCardAccent} style={{ background: '#ef4444' }} />
                  <div className={styles.kpiCardIcon} style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444' }}>
                    <AlertCircle size={18} />
                  </div>
                  <div className={styles.kpiCardLabel}>Not Started</div>
                  <div className={styles.kpiCardValue}>{actionPlanStats.not_started}</div>
                  <div className={styles.kpiCardDelta}>
                    <AlertCircle size={13} className={styles.deltaIcon} style={{ color: '#ef4444' }} />
                    <span className={styles.deltaText}>Awaiting Initiation</span>
                  </div>
                </div>
              </div>

              {/* Redesigned Charts Section: Highly Visual Grid */}
              <div className={styles.chartsGridV2}>
                <div className={styles.chartColLeft}>
                  <ActionPlanStatusChart data={actionPlanStats} />
                </div>
                <div className={styles.chartColRight}>
                  <DistrictComplianceChart data={districtCompliance} />
                </div>
              </div>

              {/* Row 2: Statewide criteria projections */}
              <div className={styles.chartsGridFull}>
                <RoadmapProjectionsChart
                  criteriaTrends={backendData?.criteria_trends || []}
                  collegePlans={backendData?.college_plans || []}
                  colleges={backendData?.institutions || []}
                />
              </div>

              {/* Row 3: Quality Assurance & NAAC Readiness (Radar Chart) */}
              <div className={styles.chartsGridFull} style={{ marginTop: '24px' }}>
                <NaacReadinessRadar
                  collegePlans={backendData?.college_plans || []}
                  colleges={backendData?.institutions || []}
                />
              </div>

              {/* Recent Activity & Latest Submitted Plans Side-by-Side Widgets */}
              <div className={styles.splitGrid} style={{ marginTop: '24px' }}>
                {/* Recent Activity Feed */}
                <div className={styles.splitCard} style={{ padding: '24px' }}>
                  <div className={styles.chartCardHeader} style={{ marginBottom: '16px' }}>
                    <div>
                      <div className={styles.chartLabel}>COMPLIANCE TIMELINE</div>
                      <div className={styles.chartTitle}>Recent Activity</div>
                    </div>
                  </div>
                  <div className={styles.activityFeed}>
                    {recentActivity.length > 0 ? (
                      recentActivity.map((act, i) => (
                        <div key={i} className={styles.activityItem}>
                          <div className={styles.activityDot} />
                          <div className={styles.activityContent}>
                            <p className={styles.activityText}>{act.text}</p>
                            <span className={styles.activityTime}>
                              {act.time ? formatRelativeTime(act.time) : 'Recently'}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div style={{ padding: '40px 0', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
                        No recent activity
                      </div>
                    )}
                  </div>
                </div>

                {/* Latest Submitted Applications */}
                <div className={styles.splitCard} style={{ padding: '24px' }}>
                  <div className={styles.chartCardHeader} style={{ marginBottom: '16px' }}>
                    <div>
                      <div className={styles.chartLabel}>SUBMISSIONS SUMMARY</div>
                      <div className={styles.chartTitle}>Latest Application Activity</div>
                    </div>
                    <button className={styles.viewAllBtn} onClick={() => navigate('/admin/dashboard/applications')}>
                      View all <ArrowUpRight size={14} />
                    </button>
                  </div>
                  
                  <div style={{ overflowX: 'auto' }}>
                    {applications.length > 0 ? (
                      <table className={styles.leaderboardTable} style={{ margin: 0, boxShadow: 'none', border: 'none' }}>
                        <thead>
                          <tr>
                            <th style={{ paddingLeft: 0 }}>Institution</th>
                            <th>District</th>
                            <th style={{ paddingRight: 0, textAlign: 'right' }}>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {applications.slice(0, 5).map((app, i) => {
                            const statusStyle = STATUS_STYLES[app.status] || {};
                            return (
                              <tr key={app.collegeUserId || i}>
                                <td className={styles.collegeNameCell} style={{ paddingLeft: 0, fontSize: '13px', fontWeight: '600', color: '#334155' }}>
                                  {app.collegeName}
                                </td>
                                <td style={{ fontSize: '13px', color: '#64748b' }}>{app.district}</td>
                                <td style={{ paddingRight: 0, textAlign: 'right' }}>
                                  <span
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '4px',
                                      padding: '3px 8px',
                                      borderRadius: '6px',
                                      fontSize: '11px',
                                      fontWeight: 600,
                                      background: statusStyle.bg || '#f1f5f9',
                                      color: statusStyle.color || '#475569',
                                      border: statusStyle.border || '1px solid #e2e8f0',
                                    }}
                                  >
                                    {app.status}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    ) : (
                      <div style={{ padding: '40px 0', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
                        No applications submitted yet
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* TAB: INSTITUTIONAL PERFORMANCE */}
          {!loading && activeNav === 'performance' && (
            <ComplianceHeatmap
              collegePlans={backendData?.college_plans || []}
              colleges={backendData?.institutions || []}
            />
          )}

          {/* TAB 2: INSTITUTIONS */}
          {!loading && activeNav === 'institutions' && (
            <InstitutionsTab
              institutions={institutions}
              onSelectInstitution={setSelectedInstitution}
            />
          )}

          {/* TAB 3: APPLICATIONS */}
          {!loading && activeNav === 'applications' && (
            <div className={styles.tabContentCard}>
              <div className={styles.statsOverviewHeader}>
                <div className={styles.filterLeft}>
                  <h3>Application Tracker</h3>
                  <p>
                    Track all institution applications across Haryana.
                    {applications.length > 0 && ` ${applications.length} total application${applications.length !== 1 ? 's' : ''}.`}
                  </p>
                </div>
              </div>

              <div className={styles.leaderboardCard} style={{ padding: 0, boxShadow: 'none' }}>
                {filteredApplications.length > 0 ? (
                  <table className={styles.leaderboardTable}>
                    <thead>
                      <tr>
                        <th>Institution Name</th>
                        <th>District</th>
                        <th>Submitted On</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredApplications.map((app, i) => {
                        const statusStyle = STATUS_STYLES[app.status] || {};
                        return (
                          <tr key={app.collegeUserId || i}>
                            <td className={styles.collegeNameCell} style={{ fontWeight: 600 }}>
                              {app.collegeName}
                            </td>
                            <td>{app.district}</td>
                            <td>{app.submittedOn}</td>
                            <td>
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  padding: '3px 10px',
                                  borderRadius: '6px',
                                  fontSize: '12px',
                                  fontWeight: 600,
                                  background: statusStyle.bg || '#f1f5f9',
                                  color: statusStyle.color || '#475569',
                                  border: statusStyle.border || '1px solid #e2e8f0',
                                }}
                              >
                                {app.status}
                              </span>
                            </td>
                            <td>
                              <button
                                className={styles.actionBtnIcon}
                                onClick={() =>
                                  triggerToast(`Downloading archive for ${(app.collegeName || '').substring(0, 20)}...`)
                                }
                              >
                                <Download size={15} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                ) : (
                  <div
                    style={{
                      padding: '60px 20px',
                      textAlign: 'center',
                      color: '#94a3b8',
                      fontSize: '14px',
                    }}
                  >
                    <AlertCircle size={36} style={{ marginBottom: '12px', opacity: 0.5 }} />
                    <p style={{ margin: 0 }}>
                      {searchQuery ? 'No applications match your search.' : 'No applications have been submitted yet.'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: SHORTLISTING */}
          {!loading && activeNav === 'shortlisting' && (
            <ShortlistingTab triggerToast={triggerToast} />
          )}

          {/* TAB 5: SETTINGS */}
          {!loading && activeNav === 'settings' && (
            <div className={styles.tabContentCard}>
              <div className={styles.statsOverviewHeader}>
                <div className={styles.filterLeft}>
                  <h3>Administrative Control Panel</h3>
                  <p>Central gateway for regulatory cycles, state notification broadcasts, and portal authentication policies.</p>
                </div>
              </div>

              <div className={styles.splitGrid}>
                {/* Configuration Toggles */}
                <div className={styles.splitCard}>
                  <h4 className={styles.cardSectionTitle}>Statutory Academic Configuration</h4>
                  <div className={styles.settingsForm}>
                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>Active Academic Year</label>
                      <input
                        type="text"
                        className={styles.formSelect}
                        value={activeAY}
                        disabled
                        style={{
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          padding: '9px 14px',
                          fontSize: '13px',
                          color: '#475569',
                          width: '100%',
                          fontFamily: 'inherit',
                        }}
                      />
                      <span style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px', display: 'block' }}>
                        Automatically calculated based on Indian academic cycle (June start)
                      </span>
                    </div>

                    <div className={styles.formGroup}>
                      <div className={styles.toggleRow}>
                        <div className={styles.toggleLabelGroup}>
                          <h5>Appraisal Submission Windows</h5>
                          <p>Toggle statewide institution self-appraisal submissions form upload privileges.</p>
                        </div>
                        <button
                          className={`${styles.toggleSwitch} ${reviewWindowOpen ? styles.toggleOn : ''}`}
                          onClick={() => {
                            setReviewWindowOpen(!reviewWindowOpen);
                            triggerToast(
                              reviewWindowOpen
                                ? 'Appraisal submission window LOCKED'
                                : 'Appraisal submission window UNLOCKED'
                            );
                          }}
                        >
                          <div className={styles.toggleKnob} />
                        </button>
                      </div>
                    </div>

                    <div className={styles.formGroup}>
                      <div className={styles.toggleRow}>
                        <div className={styles.toggleLabelGroup}>
                          <h5>Centralized Portal Mode</h5>
                          <p>Switch dashboard data syncing feed from offline cache to real-time sync.</p>
                        </div>
                        <button
                          className={`${styles.toggleSwitch} ${isLive ? styles.toggleOn : ''}`}
                          onClick={() => {
                            setIsLive(!isLive);
                            triggerToast(
                              isLive ? 'Dashboard mode: Offline Cache' : 'Dashboard mode: Real-Time Live Sync'
                            );
                          }}
                        >
                          <div className={styles.toggleKnob} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Statewide Broadcast Bulletin */}
                <div className={styles.splitCard}>
                  <h4 className={styles.cardSectionTitle}>Broadcast Statewide Alert Bulletin</h4>
                  <form className={styles.broadcastForm} onSubmit={handleSendBroadcast}>
                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>Alert Text Announcement Bulletin</label>
                      <textarea
                        className={styles.formTextarea}
                        value={broadcastMessage}
                        onChange={(e) => setBroadcastMessage(e.target.value)}
                        placeholder="Type alert statement here (e.g. 'All institutions are directed to complete the NAAC Phase-2 Statutory Profile uploads before May 30, 2026.')"
                      />
                    </div>
                    <button type="submit" className={styles.generateBtn} style={{ marginTop: '10px' }}>
                      <Send size={15} /> Dispatch Broadcast Circular
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <AdminFooter academicYear={activeAY} adminEmail={userEmail} />
      </div>

      {/* ── INSTITUTION DETAILS MODAL ── */}
      {selectedInstitution && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <div className={styles.modalTitleArea}>
                <span className={styles.modalBadgeCode}>{selectedInstitution.code}</span>
                <h3>{selectedInstitution.name}</h3>
              </div>
              <button className={styles.closeBtn} onClick={() => setSelectedInstitution(null)}>
                <X size={20} />
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.modalInfoGrid}>
                <div className={styles.modalInfoBlock}>
                  <span className={styles.mInfoLabel}>Principal</span>
                  <strong>{selectedInstitution.principalName || '—'}</strong>
                </div>
                <div className={styles.modalInfoBlock}>
                  <span className={styles.mInfoLabel}>Email</span>
                  <strong>{selectedInstitution.email || '—'}</strong>
                </div>
                <div className={styles.modalInfoBlock}>
                  <span className={styles.mInfoLabel}>District</span>
                  <strong>{selectedInstitution.district}</strong>
                </div>
                <div className={styles.modalInfoBlock}>
                  <span className={styles.mInfoLabel}>Institution Type</span>
                  <strong>{selectedInstitution.type || '—'}</strong>
                </div>
              </div>

              <div className={styles.dropdownDivider} style={{ margin: '20px 0' }} />

              <div className={styles.modalSection}>
                <h4>Institutional Details</h4>
                <div className={styles.miniStatsRow} style={{ marginTop: '10px', gap: '15px' }}>
                  <div className={styles.miniStatCard}>
                    <p className={styles.miniLabel}>NAAC Grade</p>
                    <h3>{selectedInstitution.naacGrade || '—'}</h3>
                  </div>
                  <div className={styles.miniStatCard}>
                    <p className={styles.miniLabel}>Affiliated University</p>
                    <h3 style={{ fontSize: '14px', fontWeight: 600 }}>
                      {selectedInstitution.affiliatedUniversity || '—'}
                    </h3>
                  </div>
                  <div className={styles.miniStatCard}>
                    <p className={styles.miniLabel}>Established</p>
                    <h3>{selectedInstitution.establishedYear || '—'}</h3>
                  </div>
                </div>
              </div>

              <div className={styles.modalSection} style={{ marginTop: '20px' }}>
                <h4>Verification Status</h4>
                <div className={styles.modalComplianceGrid}>
                  <div className={styles.modalCompItem}>
                    {selectedInstitution.isVerified ? (
                      <CheckCircle2 size={16} className={styles.greenText} />
                    ) : (
                      <AlertCircle size={16} style={{ color: '#f59e0b' }} />
                    )}
                    <span>
                      {selectedInstitution.isVerified
                        ? 'Institution verified by HSHEC'
                        : 'Verification pending'}
                    </span>
                  </div>
                  <div className={styles.modalCompItem}>
                    {selectedInstitution.isModelSanskriti ? (
                      <CheckCircle2 size={16} className={styles.greenText} />
                    ) : (
                      <AlertCircle size={16} style={{ color: '#94a3b8' }} />
                    )}
                    <span>
                      {selectedInstitution.isModelSanskriti
                        ? 'Model Sanskriti status awarded'
                        : 'Model Sanskriti status not awarded'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.modalFooter}>
              <button
                className={styles.generateBtn}
                onClick={() => {
                  triggerToast(`Viewing dashboard for ${selectedInstitution.code}`);
                  setSelectedInstitution(null);
                }}
              >
                <ArrowUpRight size={15} /> View Institution Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Helper: Format ISO timestamp to relative time string ── */
function formatRelativeTime(isoStr) {
  if (!isoStr) return 'Recently';
  try {
    const date = new Date(isoStr);
    if (isNaN(date.getTime())) return 'Recently';
    const now = new Date();
    const diffMs = now - date;
    const diffMin = Math.floor(diffMs / 60000);

    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin} min${diffMin !== 1 ? 's' : ''} ago`;

    const diffHrs = Math.floor(diffMin / 60);
    if (diffHrs < 24) return `${diffHrs} hour${diffHrs !== 1 ? 's' : ''} ago`;

    const diffDays = Math.floor(diffHrs / 24);
    if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch {
    return 'Recently';
  }
}

export default CollegeAdminDashboardV2;
