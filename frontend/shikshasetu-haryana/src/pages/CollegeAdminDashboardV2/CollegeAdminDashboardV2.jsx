import React, { useState, useMemo, useEffect } from 'react';
import {
  LayoutDashboard, Building2, Users, GraduationCap,
  FlaskConical, Award, ListChecks, Database,
  BarChart3, Settings, Search, Bell, ChevronDown,
  ArrowUpRight, TrendingUp, School, BookOpen,
  Menu, X, Filter, CheckCircle2, AlertCircle, FileText,
  Download, Globe, Phone, UserCheck, Calendar, ArrowRightLeft,
  ChevronRight, Sparkles, Send, ShieldAlert, RotateCcw
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import styles from './CollegeAdminDashboardV2.module.css';

/* ── Static Data & Mock Datasets ───────────────────────────────── */

const NAV_SECTIONS = [
  {
    label: 'OVERVIEW',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'colleges', label: 'Colleges', icon: Building2 },
      { id: 'faculty', label: 'Faculty', icon: Users },
      { id: 'students', label: 'Students', icon: GraduationCap },
    ],
  },
  {
    label: 'COMPLIANCE',
    items: [
      { id: 'research', label: 'Research & IPR', icon: FlaskConical },
      { id: 'accreditation', label: 'Accreditation', icon: Award },
      { id: 'shortlisting', label: 'Shortlisting', icon: ListChecks },
      { id: 'datasubmission', label: 'Data Submission', icon: Database },
    ],
  },
  {
    label: 'INSIGHTS',
    items: [
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

const KPI_DATA = [
  {
    label: 'TOTAL COLLEGES',
    value: '168',
    delta: '+8.2%',
    deltaText: 'vs last quarter',
    accentColor: '#f97316',
    iconBg: 'rgba(249,115,22,0.12)',
    iconColor: '#f97316',
    icon: School,
  },
  {
    label: 'ENROLLED STUDENTS',
    value: '2.4L',
    delta: '+4.1%',
    deltaText: 'vs last quarter',
    accentColor: '#3b82f6',
    iconBg: 'rgba(59,130,246,0.12)',
    iconColor: '#3b82f6',
    icon: GraduationCap,
  },
  {
    label: 'ACCREDITED (A+/A++)',
    value: '52',
    delta: '+12',
    deltaText: 'YoY',
    accentColor: '#8b5cf6',
    iconBg: 'rgba(139,92,246,0.12)',
    iconColor: '#8b5cf6',
    icon: Award,
  },
  {
    label: 'RESEARCH OUTPUTS',
    value: '712',
    delta: '+14%',
    deltaText: 'vs last quarter',
    accentColor: '#ef4444',
    iconBg: 'rgba(239,68,68,0.12)',
    iconColor: '#ef4444',
    icon: BookOpen,
  },
];

const DISTRICT_DATA = [
  { district: 'Bhiwani', submitted: 48, pending: 12 },
  { district: 'Gurugram', submitted: 38, pending: 22 },
  { district: 'Jhajjar', submitted: 30, pending: 15 },
  { district: 'Karnal', submitted: 35, pending: 20 },
  { district: 'Panipat', submitted: 42, pending: 18 },
  { district: 'Sirsa', submitted: 25, pending: 10 },
  { district: 'Yamunanagar', submitted: 20, pending: 8 },
];

const NAAC_DATA = [
  { name: 'Grade A++', value: 18, color: '#ef4444' },
  { name: 'Grade A+', value: 34, color: '#3b82f6' },
  { name: 'Grade A', value: 52, color: '#22c55e' },
  { name: 'Grade B++', value: 41, color: '#f59e0b' },
  { name: 'Grade B/C', value: 23, color: '#1e3a5f' },
];

const LEADERBOARD_DATA = [
  { rank: 1, college: 'Government College Gurugram', district: 'Gurugram', students: '3,240', grade: 'A++', score: 92 },
  { rank: 2, college: 'DAV College Karnal', district: 'Karnal', students: '2,890', grade: 'A+', score: 88 },
  { rank: 3, college: 'Maharshi Dayanand University Affiliate, Rohtak', district: 'Rohtak', students: '4,120', grade: 'A+', score: 86 },
  { rank: 4, college: 'Hindu College Sonipat', district: 'Sonipat', students: '2,110', grade: 'A', score: 84 },
  { rank: 5, college: 'Government PG College Hisar', district: 'Hisar', students: '3,680', grade: 'A', score: 82 },
];

// Rich datasets for sub-pages
const COLLEGES_DATA = [
  { code: 'GC-101', name: 'Government College Gurugram', district: 'Gurugram', type: 'Government', students: 3240, faculty: 112, naac: 'A++', score: 92, established: 1959, principal: 'Dr. Savita Gupta', contact: '+91 98765 43210' },
  { code: 'DAV-202', name: 'DAV College Karnal', district: 'Karnal', type: 'Aided', students: 2890, faculty: 94, naac: 'A+', score: 88, established: 1948, principal: 'Dr. R. K. Sharma', contact: '+91 94160 12345' },
  { code: 'MDU-303', name: 'Maharshi Dayanand University Affiliate, Rohtak', district: 'Rohtak', type: 'Government', students: 4120, faculty: 145, naac: 'A+', score: 86, established: 1976, principal: 'Prof. Virender Gill', contact: '+91 98120 98765' },
  { code: 'HC-404', name: 'Hindu College Sonipat', district: 'Sonipat', type: 'Aided', students: 2110, faculty: 78, naac: 'A', score: 84, established: 1956, principal: 'Dr. Ashwani Khurana', contact: '+91 92542 54321' },
  { code: 'GC-505', name: 'Government PG College Hisar', district: 'Hisar', type: 'Government', students: 3680, faculty: 120, naac: 'A', score: 82, established: 1950, principal: 'Dr. P. S. Rohilla', contact: '+91 94661 56789' },
  { code: 'GCW-606', name: 'Govt. College for Women Bhiwani', district: 'Bhiwani', type: 'Government', students: 1950, faculty: 65, naac: 'B++', score: 78, established: 1971, principal: 'Dr. Neelam Lamba', contact: '+91 98132 11223' },
  { code: 'GC-707', name: 'Government College Jhajjar', district: 'Jhajjar', type: 'Government', students: 2450, faculty: 82, naac: 'B++', score: 75, established: 1961, principal: 'Dr. Dharamveer Singh', contact: '+91 94165 44332' },
  { code: 'GC-808', name: 'Government College Ambala Cantt.', district: 'Yamunanagar', type: 'Government', students: 1780, faculty: 58, naac: 'B/C', score: 68, established: 1993, principal: 'Dr. Suresh Kumar', contact: '+91 94164 55667' },
];

const FACULTY_DIRECTORY = [
  { id: 'F-001', name: 'Prof. Anshu Malhotra', department: 'Computer Science', qualification: 'Ph.D. (IIT Delhi)', experience: '18 Years', publications: 14, college: 'Government College Gurugram' },
  { id: 'F-002', name: 'Dr. Rajesh Chahal', department: 'Physics', qualification: 'Ph.D. (IISc Bangalore)', experience: '12 Years', publications: 9, college: 'DAV College Karnal' },
  { id: 'F-003', name: 'Dr. Meena Malik', department: 'Chemistry', qualification: 'Ph.D. (MDU Rohtak)', experience: '15 Years', publications: 11, college: 'Government PG College Hisar' },
  { id: 'F-004', name: 'Prof. Ramesh Kataria', department: 'Mathematics', qualification: 'Ph.D. (PU Chandigarh)', experience: '22 Years', publications: 19, college: 'Maharshi Dayanand University Affiliate, Rohtak' },
  { id: 'F-005', name: 'Dr. Preeti Sangwan', department: 'English', qualification: 'Ph.D. (JNU)', experience: '8 Years', publications: 4, college: 'Govt. College for Women Bhiwani' },
];

const RESEARCH_GRANTS = [
  { id: 'RG-801', title: 'AI-Based Crop Yield Prediction for Haryana Districts', pi: 'Prof. Anshu Malhotra', funding: '₹14.5 Lakhs', source: 'DST Haryana', status: 'Active' },
  { id: 'RG-802', title: 'Solar Cell Efficiency Optimization Using Nanomaterials', pi: 'Dr. Rajesh Chahal', funding: '₹22.0 Lakhs', source: 'SERB Govt of India', status: 'Active' },
  { id: 'RG-803', title: 'Analysis of Groundwater Contaminants in Yamunanagar Industrial Zone', pi: 'Dr. Meena Malik', funding: '₹9.2 Lakhs', source: 'HEC Haryana', status: 'Completed' },
  { id: 'RG-804', title: 'Statewide Digital Literacy Impact Assessment on Women Students', pi: 'Dr. Preeti Sangwan', funding: '₹5.6 Lakhs', source: 'DHE Grant', status: 'Under Review' },
];

const PATENTS_DATA = [
  { id: 'P-101', title: 'Water Purification Using Activated Carbon Nano-filter', pi: 'Dr. Meena Malik', status: 'Granted', year: 2025 },
  { id: 'P-102', title: 'IOT-Enabled Smart Class Attendance and Security System', pi: 'Prof. Anshu Malhotra', status: 'Published', year: 2026 },
  { id: 'P-103', title: 'Low-Cost Portable Soil Nitrogen Composition Tester', pi: 'Dr. Rajesh Chahal', status: 'Filed', year: 2026 },
];

const NAAC_CRITERIA_SCORES = [
  { id: 1, criteria: 'Curricular Aspects', weight: 100, score: 3.65 },
  { id: 2, criteria: 'Teaching-Learning and Evaluation', weight: 350, score: 3.42 },
  { id: 3, criteria: 'Research, Innovations and Extension', weight: 120, score: 3.10 },
  { id: 4, criteria: 'Infrastructure and Learning Resources', weight: 100, score: 3.58 },
  { id: 5, criteria: 'Student Support and Progression', weight: 130, score: 3.45 },
  { id: 6, criteria: 'Governance, Leadership and Management', weight: 100, score: 3.32 },
  { id: 7, criteria: 'Institutional Values and Best Practices', weight: 100, score: 3.78 },
];

const MOCK_SCHEME_COLLEGES = [
  { id: 1, college: 'Government College Gurugram', score: 92, status: 'Shortlisted', students: 3240, district: 'Gurugram' },
  { id: 2, college: 'DAV College Karnal', score: 88, status: 'Under Review', students: 2890, district: 'Karnal' },
  { id: 3, college: 'Maharshi Dayanand University Affiliate, Rohtak', score: 86, status: 'Under Review', students: 4120, district: 'Rohtak' },
  { id: 4, college: 'Hindu College Sonipat', score: 84, status: 'Pending', students: 2110, district: 'Sonipat' },
  { id: 5, college: 'Government PG College Hisar', score: 82, status: 'Pending', students: 3680, district: 'Hisar' },
  { id: 6, college: 'Government College Jhajjar', score: 75, status: 'Rejected', students: 2450, district: 'Jhajjar' },
];

const COMPLIANCE_FILES = [
  { id: 'CF-01', college: 'Government College Gurugram', profile: 'Uploaded', assessment: 'Uploaded', faculty: 'Uploaded', lastUpdated: 'May 18, 2026' },
  { id: 'CF-02', college: 'DAV College Karnal', profile: 'Uploaded', assessment: 'Uploaded', faculty: 'Pending', lastUpdated: 'May 19, 2026' },
  { id: 'CF-03', college: 'Maharshi Dayanand University Affiliate, Rohtak', profile: 'Uploaded', assessment: 'Pending', faculty: 'Uploaded', lastUpdated: 'May 15, 2026' },
  { id: 'CF-04', college: 'Hindu College Sonipat', profile: 'Pending', assessment: 'Pending', faculty: 'Pending', lastUpdated: 'May 10, 2026' },
  { id: 'CF-05', college: 'Government PG College Hisar', profile: 'Uploaded', assessment: 'Uploaded', faculty: 'Uploaded', lastUpdated: 'May 19, 2026' },
];

const YEARLY_ENROLLMENT_TRENDS = [
  { year: '2021', UG: 145000, PG: 42000 },
  { year: '2022', UG: 152000, PG: 46000 },
  { year: '2023', UG: 164000, PG: 51000 },
  { year: '2024', UG: 172000, PG: 56000 },
  { year: '2025', UG: 180000, PG: 60000 },
];

/* ── Custom Tooltip for Bar Chart ──────────────────────────────── */

const BarTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className={styles.customTooltip}>
      <p className={styles.tooltipLabel}>{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className={styles.tooltipRow}>
          <span
            className={styles.tooltipDot}
            style={{ background: p.fill }}
          />
          {p.name}: <strong>{p.value}</strong>
        </p>
      ))}
    </div>
  );
};

/* ── Main Component ────────────────────────────────────────────── */

const CollegeAdminDashboardV2 = () => {
  const [activeNav, setActiveNav] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('All');
  const [selectedGrade, setSelectedGrade] = useState('All');
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  const [selectedCollege, setSelectedCollege] = useState(null);
  
  // Settings State
  const [activeAY, setActiveAY] = useState('AY 2025–26');
  const [reviewWindowOpen, setReviewWindowOpen] = useState(true);
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [notifications, setNotifications] = useState([
    { id: 1, text: 'GC Gurugram uploaded NAAC Phase-2 Assessment Report', time: '10 mins ago', unread: true },
    { id: 2, text: 'New Scheme Application received from Hindu College Sonipat', time: '2 hours ago', unread: true },
    { id: 3, text: 'Self-Assessment submission window closes in 5 days', time: '1 day ago', unread: false }
  ]);
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  // Shortlisting State
  const [schemeColleges, setSchemeColleges] = useState(MOCK_SCHEME_COLLEGES);

  // Compare Analytics State
  const [compareCol1, setCompareCol1] = useState(COLLEGES_DATA[0].code);
  const [compareCol2, setCompareCol2] = useState(COLLEGES_DATA[1].code);

  // Toast trigger helper
  const triggerToast = (msg, type = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => {
      setToastMessage('');
    }, 4000);
  };

  // Sync Search Query when switching tabs
  useEffect(() => {
    setSearchQuery('');
  }, [activeNav]);

  // Handle live toggle simulation
  const [isLive, setIsLive] = useState(true);
  const [livePulse, setLivePulse] = useState(0);

  useEffect(() => {
    if (!isLive) return;
    const interval = setInterval(() => {
      setLivePulse(p => p + 1);
    }, 8000);
    return () => clearInterval(interval);
  }, [isLive]);

  // Filter Colleges
  const filteredColleges = useMemo(() => {
    return COLLEGES_DATA.filter(col => {
      const matchSearch = col.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          col.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          col.principal.toLowerCase().includes(searchQuery.toLowerCase());
      const matchDistrict = selectedDistrict === 'All' || col.district === selectedDistrict;
      const matchGrade = selectedGrade === 'All' || col.naac === selectedGrade;
      return matchSearch && matchDistrict && matchGrade;
    });
  }, [searchQuery, selectedDistrict, selectedGrade]);

  // Filter Faculty
  const filteredFaculty = useMemo(() => {
    return FACULTY_DIRECTORY.filter(f => {
      return f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
             f.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
             f.college.toLowerCase().includes(searchQuery.toLowerCase());
    });
  }, [searchQuery]);

  // Filter Compliance Submissions
  const filteredCompliance = useMemo(() => {
    return COMPLIANCE_FILES.filter(cf => {
      const matchSearch = cf.college.toLowerCase().includes(searchQuery.toLowerCase());
      return matchSearch;
    });
  }, [searchQuery]);

  // Handle shortlisting status change
  const handleStatusChange = (id, newStatus) => {
    setSchemeColleges(prev => 
      prev.map(col => col.id === id ? { ...col, status: newStatus } : col)
    );
    const colName = schemeColleges.find(c => c.id === id)?.college;
    triggerToast(`Status updated for ${colName} to ${newStatus}`, 'success');
  };

  // Generate Report Button Action
  const handleGenerateReport = () => {
    triggerToast(`Statewide Compliance Report compiled and saved as DHE_Compliance_Report.pdf`, 'success');
  };

  // Handle Broadcast submit
  const handleSendBroadcast = (e) => {
    e.preventDefault();
    if (!broadcastMessage.trim()) return;
    
    // Add to notification stack
    const newNotif = {
      id: Date.now(),
      text: `DHE Broadcast: "${broadcastMessage.substring(0, 45)}${broadcastMessage.length > 45 ? '...' : ''}"`,
      time: 'Just now',
      unread: true
    };
    setNotifications(prev => [newNotif, ...prev]);
    setBroadcastMessage('');
    triggerToast('Broadcast bulletin dispatched to all Haryana institutions!', 'success');
  };

  // Clear unread notifications count
  const handleBellClick = () => {
    setShowNotificationDropdown(!showNotificationDropdown);
    setShowProfileDropdown(false);
    // Mark all as read
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  // Unread count calculator
  const unreadNotifsCount = notifications.filter(n => n.unread).length;

  // Selected Colleges for comparison data
  const collegeObj1 = COLLEGES_DATA.find(c => c.code === compareCol1) || COLLEGES_DATA[0];
  const collegeObj2 = COLLEGES_DATA.find(c => c.code === compareCol2) || COLLEGES_DATA[1];

  const comparisonRadarData = [
    { subject: 'NAAC Score', A: collegeObj1.score, B: collegeObj2.score },
    { subject: 'Students (x30)', A: Math.round(collegeObj1.students / 30), B: Math.round(collegeObj2.students / 30) },
    { subject: 'Faculty', A: collegeObj1.faculty, B: collegeObj2.faculty },
    { subject: 'Established Year (Relative)', A: (2026 - collegeObj1.established) * 1.5, B: (2026 - collegeObj2.established) * 1.5 },
  ];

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
        {/* Header / Brand */}
        <div className={styles.sidebarHeader}>
          <div className={styles.brandIcon}>
            <School size={20} />
          </div>
          <div className={styles.brandText}>
            <span className={styles.brandName}>ShikshaSetu</span>
            <span className={styles.brandSub}>HARYANA GOVT.</span>
          </div>
        </div>

        {/* Navigation Groups */}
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
                      setActiveNav(item.id);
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
          ))}
        </nav>

        {/* Footer / User profile */}
        <div className={styles.sidebarFooter} onClick={() => { setShowProfileDropdown(!showProfileDropdown); setShowNotificationDropdown(false); }}>
          <div className={styles.footerAvatar}>RV</div>
          <div className={styles.footerInfo}>
            <div className={styles.footerName}>Rajesh Verma</div>
            <div className={styles.footerRole}>Higher Education DHE</div>
          </div>
          <ChevronDown size={14} className={styles.footerChevron} />
          
          {showProfileDropdown && (
            <div className={styles.profileDropdown}>
              <div className={styles.dropdownHeader}>
                <strong>DHE Admin Panel</strong>
                <span>rajesh.verma@haryana.gov.in</span>
              </div>
              <div className={styles.dropdownDivider} />
              <div className={styles.dropdownItem} onClick={() => triggerToast('Profile editing is restricted in guest sessions', 'warning')}>
                <Users size={14} /> View Admin Profile
              </div>
              <div className={styles.dropdownItem} onClick={() => { setActiveNav('settings'); setShowProfileDropdown(false); }}>
                <Settings size={14} /> Portal Settings
              </div>
              <div className={styles.dropdownDivider} />
              <div className={`${styles.dropdownItem} ${styles.logout}`} onClick={() => triggerToast('Logout disabled. Direct sandbox bypass enabled.')}>
                Exit Session
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div
          className={styles.mobileOverlay}
          onClick={() => setMobileMenuOpen(false)}
        />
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
              {activeNav.charAt(0).toUpperCase() + activeNav.slice(1).replace('datasubmission', 'Data Submission').replace('research', 'Research & IPR').replace('accreditation', 'Accreditation Metrics')}
            </h1>
          </div>
          <div className={styles.topbarRight}>
            
            {/* Context-aware Top Search Bar */}
            <div className={styles.searchBox}>
              <Search size={15} className={styles.searchIcon} />
              <input
                type="text"
                className={styles.searchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  activeNav === 'colleges' ? 'Search by college, principal...' :
                  activeNav === 'faculty' ? 'Search faculty, subject...' :
                  activeNav === 'datasubmission' ? 'Search college uploads...' :
                  'Search in current tab...'
                }
              />
            </div>
            
            <span className={styles.ayBadge}>{activeAY}</span>
            
            <span className={styles.livePill} onClick={() => { setIsLive(!isLive); triggerToast(isLive ? 'Live dashboard data sync paused' : 'Live dashboard data sync resumed'); }}>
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
                    <span>Statewide Bulletin Notifications</span>
                    <span className={styles.notifCount}>{unreadNotifsCount} New</span>
                  </div>
                  <div className={styles.notifList}>
                    {notifications.map(n => (
                      <div key={n.id} className={`${styles.notifItem} ${n.unread ? styles.unreadItem : ''}`}>
                        <div className={styles.notifDot} />
                        <div className={styles.notifTextContainer}>
                          <p className={styles.notifText}>{n.text}</p>
                          <span className={styles.notifTime}>{n.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className={styles.topbarAvatar} onClick={() => { setActiveNav('settings'); }}>RV</div>
          </div>
        </header>

        {/* Content Area */}
        <div className={styles.contentArea}>
          
          {/* TAB 1: OVERVIEW/DASHBOARD */}
          {activeNav === 'dashboard' && (
            <>
              {/* Greeting */}
              <section className={styles.greetingSection}>
                <div>
                  <div className={styles.greetingKicker}>OVERVIEW · {activeAY}</div>
                  <h2 className={styles.greetingTitle}>Good morning, Rajesh 👋</h2>
                  <p className={styles.greetingSub}>
                    Statewide academic compliance is tracking ahead of last quarter by 4.2%.
                  </p>
                </div>
                <button className={styles.generateBtn} onClick={handleGenerateReport}>
                  Generate Report
                  <span className={styles.generateBtnIcon}>
                    <ArrowUpRight size={16} />
                  </span>
                </button>
              </section>

              {/* KPI Cards */}
              <div className={styles.kpiRow}>
                {KPI_DATA.map((kpi) => {
                  const Icon = kpi.icon;
                  // Inject small fluctuation if live
                  let displayValue = kpi.value;
                  if (isLive && livePulse > 0 && kpi.label === 'RESEARCH OUTPUTS') {
                    displayValue = String(parseInt(kpi.value) + (livePulse % 3));
                  }
                  return (
                    <div key={kpi.label} className={styles.kpiCard}>
                      <div
                        className={styles.kpiCardAccent}
                        style={{ background: kpi.accentColor }}
                      />
                      <div
                        className={styles.kpiCardIcon}
                        style={{ background: kpi.iconBg, color: kpi.iconColor }}
                      >
                        <Icon size={18} />
                      </div>
                      <div className={styles.kpiCardLabel}>{kpi.label}</div>
                      <div className={styles.kpiCardValue}>{displayValue}</div>
                      <div className={styles.kpiCardDelta}>
                        <span className={styles.deltaIcon}>
                          <TrendingUp size={13} />
                        </span>
                        {kpi.delta}
                        <span className={styles.deltaText}>{kpi.deltaText}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Charts Row */}
              <div className={styles.chartsRow}>
                {/* District Bar Chart */}
                <div className={styles.chartCard}>
                  <div className={styles.chartCardHeader}>
                    <div>
                      <div className={styles.chartLabel}>DISTRICT SUBMISSIONS</div>
                      <div className={styles.chartTitle}>
                        Submitted vs Pending — by district
                      </div>
                    </div>
                    <div className={styles.chartLegend}>
                      <span className={styles.legendItem}>
                        <span
                          className={styles.legendDot}
                          style={{ background: '#f97316' }}
                        />
                        Submitted
                      </span>
                      <span className={styles.legendItem}>
                        <span
                          className={styles.legendDot}
                          style={{ background: '#cbd5e1' }}
                        />
                        Pending
                      </span>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart
                      data={DISTRICT_DATA}
                      layout="vertical"
                      margin={{ top: 0, right: 20, bottom: 0, left: 10 }}
                      barCategoryGap="28%"
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#f1f5f9"
                        horizontal={false}
                      />
                      <XAxis
                        type="number"
                        tick={{ fontSize: 12, fill: '#94a3b8' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="district"
                        tick={{ fontSize: 12, fill: '#64748b' }}
                        axisLine={false}
                        tickLine={false}
                        width={90}
                      />
                      <Tooltip content={<BarTooltip />} />
                      <Bar
                        dataKey="submitted"
                        fill="#f97316"
                        radius={[0, 4, 4, 0]}
                        barSize={14}
                        name="Submitted"
                      />
                      <Bar
                        dataKey="pending"
                        fill="#cbd5e1"
                        radius={[0, 4, 4, 0]}
                        barSize={14}
                        name="Pending"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* NAAC Donut Chart */}
                <div className={styles.chartCard}>
                  <div className={styles.chartCardHeader}>
                    <div>
                      <div className={styles.chartLabel}>NAAC GRADE SPLIT</div>
                      <div className={styles.chartTitle}>
                        Accreditation distribution
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <ResponsiveContainer width="100%" height={220}>
                      <PieChart>
                        <Pie
                          data={NAAC_DATA}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={95}
                          paddingAngle={3}
                          dataKey="value"
                          stroke="none"
                        >
                          {NAAC_DATA.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0',
                            fontSize: '13px',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className={styles.donutLegend}>
                    {NAAC_DATA.map((item) => (
                      <div key={item.name} className={styles.donutLegendItem}>
                        <div className={styles.donutLegendLeft}>
                          <span
                            className={styles.donutLegendDot}
                            style={{ background: item.color }}
                          />
                          <span className={styles.donutLegendLabel}>
                            {item.name}
                          </span>
                        </div>
                        <span className={styles.donutLegendValue}>{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Leaderboard Table */}
              <div className={styles.leaderboardCard}>
                <div className={styles.leaderboardHeader}>
                  <div>
                    <div className={styles.leaderboardLabel}>LEADERBOARD</div>
                    <div className={styles.leaderboardTitle}>
                      Top performing colleges
                    </div>
                  </div>
                  <button className={styles.viewAllBtn} onClick={() => setActiveNav('colleges')}>
                    View all <ArrowUpRight size={14} />
                  </button>
                </div>
                <table className={styles.leaderboardTable}>
                  <thead>
                    <tr>
                      <th style={{ width: '40px' }}>Rank</th>
                      <th>College</th>
                      <th>District</th>
                      <th>Students</th>
                      <th>Grade</th>
                      <th>Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {LEADERBOARD_DATA.map((row) => (
                      <tr key={row.rank}>
                        <td className={styles.collegeRank}>{row.rank}</td>
                        <td className={styles.collegeNameCell} onClick={() => {
                          const original = COLLEGES_DATA.find(c => c.name === row.college);
                          if (original) setSelectedCollege(original);
                        }} style={{ cursor: 'pointer' }}>
                          {row.college}
                          <Sparkles size={11} className={styles.sparkIcon} />
                        </td>
                        <td>{row.district}</td>
                        <td>{row.students}</td>
                        <td>
                          <span className={styles.gradeBadge}>{row.grade}</span>
                        </td>
                        <td>
                          <div className={styles.scoreContainer}>
                            <span className={styles.scoreLabel}>{row.score}%</span>
                            <div className={styles.scoreBar}>
                              <div
                                className={styles.scoreBarFill}
                                style={{ width: `${row.score}%` }}
                              />
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* TAB 2: COLLEGES DIRECTORY */}
          {activeNav === 'colleges' && (
            <div className={styles.tabContentCard}>
              <div className={styles.filterSectionHeader}>
                <div className={styles.filterLeft}>
                  <h3>Institution Directory</h3>
                  <p>Comprehensive listing of government and aided institutions under DHE Haryana.</p>
                </div>
                
                {/* Dropdowns */}
                <div className={styles.filterControls}>
                  <div className={styles.filterGroup}>
                    <Filter size={14} />
                    <select value={selectedDistrict} onChange={(e) => setSelectedDistrict(e.target.value)}>
                      <option value="All">All Districts</option>
                      {Array.from(new Set(COLLEGES_DATA.map(c => c.district))).map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className={styles.filterGroup}>
                    <Award size={14} />
                    <select value={selectedGrade} onChange={(e) => setSelectedGrade(e.target.value)}>
                      <option value="All">All Grades</option>
                      <option value="A++">A++</option>
                      <option value="A+">A+</option>
                      <option value="A">A</option>
                      <option value="B++">B++</option>
                      <option value="B/C">B/C</option>
                    </select>
                  </div>
                  
                  {(selectedDistrict !== 'All' || selectedGrade !== 'All' || searchQuery !== '') && (
                    <button className={styles.resetBtn} onClick={() => { setSelectedDistrict('All'); setSelectedGrade('All'); setSearchQuery(''); }}>
                      <RotateCcw size={14} /> Reset
                    </button>
                  )}
                </div>
              </div>

              {/* Colleges Grid */}
              <div className={styles.collegesGrid}>
                {filteredColleges.length > 0 ? (
                  filteredColleges.map((col) => (
                    <div key={col.code} className={styles.directoryCard}>
                      <div className={styles.dirCardHeader}>
                        <span className={styles.dirCode}>{col.code}</span>
                        <span className={`${styles.badgeType} ${styles[col.type.toLowerCase()]}`}>{col.type}</span>
                      </div>
                      <h4 className={styles.dirName}>{col.name}</h4>
                      <p className={styles.dirKicker}>{col.district} District · Est. {col.established}</p>
                      
                      <div className={styles.dirMetrics}>
                        <div className={styles.dirMetricItem}>
                          <span className={styles.dirLabel}>Students</span>
                          <strong className={styles.dirValue}>{col.students.toLocaleString()}</strong>
                        </div>
                        <div className={styles.dirMetricItem}>
                          <span className={styles.dirLabel}>Faculty</span>
                          <strong className={styles.dirValue}>{col.faculty}</strong>
                        </div>
                        <div className={styles.dirMetricItem}>
                          <span className={styles.dirLabel}>Grade</span>
                          <strong className={styles.gradeText}>{col.naac}</strong>
                        </div>
                      </div>

                      <div className={styles.dirFooter}>
                        <button className={styles.dirActionBtn} onClick={() => setSelectedCollege(col)}>
                          View Full Profile <ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className={styles.noResults}>
                    <AlertCircle size={32} />
                    <p>No institutions match your search and filter criteria.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: FACULTY ANALYTICS */}
          {activeNav === 'faculty' && (
            <div className={styles.tabContentCard}>
              <div className={styles.statsOverviewHeader}>
                <div className={styles.filterLeft}>
                  <h3>Statewide Faculty Audit</h3>
                  <p>Comprehensive dashboard of higher education academic professionals across Haryana.</p>
                </div>
              </div>

              <div className={styles.miniStatsRow}>
                <div className={styles.miniStatCard}>
                  <p className={styles.miniLabel}>TOTAL ACADEMIC STAFF</p>
                  <h3>12,450</h3>
                  <small className={styles.posDelta}>+3.4% this year</small>
                </div>
                <div className={styles.miniStatCard}>
                  <p className={styles.miniLabel}>PH.D. HOLDERS</p>
                  <h3>4,890</h3>
                  <small className={styles.neutralDelta}>39.2% of statewide staff</small>
                </div>
                <div className={styles.miniStatCard}>
                  <p className={styles.miniLabel}>STUDENT-FACULTY RATIO</p>
                  <h3>19:1</h3>
                  <small className={styles.posDelta}>Optimal benchmark (DHE)</small>
                </div>
              </div>

              <div className={styles.splitGrid}>
                {/* Faculty Stacked Breakdown */}
                <div className={styles.splitCard}>
                  <h4 className={styles.cardSectionTitle}>Department Enrollment & Ratios</h4>
                  <div className={styles.stackedBarContainer}>
                    {[
                      { dept: 'Arts & Humanities', staff: 4120, pct: 33, color: '#f97316' },
                      { dept: 'Science & Research', staff: 3850, pct: 31, color: '#3b82f6' },
                      { dept: 'Commerce & Management', staff: 2980, pct: 24, color: '#22c55e' },
                      { dept: 'Computer Science & Tech', staff: 1500, pct: 12, color: '#8b5cf6' }
                    ].map(item => (
                      <div key={item.dept} className={styles.progressRow}>
                        <div className={styles.progressLabelRow}>
                          <span>{item.dept}</span>
                          <strong>{item.staff.toLocaleString()} staff ({item.pct}%)</strong>
                        </div>
                        <div className={styles.progressBarBg}>
                          <div className={styles.progressBarFill} style={{ width: `${item.pct}%`, background: item.color }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Faculty Directory */}
                <div className={styles.splitCard}>
                  <h4 className={styles.cardSectionTitle}>Highlighted Senior Academic Roster</h4>
                  <div className={styles.facultyList}>
                    {filteredFaculty.map(f => (
                      <div key={f.id} className={styles.facultyItemCard}>
                        <div className={styles.facAvatar}>{(f.name.split(' ')[1] || 'F').charAt(0)}</div>
                        <div className={styles.facInfo}>
                          <h5>{f.name}</h5>
                          <p>{f.department} · {f.qualification}</p>
                          <span className={styles.facColl}>{f.college}</span>
                        </div>
                        <div className={styles.facBadge}>
                          <strong>{f.experience}</strong>
                          <span>Exp</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: STUDENTS DEMOGRAPHICS */}
          {activeNav === 'students' && (
            <div className={styles.tabContentCard}>
              <div className={styles.statsOverviewHeader}>
                <div className={styles.filterLeft}>
                  <h3>Student Demographics & Trends</h3>
                  <p>Monitoring statewide student enrollments, retention pathways, and gender parity indices.</p>
                </div>
              </div>

              <div className={styles.chartsRow}>
                <div className={styles.chartCard}>
                  <h4 className={styles.cardSectionTitle}>Enrollment Trends (UG vs PG Growth)</h4>
                  <ResponsiveContainer width="100%" height={260}>
                    <AreaChart data={YEARLY_ENROLLMENT_TRENDS} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorUG" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f97316" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorPG" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} />
                      <Tooltip />
                      <Area type="monotone" dataKey="UG" stroke="#f97316" fillOpacity={1} fill="url(#colorUG)" name="Undergraduate" />
                      <Area type="monotone" dataKey="PG" stroke="#3b82f6" fillOpacity={1} fill="url(#colorPG)" name="Postgraduate" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className={styles.chartCard}>
                  <h4 className={styles.cardSectionTitle}>Parity & Demographics Indices</h4>
                  <div className={styles.statsSubCardRow}>
                    <div className={styles.metricProgressCircle}>
                      <span className={styles.circleNumber}>52%</span>
                      <p>Female Students Statewide</p>
                      <small className={styles.greenText}>Optimal Gender Parity Index (1.08)</small>
                    </div>
                    <div className={styles.donutLegend}>
                      <div className={styles.progressRow} style={{ width: '100%' }}>
                        <div className={styles.progressLabelRow}>
                          <span>Science Streams</span>
                          <strong>38%</strong>
                        </div>
                        <div className={styles.progressBarBg}><div className={styles.progressBarFill} style={{ width: '38%', background: '#3b82f6' }} /></div>
                      </div>
                      <div className={styles.progressRow} style={{ width: '100%' }}>
                        <div className={styles.progressLabelRow}>
                          <span>Humanities Stream</span>
                          <strong>42%</strong>
                        </div>
                        <div className={styles.progressBarBg}><div className={styles.progressBarFill} style={{ width: '42%', background: '#f97316' }} /></div>
                      </div>
                      <div className={styles.progressRow} style={{ width: '100%' }}>
                        <div className={styles.progressLabelRow}>
                          <span>Commerce Streams</span>
                          <strong>20%</strong>
                        </div>
                        <div className={styles.progressBarBg}><div className={styles.progressBarFill} style={{ width: '20%', background: '#22c55e' }} /></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: RESEARCH & IPR */}
          {activeNav === 'research' && (
            <div className={styles.tabContentCard}>
              <div className={styles.statsOverviewHeader}>
                <div className={styles.filterLeft}>
                  <h3>Research & Intellectual Property Tracking</h3>
                  <p>Fostering academic innovation through centralized DHE research funding and patent filings.</p>
                </div>
              </div>

              <div className={styles.splitGrid}>
                {/* Active Grants List */}
                <div className={styles.splitCard}>
                  <h4 className={styles.cardSectionTitle}>Central DST/HEC Funded Projects</h4>
                  <table className={styles.miniTable}>
                    <thead>
                      <tr>
                        <th>Project Proposal Title</th>
                        <th>Principal Investigator</th>
                        <th>Funding</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {RESEARCH_GRANTS.map(rg => (
                        <tr key={rg.id}>
                          <td style={{ fontWeight: 600, fontSize: '13px' }}>{rg.title}</td>
                          <td>{rg.pi}</td>
                          <td><strong>{rg.funding}</strong></td>
                          <td>
                            <span className={`${styles.statusChip} ${styles[rg.status.toLowerCase().replace(' ', '')]}`}>
                              {rg.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Patent Registry */}
                <div className={styles.splitCard}>
                  <h4 className={styles.cardSectionTitle}>Recent Patent Disclosures & Registries</h4>
                  <div className={styles.patentList}>
                    {PATENTS_DATA.map(pat => (
                      <div key={pat.id} className={styles.patentItem}>
                        <FlaskConical className={styles.patentIcon} />
                        <div className={styles.patentInfo}>
                          <h5>{pat.title}</h5>
                          <p>Registry ID: {pat.id} · Lead Researcher: {pat.pi}</p>
                        </div>
                        <div className={`${styles.patentStatus} ${styles[pat.status.toLowerCase()]}`}>
                          {pat.status} ({pat.year})
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: ACCREDITATION METRICS */}
          {activeNav === 'accreditation' && (
            <div className={styles.tabContentCard}>
              <div className={styles.statsOverviewHeader}>
                <div className={styles.filterLeft}>
                  <h3>Centralized NAAC & NIRF Metric Board</h3>
                  <p>Evaluating collegiate infrastructure and education quality based on UGC parameters.</p>
                </div>
              </div>

              <div className={styles.splitGrid}>
                {/* Criteria Weights */}
                <div className={styles.splitCard}>
                  <h4 className={styles.cardSectionTitle}>NAAC Assessment Parameters & CGPA Ratios</h4>
                  <div className={styles.accredProgressStack}>
                    {NAAC_CRITERIA_SCORES.map(crit => (
                      <div key={crit.id} className={styles.progressRow}>
                        <div className={styles.progressLabelRow}>
                          <span className={styles.critHeading}>{crit.id}. {crit.criteria}</span>
                          <strong>{crit.score} / 4.00 CGPA</strong>
                        </div>
                        <div className={styles.progressBarBg}>
                          <div 
                            className={styles.progressBarFill} 
                            style={{ 
                              width: `${(crit.score / 4) * 100}%`, 
                              background: crit.score > 3.5 ? '#22c55e' : crit.score > 3.2 ? '#3b82f6' : '#f59e0b' 
                            }} 
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Upcoming Peer Reviews */}
                <div className={styles.splitCard}>
                  <h4 className={styles.cardSectionTitle}>Upcoming Scheduled NAAC Peer Visits</h4>
                  <div className={styles.auditTimeline}>
                    {[
                      { college: 'DAV College Karnal', date: 'June 05, 2026', stage: 'Institutional Prep', inspector: 'Prof. S. R. Iyengar' },
                      { college: 'Hindu College Sonipat', date: 'July 14, 2026', stage: 'Peer Review Team Visit', inspector: 'Prof. Prema Sen' },
                      { college: 'Govt. College Jhajjar', date: 'August 22, 2026', stage: 'Data Validation Stage', inspector: 'Dr. M. Sridhar' }
                    ].map((visit, index) => (
                      <div key={index} className={styles.timelineItem}>
                        <div className={styles.timelineIcon}>
                          <Calendar size={14} />
                        </div>
                        <div className={styles.timelineBody}>
                          <h5>{visit.college}</h5>
                          <p className={styles.timelineTime}>{visit.date}</p>
                          <p className={styles.timelineMeta}>Stage: <strong>{visit.stage}</strong> · Appointed Peer Lead: {visit.inspector}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: MODEL SANSKRITI SCHEME SHORTLISTING */}
          {activeNav === 'shortlisting' && (
            <div className={styles.tabContentCard}>
              <div className={styles.statsOverviewHeader}>
                <div className={styles.filterLeft}>
                  <h3>Model Sanskriti College Selection Engine</h3>
                  <p>Evaluate, score, and select high-performing colleges to upgrade under the central infrastructure scheme.</p>
                </div>
              </div>

              {/* Shortlisting Table */}
              <div className={styles.leaderboardCard} style={{ padding: 0, boxShadow: 'none' }}>
                <table className={styles.leaderboardTable}>
                  <thead>
                    <tr>
                      <th>College Name</th>
                      <th>District</th>
                      <th>Academics Score</th>
                      <th>Compliance Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {schemeColleges.map((row) => (
                      <tr key={row.id}>
                        <td className={styles.collegeNameCell} style={{ fontWeight: 600 }}>{row.college}</td>
                        <td>{row.district}</td>
                        <td>
                          <div className={styles.scoreContainer}>
                            <span className={styles.scoreLabel} style={{ background: row.score >= 85 ? '#f0fdf4' : '#fffbeb', color: row.score >= 85 ? '#16a34a' : '#d97706' }}>
                              {row.score} Points
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className={`${styles.statusChip} ${styles[row.status.toLowerCase().replace(' ', '')]}`}>
                            {row.status}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div className={styles.actionButtonGroup}>
                            {row.status !== 'Shortlisted' && (
                              <button className={styles.btnApprove} onClick={() => handleStatusChange(row.id, 'Shortlisted')}>
                                Shortlist
                              </button>
                            )}
                            {row.status !== 'Under Review' && row.status !== 'Shortlisted' && (
                              <button className={styles.btnScreening} onClick={() => handleStatusChange(row.id, 'Under Review')}>
                                Review
                              </button>
                            )}
                            {row.status !== 'Rejected' && (
                              <button className={styles.btnReject} onClick={() => handleStatusChange(row.id, 'Rejected')}>
                                Reject
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 8: DATA SUBMISSION COMPLIANCE */}
          {activeNav === 'datasubmission' && (
            <div className={styles.tabContentCard}>
              <div className={styles.statsOverviewHeader}>
                <div className={styles.filterLeft}>
                  <h3>Statewide Data Submission compliance tracker</h3>
                  <p>Live tracking of statutory document uploads required for final annual academic cycle clearances.</p>
                </div>
              </div>

              <div className={styles.leaderboardCard} style={{ padding: 0, boxShadow: 'none' }}>
                <table className={styles.leaderboardTable}>
                  <thead>
                    <tr>
                      <th>College Name</th>
                      <th>Inst. Profile Form</th>
                      <th>Self Assessment Form</th>
                      <th>Faculty Audit Log</th>
                      <th>Last Sync Date</th>
                      <th>Audits</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCompliance.map((row) => (
                      <tr key={row.id}>
                        <td className={styles.collegeNameCell} style={{ fontWeight: 600 }}>{row.college}</td>
                        <td>
                          <span className={`${styles.complianceBadge} ${row.profile === 'Uploaded' ? styles.compDone : styles.compPending}`}>
                            {row.profile === 'Uploaded' ? <CheckCircle2 size={13} /> : <AlertCircle size={13} />}
                            {row.profile}
                          </span>
                        </td>
                        <td>
                          <span className={`${styles.complianceBadge} ${row.assessment === 'Uploaded' ? styles.compDone : styles.compPending}`}>
                            {row.assessment === 'Uploaded' ? <CheckCircle2 size={13} /> : <AlertCircle size={13} />}
                            {row.assessment}
                          </span>
                        </td>
                        <td>
                          <span className={`${styles.complianceBadge} ${row.faculty === 'Uploaded' ? styles.compDone : styles.compPending}`}>
                            {row.faculty === 'Uploaded' ? <CheckCircle2 size={13} /> : <AlertCircle size={13} />}
                            {row.faculty}
                          </span>
                        </td>
                        <td>{row.lastUpdated}</td>
                        <td>
                          <button className={styles.actionBtnIcon} onClick={() => triggerToast(`Downloading archive for ${row.college.substring(0, 15)}...`)}>
                            <Download size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 9: ANALYTICS COMPARISON */}
          {activeNav === 'analytics' && (
            <div className={styles.tabContentCard}>
              <div className={styles.filterSectionHeader}>
                <div className={styles.filterLeft}>
                  <h3>Compare Collegiate Performance</h3>
                  <p>Select two Haryana colleges to trigger direct side-by-side relative radar scoring charts.</p>
                </div>
                <div className={styles.compareSelectorContainer}>
                  <div className={styles.compareSelector}>
                    <label>Primary</label>
                    <select value={compareCol1} onChange={(e) => setCompareCol1(e.target.value)}>
                      {COLLEGES_DATA.map(c => (
                        <option key={c.code} value={c.code}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className={styles.compareSelector}>
                    <label>Secondary</label>
                    <select value={compareCol2} onChange={(e) => setCompareCol2(e.target.value)}>
                      {COLLEGES_DATA.map(c => (
                        <option key={c.code} value={c.code} disabled={c.code === compareCol1}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className={styles.chartsRow}>
                {/* Radar Chart */}
                <div className={styles.chartCard} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <h4 className={styles.cardSectionTitle} style={{ alignSelf: 'flex-start' }}>Parameters Score Profile</h4>
                  <ResponsiveContainer width="100%" height={260}>
                    <RadarChart cx="50%" cy="50%" outerRadius="75%" data={comparisonRadarData}>
                      <PolarGrid stroke="#e2e8f0" />
                      <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#64748b' }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                      <Radar name={collegeObj1.name.substring(0, 15)} dataKey="A" stroke="#f97316" fill="#f97316" fillOpacity={0.25} />
                      <Radar name={collegeObj2.name.substring(0, 15)} dataKey="B" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.25} />
                      <Tooltip />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                {/* Legend Comparison Metrics */}
                <div className={styles.chartCard}>
                  <h4 className={styles.cardSectionTitle}>Side-by-Side Comparison Index</h4>
                  
                  <div className={styles.comparisonTable}>
                    <div className={styles.comparisonHeaderRow}>
                      <div className={styles.compLabelCell}>Metric Parameter</div>
                      <div className={styles.compValueCell} style={{ color: '#f97316' }}>{collegeObj1.code}</div>
                      <div className={styles.compValueCell} style={{ color: '#3b82f6' }}>{collegeObj2.code}</div>
                    </div>
                    
                    <div className={styles.compRow}>
                      <div className={styles.compLabelCell}>College Type</div>
                      <div className={styles.compValueCell}>{collegeObj1.type}</div>
                      <div className={styles.compValueCell}>{collegeObj2.type}</div>
                    </div>
                    <div className={styles.compRow}>
                      <div className={styles.compLabelCell}>Enrollment</div>
                      <div className={styles.compValueCell}>{collegeObj1.students.toLocaleString()}</div>
                      <div className={styles.compValueCell}>{collegeObj2.students.toLocaleString()}</div>
                    </div>
                    <div className={styles.compRow}>
                      <div className={styles.compLabelCell}>Faculty Staff</div>
                      <div className={styles.compValueCell}>{collegeObj1.faculty}</div>
                      <div className={styles.compValueCell}>{collegeObj2.faculty}</div>
                    </div>
                    <div className={styles.compRow}>
                      <div className={styles.compLabelCell}>NAAC CGPA Rating</div>
                      <div className={styles.compValueCell}><strong>{collegeObj1.naac} ({collegeObj1.score} pts)</strong></div>
                      <div className={styles.compValueCell}><strong>{collegeObj2.naac} ({collegeObj2.score} pts)</strong></div>
                    </div>
                    <div className={styles.compRow}>
                      <div className={styles.compLabelCell}>Established Year</div>
                      <div className={styles.compValueCell}>Est. {collegeObj1.established}</div>
                      <div className={styles.compValueCell}>Est. {collegeObj2.established}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 10: PORTAL CONFIG & SETTINGS */}
          {activeNav === 'settings' && (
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
                      <label className={styles.formLabel}>Active Appraisal Academic Cycle</label>
                      <select 
                        className={styles.formSelect} 
                        value={activeAY} 
                        onChange={(e) => { setActiveAY(e.target.value); triggerToast(`Academic appraisal cycle changed to ${e.target.value}`); }}
                      >
                        <option value="AY 2025–26">AY 2025–26 (Active Appraisal Cycle)</option>
                        <option value="AY 2024–25">AY 2024–25 (Archived Cycle)</option>
                        <option value="AY 2023–24">AY 2023–24 (Archived Cycle)</option>
                      </select>
                    </div>

                    <div className={styles.formGroup}>
                      <div className={styles.toggleRow}>
                        <div className={styles.toggleLabelGroup}>
                          <h5>Appraisal Submission Windows</h5>
                          <p>Toggle statewide college self-appraisal submissions form upload privileges.</p>
                        </div>
                        <button 
                          className={`${styles.toggleSwitch} ${reviewWindowOpen ? styles.toggleOn : ''}`}
                          onClick={() => { setReviewWindowOpen(!reviewWindowOpen); triggerToast(reviewWindowOpen ? 'Appraisal submission window LOCKED' : 'Appraisal submission window UNLOCKED'); }}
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
                          onClick={() => { setIsLive(!isLive); triggerToast(isLive ? 'Dashboard mode: Offline Cache' : 'Dashboard mode: Real-Time Live Sync'); }}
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
                        placeholder="Type alert statement here (e.g. 'All colleges are directed to complete the NAAC Phase-2 Statutory Profile uploads before May 30, 2026. Non-compliance will block further developmental funds.')"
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
      </div>

      {/* ── COLLEGE PROFILE DETAILS MODAL ── */}
      {selectedCollege && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <div className={styles.modalTitleArea}>
                <span className={styles.modalBadgeCode}>{selectedCollege.code}</span>
                <h3>{selectedCollege.name}</h3>
              </div>
              <button className={styles.closeBtn} onClick={() => setSelectedCollege(null)}>
                <X size={20} />
              </button>
            </div>
            
            <div className={styles.modalBody}>
              <div className={styles.modalInfoGrid}>
                <div className={styles.modalInfoBlock}>
                  <span className={styles.mInfoLabel}>Principal Officer</span>
                  <strong>{selectedCollege.principal}</strong>
                </div>
                <div className={styles.modalInfoBlock}>
                  <span className={styles.mInfoLabel}>Contact Coordinates</span>
                  <strong>{selectedCollege.contact}</strong>
                </div>
                <div className={styles.modalInfoBlock}>
                  <span className={styles.mInfoLabel}>Established Year</span>
                  <strong>Est. {selectedCollege.established}</strong>
                </div>
                <div className={styles.modalInfoBlock}>
                  <span className={styles.mInfoLabel}>Sub-Sector Type</span>
                  <strong>{selectedCollege.type} Institution</strong>
                </div>
              </div>

              <div className={styles.dropdownDivider} style={{ margin: '20px 0' }} />

              <div className={styles.modalSection}>
                <h4>Academic Metrics Summary</h4>
                <div className={styles.miniStatsRow} style={{ marginTop: '10px', gap: '15px' }}>
                  <div className={styles.miniStatCard}>
                    <p className={styles.miniLabel}>Total Enrollment</p>
                    <h3>{selectedCollege.students.toLocaleString()}</h3>
                  </div>
                  <div className={styles.miniStatCard}>
                    <p className={styles.miniLabel}>Assigned Faculty Staff</p>
                    <h3>{selectedCollege.faculty}</h3>
                  </div>
                  <div className={styles.miniStatCard}>
                    <p className={styles.miniLabel}>UGC NAAC Rating</p>
                    <h3>Grade {selectedCollege.naac}</h3>
                  </div>
                </div>
              </div>

              <div className={styles.modalSection} style={{ marginTop: '20px' }}>
                <h4>Institutional Operations & Clearances</h4>
                <div className={styles.modalComplianceGrid}>
                  <div className={styles.modalCompItem}>
                    <CheckCircle2 size={16} className={styles.greenText} />
                    <span>Statutory Institutional Profile uploaded</span>
                  </div>
                  <div className={styles.modalCompItem}>
                    <CheckCircle2 size={16} className={styles.greenText} />
                    <span>Self-Assessment clearance verified</span>
                  </div>
                  <div className={styles.modalCompItem}>
                    <CheckCircle2 size={16} className={styles.greenText} />
                    <span>Faculty audit log registers synced</span>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.modalFooter}>
              <button className={styles.generateBtn} onClick={() => {
                triggerToast(`Archived audit file downloaded for ${selectedCollege.code}`);
                setSelectedCollege(null);
              }}>
                <Download size={15} /> Download Appraisal PDF Archive
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default CollegeAdminDashboardV2;
