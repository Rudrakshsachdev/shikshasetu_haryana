import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  LayoutDashboard, Building2, ListChecks,
  Search, Bell, ChevronDown,
  ArrowUpRight, TrendingUp,
  Menu, X, CheckCircle2, ShieldAlert, FileText,
  Download, Send, Calendar, Clock, FileSpreadsheet,
  LogOut, AlertCircle, BarChart3, Award, Users, Settings,
} from 'lucide-react';
import styles from './CollegeAdminDashboardV2.module.css';
import InstitutionsTab from './components/CollegesTab';
import ShortlistingTab from './components/ShortlistingTab';
import ApplicationsTab from './components/ApplicationsTab';
import NoticesTab from './components/NoticesTab';
import EventsTab from './components/EventsTab';
import DownloadsTab from './components/DownloadsTab';
import MentorsTab from './components/MentorsTab';
import HeroConfigTab from './components/HeroConfigTab';
import FormConfigsTab from './components/FormConfigsTab';
import AdminFooter from './components/AdminFooter';
import SubmissionComplianceChart from './components/ActionPlanStatusChart';
import DistrictComplianceChart from './components/DistrictComplianceChart';
import RoadmapProjectionsChart from './components/RoadmapProjectionsChart';
import ComplianceHeatmap from './components/ComplianceHeatmap';
import NaacReadinessRadar from './components/NaacReadinessRadar';
import AnalyticsTab from './components/AnalyticsTab';
import ActionPlanGradingSplitChart from './components/ActionPlanGradingSplitChart';
import StatewideBenchmarkTrajectoryChart from './components/StatewideBenchmarkTrajectoryChart';
import ScoringTab from './components/ScoringTab';
import hshecLogo from '../../assets/hshec_logo.png';
import { useAuth } from '../../context/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchAdminDashboard } from '../../services/api';
import PremiumLoader from '../../components/PremiumLoader/PremiumLoader';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardSkeleton from '../../components/Skeletons/DashboardSkeleton';

/* ── Sidebar Navigation (only functional tabs) ── */
const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'analytics', label: 'Analytics', icon: TrendingUp },
  { id: 'performance', label: 'Institutional Performance', icon: BarChart3 },
  { id: 'scoring', label: 'Action Plan Scoring', icon: Award },
  { id: 'institutions', label: 'Institutions', icon: Building2 },
  { id: 'form-configs', label: 'Form Configurations', icon: Settings },
  { id: 'applications', label: 'Applications', icon: FileSpreadsheet },
  { id: 'shortlisting', label: 'Shortlisting', icon: ListChecks },
  { id: 'notices', label: 'News & Notices', icon: Bell },
  { id: 'events', label: 'Events Management', icon: Calendar },
  { id: 'downloads', label: 'Downloads Repository', icon: Download },
  { id: 'mentors', label: 'Mentor Management', icon: Users },
  { id: 'hero-config', label: 'Hero Configuration', icon: Settings },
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
  'Draft': { bg: '#f8fafc', color: '#475569', border: '1px solid #cbd5e1', dot: '#94a3b8' },
  'Submitted': { bg: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', dot: '#10b981' },
  'Under Review': { bg: '#fffbeb', color: '#b45309', border: '1px solid #fde68a', dot: '#f59e0b' },
  'Shortlisted': { bg: '#fff7ed', color: '#c2410c', border: '1px solid #fed7aa', dot: '#f97316' },
  'Approved': { bg: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', dot: '#3b82f6' },
  'Rejected': { bg: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca', dot: '#ef4444' },
  'Not Started': { bg: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', dot: '#94a3b8' },
  'Resubmitted': { bg: '#f0f9ff', color: '#0284c7', border: '1px solid #bae6fd', dot: '#0ea5e9' },
  'resubmitted': { bg: '#f0f9ff', color: '#0284c7', border: '1px solid #bae6fd', dot: '#0ea5e9' },
};


/* ── Framer Motion Variants ── */
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 15 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 80,
      damping: 15,
    },
  },
};

const tabVariants = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: 'easeOut',
    },
  },
  exit: {
    opacity: 0,
    y: -12,
    transition: {
      duration: 0.2,
    },
  },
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
    'settings': 'dashboard',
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
  const submissionComplianceStats = backendData?.submission_compliance_stats || {};
  const actionPlanStats = submissionComplianceStats.action_plan || { submitted: 0, draft: 0, not_started: 0, resubmitted: 0, approved: 0 };
  const actionPlanSubmittedTotal = (actionPlanStats.submitted || 0) + (actionPlanStats.resubmitted || 0) + (actionPlanStats.approved || 0);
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
            <span className={styles.brandName}>MSCMEP</span>
            <span className={styles.brandSub}>HSHEC</span>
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

            <div className={styles.topbarAvatar}>
              {userInitials}
            </div>
          </div>
        </header>

        {/* ── CONTENT AREA ── */}
        <div className={styles.contentArea}>
          {/* Loading State */}
          {loading && (
            <>
              <PremiumLoader type="dashboard" />
              <div style={{ marginTop: '24px' }}>
                <DashboardSkeleton />
              </div>
            </>
          )}

          {/* TAB 1: DASHBOARD OVERVIEW */}
          <AnimatePresence mode="wait">
            {!loading && activeNav === 'dashboard' && (
              <motion.div
                key="dashboard-view"
                initial="hidden"
                animate="show"
                exit="hidden"
                variants={containerVariants}
                style={{ display: 'flex', flexDirection: 'column', width: '100%' }}
              >
                {/* Greeting */}
                <motion.section variants={cardVariants} className={styles.greetingSection}>
                  <div>
                    <div className={styles.greetingKicker}>Statewide Overview · {activeAY}</div>
                    <h2 className={styles.greetingTitle}>Welcome Back, Administrator 👋</h2>
                    <p className={styles.greetingSub}>
                      {totalColleges} institution{totalColleges !== 1 ? 's' : ''} registered across Haryana.
                      {applications.length > 0 && ` ${applications.length} application${applications.length !== 1 ? 's' : ''} tracked.`}
                    </p>
                  </div>
                </motion.section>

                {/* KPI Cards representing real-time Action Plan metrics */}
                <motion.div variants={containerVariants} className={styles.kpiRow}>
                  {/* KPI 1: Active Institutions */}
                  <motion.div
                    variants={cardVariants}
                    whileHover={{ y: -4, scale: 1.015, boxShadow: '0 10px 20px rgba(0,0,0,0.06)' }}
                    transition={{ duration: 0.2 }}
                    className={styles.kpiCard}
                  >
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
                  </motion.div>

                  {/* KPI 2: Action Plans Submitted */}
                  <motion.div
                    variants={cardVariants}
                    whileHover={{ y: -4, scale: 1.015, boxShadow: '0 10px 20px rgba(0,0,0,0.06)' }}
                    transition={{ duration: 0.2 }}
                    className={styles.kpiCard}
                  >
                    <div className={styles.kpiCardAccent} style={{ background: '#f97316' }} />
                    <div className={styles.kpiCardIcon} style={{ background: 'rgba(249,115,22,0.12)', color: '#f97316' }}>
                      <FileText size={18} />
                    </div>
                    <div className={styles.kpiCardLabel}>Submitted Plans</div>
                    <div className={styles.kpiCardValue}>{actionPlanSubmittedTotal}</div>
                    <div className={styles.kpiCardDelta}>
                      <TrendingUp size={13} className={styles.deltaIcon} style={{ color: '#f97316' }} />
                      <span className={styles.deltaText}>Compliance Cycle</span>
                    </div>
                  </motion.div>

                  {/* KPI 3: Plans in Draft */}
                  <motion.div
                    variants={cardVariants}
                    whileHover={{ y: -4, scale: 1.015, boxShadow: '0 10px 20px rgba(0,0,0,0.06)' }}
                    transition={{ duration: 0.2 }}
                    className={styles.kpiCard}
                  >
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
                  </motion.div>

                  {/* KPI 4: Not Started */}
                  <motion.div
                    variants={cardVariants}
                    whileHover={{ y: -4, scale: 1.015, boxShadow: '0 10px 20px rgba(0,0,0,0.06)' }}
                    transition={{ duration: 0.2 }}
                    className={styles.kpiCard}
                  >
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
                  </motion.div>
                </motion.div>

                {/* Redesigned Charts Section: Highly Visual Grid */}
                <motion.div variants={cardVariants} className={styles.chartsGridV3}>
                  <div className={styles.chartCol}>
                    <SubmissionComplianceChart data={submissionComplianceStats} />
                  </div>
                  <div className={styles.chartCol}>
                    <ActionPlanGradingSplitChart institutions={institutions} />
                  </div>
                  <div className={styles.chartCol}>
                    <DistrictComplianceChart data={districtCompliance} />
                  </div>
                </motion.div>

                {/* Row 2: Statewide criteria projections */}
                <motion.div variants={cardVariants} className={styles.chartsGridFull}>
                  <RoadmapProjectionsChart
                    criteriaTrends={backendData?.criteria_trends || []}
                    collegePlans={backendData?.college_plans || []}
                    colleges={backendData?.institutions || []}
                  />
                </motion.div>

                {/* Row 3: Quality Assurance & NAAC Readiness (Radar Chart) */}
                <motion.div variants={cardVariants} className={styles.chartsGridFull} style={{ marginTop: '24px' }}>
                  <NaacReadinessRadar
                    collegePlans={backendData?.college_plans || []}
                    colleges={backendData?.institutions || []}
                  />
                </motion.div>

                {/* Row 4: Statewide Benchmark Trajectory */}
                <motion.div variants={cardVariants} className={styles.chartsGridFull} style={{ marginTop: '24px' }}>
                  <StatewideBenchmarkTrajectoryChart
                    collegePlans={backendData?.college_plans || []}
                    colleges={backendData?.institutions || []}
                  />
                </motion.div>

                {/* Recent Activity & Latest Submitted Plans Side-by-Side Widgets */}
                <motion.div variants={cardVariants} className={styles.splitGrid} style={{ marginTop: '24px' }}>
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
                        recentActivity.map((act, i) => {
                          const actClass = getActivityClass(act.text);
                          const icon = getActivityIcon(act.text);
                          const isLast = i === recentActivity.length - 1;

                          return (
                            <div key={i} className={styles.activityItem}>
                              <div className={styles.activityTimelineTrack}>
                                <div className={`${styles.activityIconWrapper} ${styles[actClass]}`}>
                                  {icon}
                                </div>
                                {!isLast && <div className={styles.activityTimelineLine} />}
                              </div>
                              <div className={styles.activityContent}>
                                <p className={styles.activityText}>{act.text}</p>
                                <span className={styles.activityTime}>
                                  {act.time ? formatRelativeTime(act.time) : 'Recently'}
                                </span>
                              </div>
                            </div>
                          );
                        })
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
                              const statusStyle = STATUS_STYLES[app.status] || STATUS_STYLES['Not Started'];
                              return (
                                <tr key={app.collegeUserId || i} className={styles.tableRowHover}>
                                  <td className={styles.collegeNameCell} style={{ paddingLeft: 0, fontSize: '13.5px', fontWeight: '600', color: '#1e293b' }}>
                                    {app.collegeName}
                                  </td>
                                  <td style={{ fontSize: '13px', color: '#64748b', fontWeight: '500' }}>{app.district}</td>
                                  <td style={{ paddingRight: 0, textAlign: 'right' }}>
                                    <span
                                      style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        padding: '4px 10px',
                                        borderRadius: '12px',
                                        fontSize: '10.5px',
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
                </motion.div>
              </motion.div>
            )}

            {/* TAB: ANALYTICS */}
            {!loading && activeNav === 'analytics' && (
              <motion.div
                key="analytics-view"
                initial="hidden"
                animate="show"
                exit="exit"
                variants={tabVariants}
                style={{ width: '100%' }}
              >
                <AnalyticsTab
                  collegePlans={backendData?.college_plans || []}
                  colleges={backendData?.institutions || []}
                />
              </motion.div>
            )}

            {/* TAB: INSTITUTIONAL PERFORMANCE */}
            {!loading && activeNav === 'performance' && (
              <motion.div
                key="performance-view"
                initial="hidden"
                animate="show"
                exit="exit"
                variants={tabVariants}
                style={{ width: '100%' }}
              >
                <ComplianceHeatmap
                  collegePlans={backendData?.college_plans || []}
                  colleges={backendData?.institutions || []}
                />
              </motion.div>
            )}

            {/* TAB: ACTION PLAN SCORING */}
            {!loading && activeNav === 'scoring' && (
              <motion.div
                key="scoring-view"
                initial="hidden"
                animate="show"
                exit="exit"
                variants={tabVariants}
                style={{ width: '100%' }}
              >
                <ScoringTab
                  backendData={backendData}
                  triggerToast={triggerToast}
                />
              </motion.div>
            )}

            {/* TAB 2: INSTITUTIONS */}
            {!loading && activeNav === 'institutions' && (
              <motion.div
                key="institutions-view"
                initial="hidden"
                animate="show"
                exit="exit"
                variants={tabVariants}
                style={{ width: '100%' }}
              >
                <InstitutionsTab
                  institutions={institutions}
                  onSelectInstitution={setSelectedInstitution}
                />
              </motion.div>
            )}

            {/* TAB 3: APPLICATIONS */}
            {!loading && activeNav === 'applications' && (
              <motion.div
                key="applications-view"
                initial="hidden"
                animate="show"
                exit="exit"
                variants={tabVariants}
                style={{ width: '100%' }}
              >
                <ApplicationsTab
                  applications={applications}
                  institutions={institutions}
                  kpiStats={kpiStats}
                  onRefresh={loadBackendData}
                  triggerToast={triggerToast}
                />
              </motion.div>
            )}

            {/* TAB 4: SHORTLISTING */}
            {!loading && activeNav === 'shortlisting' && (
              <motion.div
                key="shortlisting-view"
                initial="hidden"
                animate="show"
                exit="exit"
                variants={tabVariants}
                style={{ width: '100%' }}
              >
                <ShortlistingTab 
                  institutions={institutions} 
                  triggerToast={triggerToast} 
                />
              </motion.div>
            )}

            {/* TAB 5: NEWS & NOTICES */}
            {!loading && activeNav === 'notices' && (
              <motion.div
                key="notices-view"
                initial="hidden"
                animate="show"
                exit="exit"
                variants={tabVariants}
                style={{ width: '100%' }}
              >
                <NoticesTab 
                  triggerToast={triggerToast} 
                />
              </motion.div>
            )}

            {/* TAB 6: EVENTS */}
            {!loading && activeNav === 'events' && (
              <motion.div
                key="events-view"
                initial="hidden"
                animate="show"
                exit="exit"
                variants={tabVariants}
                style={{ width: '100%' }}
              >
                <EventsTab 
                  triggerToast={triggerToast} 
                />
              </motion.div>
            )}

            {/* TAB 7: DOWNLOADS */}
            {!loading && activeNav === 'downloads' && (
              <motion.div
                key="downloads-view"
                initial="hidden"
                animate="show"
                exit="exit"
                variants={tabVariants}
                style={{ width: '100%' }}
              >
                <DownloadsTab 
                  triggerToast={triggerToast} 
                />
              </motion.div>
            )}

            {/* TAB: MENTORS */}
            {!loading && activeNav === 'mentors' && (
              <motion.div
                key="mentors-view"
                initial="hidden"
                animate="show"
                exit="exit"
                variants={tabVariants}
                style={{ width: '100%' }}
              >
                <MentorsTab 
                  triggerToast={triggerToast} 
                />
              </motion.div>
            )}

            {/* TAB: HERO CONFIG */}
            {!loading && activeNav === 'hero-config' && (
              <motion.div
                key="hero-config-view"
                initial="hidden"
                animate="show"
                exit="exit"
                variants={tabVariants}
                style={{ width: '100%' }}
              >
                <HeroConfigTab 
                  triggerToast={triggerToast} 
                />
              </motion.div>
            )}

            {/* TAB: FORM CONFIGURATIONS */}
            {!loading && activeNav === 'form-configs' && (
              <motion.div
                key="form-configs-view"
                initial="hidden"
                animate="show"
                exit="exit"
                variants={tabVariants}
                style={{ width: '100%' }}
              >
                <FormConfigsTab 
                  triggerToast={triggerToast} 
                />
              </motion.div>
            )}
          </AnimatePresence>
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

/* ── Helper: Get CSS class name for activity icon wrapper ── */
function getActivityClass(text) {
  if (!text) return 'activityDefault';
  const t = text.toLowerCase();
  if (t.includes('approved')) return 'activityApproved';
  if (t.includes('rejected') || t.includes('declined')) return 'activityRejected';
  if (t.includes('submitted')) return 'activitySubmitted';
  if (t.includes('draft')) return 'activityDraft';
  if (t.includes('review') || t.includes('changed status')) return 'activityReview';
  return 'activityDefault';
}

/* ── Helper: Get Lucide icon component for activity text ── */
function getActivityIcon(text) {
  if (!text) return <AlertCircle size={12} />;
  const t = text.toLowerCase();
  if (t.includes('approved')) return <CheckCircle2 size={12} />;
  if (t.includes('rejected') || t.includes('declined')) return <X size={12} />;
  if (t.includes('submitted')) return <Send size={12} />;
  if (t.includes('draft')) return <FileText size={12} />;
  if (t.includes('review') || t.includes('changed status')) return <Clock size={12} />;
  return <AlertCircle size={12} />;
}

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
