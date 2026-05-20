import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  LayoutDashboard, Users, GraduationCap, School, BookOpen, 
  FlaskConical, Award, ListChecks, Database, Settings, 
  Search, Bell, ChevronDown, ArrowUpRight, TrendingUp, Menu, 
  X, CheckCircle2, AlertCircle, FileText, Download, Phone, 
  Mail, Calendar, ShieldAlert, Sparkles, LogOut, Check, ChevronRight,
  FileSpreadsheet
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { fetchCollegeDashboard } from '../../services/api';
import CollegeFormsTab from './CollegeFormsTab';
import CollegeFormViewer from './CollegeFormViewer';
import styles from './CollegeDashboard.module.css';
import hshecLogo from '../../assets/hshec_logo.png';

/* ── Static Mock Data Scoped to a Single College (GC Gurugram) ── */

const STUDENT_DATA = [
  { rollNo: "GC-2023-001", name: "Priya Sharma", dept: "CSE", sem: "VI", cgpa: "9.2", status: "Active" },
  { rollNo: "GC-2023-014", name: "Amit Verma", dept: "Commerce", sem: "IV", cgpa: "8.5", status: "Active" },
  { rollNo: "GC-2023-088", name: "Rahul Gupta", dept: "Arts", sem: "II", cgpa: "7.8", status: "Active" },
  { rollNo: "GC-2023-112", name: "Sneha Rao", dept: "Law", sem: "VI", cgpa: "9.6", status: "Active" },
  { rollNo: "GC-2023-045", name: "Vikas Hooda", dept: "Science", sem: "VI", cgpa: "6.8", status: "Academic Probation" },
  { rollNo: "GC-2023-203", name: "Neelam Yadav", dept: "CSE", sem: "IV", cgpa: "8.9", status: "Active" },
  { rollNo: "GC-2023-156", name: "Rajat Saini", dept: "Commerce", sem: "VI", cgpa: "7.5", status: "Active" },
  { rollNo: "GC-2023-079", name: "Pooja Dahiya", dept: "Science", sem: "II", cgpa: "8.1", status: "Active" }
];

const FACULTY_DATA = [
  { id: "FAC-101", name: "Dr. Savita Gupta", dept: "Computer Science", designation: "Principal & Professor", email: "principal.gcg@gmail.com", score: 96, status: "Present" },
  { id: "FAC-102", name: "Dr. R. K. Sharma", dept: "Commerce", designation: "HOD & Professor", email: "rksharma.commerce@gmail.com", score: 94, status: "Present" },
  { id: "FAC-103", name: "Prof. Anshu Malhotra", dept: "CSE", designation: "Assistant Professor", email: "anshu.malhotra@gmail.com", score: 92, status: "On Leave" },
  { id: "FAC-104", name: "Dr. Meena Malik", dept: "Chemistry", designation: "Associate Professor", email: "meena.malik@gmail.com", score: 89, status: "Present" },
  { id: "FAC-105", name: "Dr. Rajesh Chahal", dept: "Physics", designation: "Associate Professor", email: "rajesh.chahal@gmail.com", score: 88, status: "Present" },
  { id: "FAC-106", name: "Prof. Preeti Sangwan", dept: "Arts", designation: "Assistant Professor", email: "preeti.sangwan@gmail.com", score: 86, status: "Present" },
  { id: "FAC-107", name: "Dr. Suresh Kumar", dept: "Mathematics", designation: "Professor", email: "suresh.kumar@gmail.com", score: 82, status: "Present" }
];

const COURSE_DATA = [
  { code: "CSE-301", name: "Advanced Java Programming", dept: "CSE", sem: "VI", strength: 65, credits: 4, instructor: "Prof. Anshu Malhotra" },
  { code: "COM-202", name: "Corporate Accounting", dept: "Commerce", sem: "IV", strength: 82, credits: 3, instructor: "Dr. R. K. Sharma" },
  { code: "ART-103", name: "Indian History & Culture", dept: "Arts", sem: "II", strength: 120, credits: 3, instructor: "Prof. Preeti Sangwan" },
  { code: "LAW-312", name: "Constitutional Law of India", dept: "Law", sem: "VI", strength: 45, credits: 5, instructor: "Adv. Harish Hooda" },
  { code: "SCI-304", name: "Organic Chemistry II", dept: "Science", sem: "VI", strength: 52, credits: 4, instructor: "Dr. Meena Malik" },
  { code: "CSE-201", name: "Data Structures & Algorithms", dept: "CSE", sem: "IV", strength: 60, credits: 4, instructor: "Dr. Savita Gupta" },
  { code: "SCI-102", name: "Thermodynamics & Waves", dept: "Science", sem: "II", strength: 75, credits: 3, instructor: "Dr. Rajesh Chahal" }
];

const ATTENDANCE_TREND = [
  { month: "Jan", attendance: 85 },
  { month: "Feb", attendance: 88 },
  { month: "Mar", attendance: 86 },
  { month: "Apr", attendance: 89 },
  { month: "May", attendance: 91 },
  { month: "Jun", attendance: 87 }
];

const DEPT_DISTRIBUTION = [
  { name: "CSE", value: 780, color: "#f97316" },
  { name: "Commerce", value: 920, color: "#3b82f6" },
  { name: "Arts", value: 810, color: "#8b5cf6" },
  { name: "Science", value: 530, color: "#ef4444" },
  { name: "Law", value: 200, color: "#22c55e" }
];

const EXAM_RESULTS = [
  { name: "Priya Sharma", subject: "Advanced Java", marks: 92, grade: "A+" },
  { name: "Amit Verma", subject: "Corporate Accounting", marks: 85, grade: "A" },
  { name: "Rahul Gupta", subject: "Indian History", marks: 78, grade: "B++" },
  { name: "Sneha Rao", subject: "Constitutional Law", marks: 94, grade: "A++" },
  { name: "Vikas Hooda", subject: "Organic Chemistry", marks: 68, grade: "B" }
];

const RESEARCH_PROJECTS = [
  { title: "AI-Based Crop Yield Prediction for Haryana Districts", pi: "Prof. Anshu Malhotra", funding: "₹14.5 Lakhs", source: "DST Haryana", status: "Active" },
  { title: "Solar Cell Efficiency Optimization Using Nanomaterials", pi: "Dr. Rajesh Chahal", funding: "₹22.0 Lakhs", source: "SERB Govt of India", status: "Active" },
  { title: "Analysis of Groundwater Contaminants in Yamunanagar Industrial Zone", pi: "Dr. Meena Malik", funding: "₹9.2 Lakhs", source: "HEC Haryana", status: "Completed" }
];

const PATENTS_DATA = [
  { id: "P-101", title: "Water Purification Using Activated Carbon Nano-filter", pi: "Dr. Meena Malik", status: "Granted", year: 2025 },
  { id: "P-102", title: "IOT-Enabled Smart Class Attendance and Security System", pi: "Prof. Anshu Malhotra", status: "Published", year: 2026 },
  { id: "P-103", title: "Low-Cost Portable Soil Nitrogen Composition Tester", pi: "Dr. Rajesh Chahal", status: "Filed", year: 2026 }
];

/* ── Main Component ── */
const CollegeDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const { institutionCode, tab, formNameSlug, formId } = useParams();
  const activeNav = (formNameSlug || tab === 'forms') ? 'forms' : (tab || 'dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [isLive, setIsLive] = useState(true);
  const [livePulse, setLivePulse] = useState(0);

  /* ── Backend data states ── */
  const [backendData, setBackendData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  /* ── Form States for Settings tab ── */
  const [collegeEmail, setCollegeEmail] = useState("principal.gcg@gmail.com");
  const [collegeContact, setCollegeContact] = useState("0124-2322418");
  const [collegeAddress, setCollegeAddress] = useState("Railway Rd, Gurugram, Haryana 122001");
  const [activeAY, setActiveAY] = useState('AY 2025–26');

  /* ── Interactive Filters ── */
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedSem, setSelectedSem] = useState('All');

  // Reset page filters on tab routing change
  useEffect(() => {
    setSearchQuery('');
    setSelectedDept('All');
    setSelectedSem('All');
  }, [tab, formNameSlug]);

  /* ── Load real data from recently updated production API ── */
  const loadBackendData = useCallback(async () => {
    try {
      const result = await fetchCollegeDashboard();
      setBackendData(result);
      setApiError(null);
    } catch (err) {
      console.warn("Failed fetching backend dashboard, utilizing session fallbacks", err);
      // Fail silently to mock data since we want production-grade fallbacks
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBackendData();
    const interval = setInterval(loadBackendData, 60000);
    return () => clearInterval(interval);
  }, [loadBackendData]);

  /* ── Live Sync Simulator ── */
  useEffect(() => {
    if (!isLive) return;
    const interval = setInterval(() => {
      setLivePulse(p => p + 1);
    }, 8000);
    return () => clearInterval(interval);
  }, [isLive]);

  /* ── Toast Helper ── */
  const triggerToast = (msg, type = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => {
      setToastMessage('');
    }, 4000);
  };

  /* ── Profile Fallbacks based on user and database details ── */
  const collegeName = user?.college?.name || backendData?.college_name || "Government College Gurugram";
  const principalName = user?.first_name ? `${user.first_name} ${user.last_name || ""}` : backendData?.principal_name || "Dr. Savita Gupta";
  const aisheCode = user?.college?.code || backendData?.aishe_code || "C-24018";
  const userInitials = principalName.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase() || "SG";

  /* ── Scoped Sidebar Items ── */
  const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'faculty', label: 'Faculty', icon: School },
    { id: 'courses', label: 'Courses', icon: BookOpen },
    { id: 'attendance', label: 'Attendance', icon: GraduationCap },
    { id: 'examinations', label: 'Examinations', icon: ListChecks },
    { id: 'research', label: 'Research', icon: FlaskConical },
    { id: 'forms', label: 'Forms', icon: FileSpreadsheet },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  /* ── Notification state ── */
  const [notifications, setNotifications] = useState([
    { id: 1, text: 'Semester VI exam schedules have been verified and approved.', time: '5 mins ago', unread: true },
    { id: 2, text: 'Faculty performance report audit completed successfully.', time: '2 hours ago', unread: true },
    { id: 3, text: 'University notice: submission deadline for NAAC Phase-2 reports.', time: '1 day ago', unread: false }
  ]);
  const unreadCount = notifications.filter(n => n.unread).length;

  const handleBellClick = () => {
    setShowNotificationDropdown(!showNotificationDropdown);
    setShowProfileDropdown(false);
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  /* ── Filtered Datasets for Tabs ── */
  const filteredStudents = useMemo(() => {
    return STUDENT_DATA.filter(s => {
      const matchSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.rollNo.toLowerCase().includes(searchQuery.toLowerCase());
      const matchDept = selectedDept === 'All' || s.dept === selectedDept;
      const matchSem = selectedSem === 'All' || s.sem === selectedSem;
      return matchSearch && matchDept && matchSem;
    });
  }, [searchQuery, selectedDept, selectedSem]);

  const filteredFaculty = useMemo(() => {
    return FACULTY_DATA.filter(f => {
      const matchSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase()) || f.email.toLowerCase().includes(searchQuery.toLowerCase());
      const matchDept = selectedDept === 'All' || f.dept.toLowerCase().includes(selectedDept.toLowerCase());
      return matchSearch && matchDept;
    });
  }, [searchQuery, selectedDept]);

  const filteredCourses = useMemo(() => {
    return COURSE_DATA.filter(c => {
      const matchSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.code.toLowerCase().includes(searchQuery.toLowerCase());
      const matchDept = selectedDept === 'All' || c.dept === selectedDept;
      const matchSem = selectedSem === 'All' || c.sem === selectedSem;
      return matchSearch && matchDept && matchSem;
    });
  }, [searchQuery, selectedDept, selectedSem]);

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

      {/* ── SIDEBAR (Dark Navy & Orange Accent) ── */}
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
            <div className={styles.navGroupLabel}>College Portal</div>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  className={`${styles.navItem} ${isActive ? styles.navItemActive : ''}`}
                  onClick={() => {
                    const base = window.location.pathname.includes('/institution/') ? 'institution' : 'institutions';
                    const code = institutionCode || user?.college?.code || 'C-24018';
                    if (item.id === 'dashboard') {
                      navigate(`/${base}/${code}/dashboard`);
                    } else {
                      navigate(`/${base}/${code}/dashboard/${item.id}`);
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

        {/* Sidebar Profile Footer */}
        <div className={styles.sidebarFooter} onClick={() => { setShowProfileDropdown(!showProfileDropdown); setShowNotificationDropdown(false); }}>
          <div className={styles.footerAvatar}>{userInitials}</div>
          <div className={styles.footerInfo}>
            <div className={styles.footerName}>{principalName}</div>
            <div className={styles.footerRole}>College Principal</div>
          </div>
          <ChevronDown size={14} className={styles.footerChevron} />
          
          {showProfileDropdown && (
            <div className={styles.profileDropdown}>
              <div className={styles.dropdownHeader}>
                <strong>{principalName}</strong>
                <span>AISHE Code: {aisheCode}</span>
              </div>
              <div className={styles.dropdownDivider} />
              <div className={styles.dropdownItem} onClick={() => {
                const base = window.location.pathname.includes('/institution/') ? 'institution' : 'institutions';
                const code = institutionCode || user?.college?.code || 'C-24018';
                navigate(`/${base}/${code}/dashboard/settings`);
                setShowProfileDropdown(false);
              }}>
                <Settings size={14} /> College Settings
              </div>
              <div className={styles.dropdownItem} onClick={() => triggerToast('Viewing credentials details', 'success')}>
                <Award size={14} /> Accreditation details
              </div>
              <div className={styles.dropdownDivider} />
              <div className={`${styles.dropdownItem} ${styles.logout}`} onClick={async () => {
                try {
                  await logout();
                  triggerToast('Exit session completed', 'success');
                } catch {
                  triggerToast('Session closed', 'success');
                }
              }}>
                <LogOut size={14} /> Exit Session
              </div>
            </div>
          )}
        </div>
      </aside>

      {mobileMenuOpen && (
        <div className={styles.mobileOverlay} onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* ── MAIN CONTENT AREA ── */}
      <div className={styles.mainPanel}>
        
        {/* Sticky Topbar */}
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
              {collegeName}
            </h1>
          </div>
          
          <div className={styles.topbarRight}>
            
            {/* Search Box */}
            <div className={styles.searchBox}>
              <Search size={15} className={styles.searchIcon} />
              <input
                type="text"
                className={styles.searchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  activeNav === 'students' ? 'Search by roll number, name...' :
                  activeNav === 'faculty' ? 'Search by faculty name...' :
                  activeNav === 'courses' ? 'Search by course code, name...' :
                  'Search in current tab...'
                }
              />
            </div>
            
            <span className={styles.ayBadge}>Semester VI ({activeAY})</span>
            
            <span className={styles.livePill} onClick={() => { setIsLive(!isLive); triggerToast(isLive ? 'Realtime sync paused' : 'Realtime sync resumed'); }}>
              <span className={`${styles.liveDot} ${isLive ? '' : styles.paused}`} />
              {isLive ? 'Live' : 'Paused'}
            </span>
            
            {/* Notification Bell */}
            <div className={styles.notificationWrapper}>
              <button className={styles.bellBtn} onClick={handleBellClick} aria-label="Notifications">
                <Bell size={19} />
                {unreadCount > 0 && <span className={styles.bellDot} />}
              </button>
              
              {showNotificationDropdown && (
                <div className={styles.notificationDropdown}>
                  <div className={styles.notifHeader}>
                    <span>Institutional Bulletins</span>
                    <span className={styles.notifCount}>{unreadCount} New</span>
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

            <div className={styles.topbarAvatar} onClick={() => {
              const base = window.location.pathname.includes('/institution/') ? 'institution' : 'institutions';
              const code = institutionCode || user?.college?.code || 'C-24018';
              navigate(`/${base}/${code}/dashboard/settings`);
            }}>{userInitials}</div>
          </div>
        </header>

        {/* Sub-view Content render */}
        <div className={styles.contentArea}>
          
          {/* TAB 1: OVERVIEW DASHBOARD */}
          {activeNav === 'dashboard' && (
            <>
              {/* Welcome Section */}
              <section className={styles.greetingSection}>
                <div>
                  <div className={styles.greetingKicker}>Institutional Overview · {activeAY}</div>
                  <h2 className={styles.greetingTitle}>Welcome Back, {principalName} 👋</h2>
                  <p className={styles.greetingSub}>
                    Overall attendance and academic results are currently pacing 3.4% higher than last semester.
                  </p>
                </div>
                <button className={styles.generateBtn} onClick={() => triggerToast("Compiling GC Gurugram Institutional Report...", "success")}>
                  Export Report <ArrowUpRight size={16} />
                </button>
              </section>

              {/* KPI Cards Row (Row of 4) */}
              <div className={styles.kpiRow}>
                {/* Card 1: Total Students */}
                <div className={styles.kpiCard}>
                  <div className={styles.kpiCardAccent} style={{ background: '#f97316' }} />
                  <div className={styles.kpiCardIcon} style={{ background: 'rgba(249,115,22,0.12)', color: '#f97316' }}>
                    <Users size={18} />
                  </div>
                  <div className={styles.kpiCardLabel}>Total Students</div>
                  <div className={styles.kpiCardValue}>3,240</div>
                  <div className={styles.kpiCardDelta}>
                    <TrendingUp size={13} className={styles.deltaIcon} />
                    +4.3%
                    <span className={styles.deltaText}>vs last year</span>
                  </div>
                </div>

                {/* Card 2: Total Faculty */}
                <div className={styles.kpiCard}>
                  <div className={styles.kpiCardAccent} style={{ background: '#3b82f6' }} />
                  <div className={styles.kpiCardIcon} style={{ background: 'rgba(59,130,246,0.12)', color: '#3b82f6' }}>
                    <School size={18} />
                  </div>
                  <div className={styles.kpiCardLabel}>Total Faculty</div>
                  <div className={styles.kpiCardValue}>187</div>
                  <div className={styles.kpiCardDelta}>
                    <TrendingUp size={13} className={styles.deltaIcon} />
                    +2.1%
                    <span className={styles.deltaText}>vs last sem</span>
                  </div>
                </div>

                {/* Card 3: Active Courses */}
                <div className={styles.kpiCard}>
                  <div className={styles.kpiCardAccent} style={{ background: '#8b5cf6' }} />
                  <div className={styles.kpiCardIcon} style={{ background: 'rgba(139,92,246,0.12)', color: '#8b5cf6' }}>
                    <BookOpen size={18} />
                  </div>
                  <div className={styles.kpiCardLabel}>Active Courses</div>
                  <div className={styles.kpiCardValue}>64</div>
                  <div className={styles.kpiCardDelta}>
                    <TrendingUp size={13} className={styles.deltaIcon} />
                    +3
                    <span className={styles.deltaText}>new electives</span>
                  </div>
                </div>

                {/* Card 4: Overall Attendance */}
                <div className={styles.kpiCard}>
                  <div className={styles.kpiCardAccent} style={{ background: '#ef4444' }} />
                  <div className={styles.kpiCardIcon} style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444' }}>
                    <GraduationCap size={18} />
                  </div>
                  <div className={styles.kpiCardLabel}>Overall Attendance</div>
                  <div className={styles.kpiCardValue}>
                    {isLive && livePulse > 0 ? `${(87 + (livePulse % 2) - (livePulse % 3) * 0.1).toFixed(1)}%` : '87%'}
                  </div>
                  <div className={styles.kpiCardDelta}>
                    <TrendingUp size={13} className={styles.deltaIcon} />
                    +1.2%
                    <span className={styles.deltaText}>this month</span>
                  </div>
                </div>
              </div>

              {/* Charts Row */}
              <div className={styles.chartsRow}>
                {/* Attendance Line Chart */}
                <div className={styles.chartCard}>
                  <div className={styles.chartCardHeader}>
                    <div>
                      <div className={styles.chartLabel}>ATTENDANCE</div>
                      <div className={styles.chartTitle}>Monthly Attendance Trend</div>
                    </div>
                    <div className={styles.chartLegend}>
                      <span className={styles.legendItem}>
                        <span className={styles.legendDot} style={{ background: '#f97316' }} />
                        Target (85%)
                      </span>
                      <span className={styles.legendItem}>
                        <span className={styles.legendDot} style={{ background: '#3b82f6' }} />
                        Current Semester
                      </span>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={240}>
                    <LineChart data={ATTENDANCE_TREND}>
                      <CartesianGrid stroke="#f1f5f9" vertical={false} />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#64748b' }} domain={[50, 100]} />
                      <Tooltip />
                      <Line type="monotone" dataKey="attendance" stroke="#3b82f6" strokeWidth={3} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {/* Student Donut Chart */}
                <div className={styles.chartCard}>
                  <div className={styles.chartCardHeader}>
                    <div>
                      <div className={styles.chartLabel}>DISTRIBUTION</div>
                      <div className={styles.chartTitle}>Student Department Breakdown</div>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                    <div style={{ flex: 1, minWidth: '130px' }}>
                      <ResponsiveContainer width="100%" height={160}>
                        <PieChart>
                          <Pie
                            data={DEPT_DISTRIBUTION}
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={70}
                            paddingAngle={3}
                            dataKey="value"
                          >
                            {DEPT_DISTRIBUTION.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className={styles.donutLegend}>
                      {DEPT_DISTRIBUTION.map((item) => (
                        <div key={item.name} className={styles.donutLegendItem}>
                          <div className={styles.donutLegendLeft}>
                            <span className={styles.donutLegendDot} style={{ background: item.color }} />
                            <span className={styles.donutLegendName}>{item.name}</span>
                          </div>
                          <span className={styles.donutLegendValue}>{item.value} students</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Section: Exam Results & Top Faculty Leaderboard */}
              <div className={styles.bottomSectionGrid}>
                {/* Recent Exam Results */}
                <div className={styles.leaderboardCard}>
                  <div className={styles.leaderboardHeader}>
                    <div>
                      <div className={styles.leaderboardLabel}>EXAMINATIONS</div>
                      <div className={styles.leaderboardTitle}>Recent Exam Performance</div>
                    </div>
                    <button className={styles.viewAllBtn} onClick={() => {
                      const base = window.location.pathname.includes('/institution/') ? 'institution' : 'institutions';
                      const code = institutionCode || user?.college?.code || 'C-24018';
                      navigate(`/${base}/${code}/dashboard/examinations`);
                    }}>
                      View schedules <ChevronRight size={14} />
                    </button>
                  </div>

                  <table className={styles.leaderboardTable}>
                    <thead>
                      <tr>
                        <th>Student Name</th>
                        <th>Subject Title</th>
                        <th>Marks</th>
                        <th>Grade</th>
                      </tr>
                    </thead>
                    <tbody>
                      {EXAM_RESULTS.map((row, i) => (
                        <tr key={i}>
                          <td className={styles.collegeNameCell}>{row.name}</td>
                          <td>{row.subject}</td>
                          <td style={{ fontWeight: 700 }}>{row.marks}/100</td>
                          <td>
                            <span className={`${styles.gradeBadge} ${styles[row.grade.replace('+', '_plus').replace('+', '_plus')]}`}>
                              {row.grade}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Top Faculty Leaderboard */}
                <div className={styles.leaderboardCard}>
                  <div className={styles.leaderboardHeader}>
                    <div>
                      <div className={styles.leaderboardLabel}>FACULTY PERFORMANCE</div>
                      <div className={styles.leaderboardTitle}>Top Faculty Leaderboard</div>
                    </div>
                    <button className={styles.viewAllBtn} onClick={() => {
                      const base = window.location.pathname.includes('/institution/') ? 'institution' : 'institutions';
                      const code = institutionCode || user?.college?.code || 'C-24018';
                      navigate(`/${base}/${code}/dashboard/faculty`);
                    }}>
                      All faculty <ChevronRight size={14} />
                    </button>
                  </div>

                  <table className={styles.leaderboardTable}>
                    <thead>
                      <tr>
                        <th style={{ width: '40px' }}>Rank</th>
                        <th>Name</th>
                        <th>Department</th>
                        <th>Quality Index</th>
                      </tr>
                    </thead>
                    <tbody>
                      {FACULTY_DATA.slice(0, 5).map((row, i) => (
                        <tr key={row.id}>
                          <td className={styles.collegeRank}>{i + 1}</td>
                          <td className={styles.collegeNameCell}>{row.name}</td>
                          <td>{row.dept}</td>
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
              </div>
            </>
          )}

          {/* TAB 2: STUDENTS TAB */}
          {activeNav === 'students' && (
            <div className={styles.tabContentCard}>
              <div className={styles.statsOverviewHeader}>
                <h3>Collegiate Student Directory</h3>
                <p>Track student registry information, CGPA metrics, and active statuses across departments.</p>
              </div>

              <div className={styles.tabControls}>
                <div className={styles.tabFilters}>
                  <select className={styles.selectInput} value={selectedDept} onChange={(e) => setSelectedDept(e.target.value)}>
                    <option value="All">All Departments</option>
                    <option value="CSE">CSE</option>
                    <option value="Commerce">Commerce</option>
                    <option value="Arts">Arts</option>
                    <option value="Science">Science</option>
                    <option value="Law">Law</option>
                  </select>
                  <select className={styles.selectInput} value={selectedSem} onChange={(e) => setSelectedSem(e.target.value)}>
                    <option value="All">All Semesters</option>
                    <option value="II">Semester II</option>
                    <option value="IV">Semester IV</option>
                    <option value="VI">Semester VI</option>
                  </select>
                </div>
                <button className={styles.actionBtn} onClick={() => triggerToast("Exporting student directory as CSV...", "success")}>
                  Export List <Download size={14} />
                </button>
              </div>

              <table className={styles.leaderboardTable}>
                <thead>
                  <tr>
                    <th>Roll Number</th>
                    <th>Name</th>
                    <th>Department</th>
                    <th>Semester</th>
                    <th>CGPA</th>
                    <th>Academic Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.length > 0 ? (
                    filteredStudents.map((row) => (
                      <tr key={row.rollNo}>
                        <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{row.rollNo}</td>
                        <td className={styles.collegeNameCell}>{row.name}</td>
                        <td>{row.dept}</td>
                        <td>Sem {row.sem}</td>
                        <td style={{ fontWeight: 700 }}>{row.cgpa}</td>
                        <td>
                          <span className={`${styles.gradeBadge} ${row.status === 'Active' ? styles.A : styles.A_plus_plus}`}>
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: '24px', color: '#94a3b8' }}>
                        No students found matching current filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 3: FACULTY TAB */}
          {activeNav === 'faculty' && (
            <div className={styles.tabContentCard}>
              <div className={styles.statsOverviewHeader}>
                <h3>Institutional Faculty Logs</h3>
                <p>Monitor faculty designations, email contacts, and individual quality index scores.</p>
              </div>

              <div className={styles.tabControls}>
                <div className={styles.tabFilters}>
                  <select className={styles.selectInput} value={selectedDept} onChange={(e) => setSelectedDept(e.target.value)}>
                    <option value="All">All Departments</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Commerce">Commerce</option>
                    <option value="CSE">CSE</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Physics">Physics</option>
                    <option value="Arts">Arts</option>
                    <option value="Mathematics">Mathematics</option>
                  </select>
                </div>
                <button className={styles.actionBtn} onClick={() => triggerToast("Loading faculty audit metrics...", "success")}>
                  Audits Schedule
                </button>
              </div>

              <table className={styles.leaderboardTable}>
                <thead>
                  <tr>
                    <th>Faculty ID</th>
                    <th>Name</th>
                    <th>Department</th>
                    <th>Designation</th>
                    <th>Email Contact</th>
                    <th>Attendance Status</th>
                    <th>Performance score</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFaculty.length > 0 ? (
                    filteredFaculty.map((row) => (
                      <tr key={row.id}>
                        <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{row.id}</td>
                        <td className={styles.collegeNameCell}>{row.name}</td>
                        <td>{row.dept}</td>
                        <td>{row.designation}</td>
                        <td>{row.email}</td>
                        <td>
                          <span className={`${styles.gradeBadge} ${row.status === 'Present' ? styles.A : styles.B_plus_plus}`}>
                            {row.status}
                          </span>
                        </td>
                        <td>
                          <div className={styles.scoreContainer}>
                            <span className={styles.scoreLabel}>{row.score}%</span>
                            <div className={styles.scoreBar} style={{ width: '80px' }}>
                              <div className={styles.scoreBarFill} style={{ width: `${row.score}%` }} />
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '24px', color: '#94a3b8' }}>
                        No faculty profiles found matching search query.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 4: COURSES TAB */}
          {activeNav === 'courses' && (
            <div className={styles.tabContentCard}>
              <div className={styles.statsOverviewHeader}>
                <h3>Approved Syllabus & Course Registry</h3>
                <p>Overview of active college curriculum streams, credits structures, and assigned instructors.</p>
              </div>

              <div className={styles.tabControls}>
                <div className={styles.tabFilters}>
                  <select className={styles.selectInput} value={selectedDept} onChange={(e) => setSelectedDept(e.target.value)}>
                    <option value="All">All Departments</option>
                    <option value="CSE">CSE</option>
                    <option value="Commerce">Commerce</option>
                    <option value="Arts">Arts</option>
                    <option value="Science">Science</option>
                    <option value="Law">Law</option>
                  </select>
                  <select className={styles.selectInput} value={selectedSem} onChange={(e) => setSelectedSem(e.target.value)}>
                    <option value="All">All Semesters</option>
                    <option value="II">Semester II</option>
                    <option value="IV">Semester IV</option>
                    <option value="VI">Semester VI</option>
                  </select>
                </div>
                <button className={styles.actionBtn} onClick={() => triggerToast("Loading curriculum forms...", "success")}>
                  Add Course elective
                </button>
              </div>

              <table className={styles.leaderboardTable}>
                <thead>
                  <tr>
                    <th>Course Code</th>
                    <th>Course Name</th>
                    <th>Department</th>
                    <th>Semester</th>
                    <th>Class Strength</th>
                    <th>Credits Value</th>
                    <th>Assigned Instructor</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCourses.length > 0 ? (
                    filteredCourses.map((row) => (
                      <tr key={row.code}>
                        <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{row.code}</td>
                        <td className={styles.collegeNameCell}>{row.name}</td>
                        <td>{row.dept}</td>
                        <td>Sem {row.sem}</td>
                        <td style={{ fontWeight: 700 }}>{row.strength} Students</td>
                        <td>
                          <span className={styles.gradeBadge} style={{ background: '#e0f2fe', color: '#0369a1' }}>
                            {row.credits} Credits
                          </span>
                        </td>
                        <td>{row.instructor}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '24px', color: '#94a3b8' }}>
                        No courses found matching selected filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 5: ATTENDANCE TAB */}
          {activeNav === 'attendance' && (
            <div className={styles.tabContentCard}>
              <div className={styles.statsOverviewHeader}>
                <h3>Interactive Daily Attendance Tracker</h3>
                <p>DHE Centralized attendance reporting. Ensure attendance remains above Haryana's 75% baseline requirement.</p>
              </div>

              <div className={styles.tabControls}>
                <div className={styles.tabFilters}>
                  <select className={styles.selectInput}>
                    <option>Today: {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</option>
                    <option>Yesterday</option>
                    <option>Weekly overview</option>
                  </select>
                  <select className={styles.selectInput} value={selectedDept} onChange={(e) => setSelectedDept(e.target.value)}>
                    <option value="All">All Streams</option>
                    <option value="CSE">CSE (89%)</option>
                    <option value="Commerce">Commerce (86%)</option>
                    <option value="Arts">Arts (84%)</option>
                    <option value="Science">Science (85%)</option>
                    <option value="Law">Law (92%)</option>
                  </select>
                </div>
                <button className={styles.actionBtn} onClick={() => triggerToast("Dispatched daily attendance report to DHE Haryana.", "success")}>
                  Submit Attendance Logs
                </button>
              </div>

              {/* Monthly stats card */}
              <div className={styles.chartsRow} style={{ marginTop: '20px' }}>
                <div className={styles.chartCard}>
                  <h4 style={{ margin: '0 0 16px 0', fontSize: '15px' }}>Attendance statistics per Stream</h4>
                  <table className={styles.leaderboardTable}>
                    <thead>
                      <tr>
                        <th>Department</th>
                        <th>Baseline Requirement</th>
                        <th>Average Attendance</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className={styles.collegeNameCell}>Computer Science Engineering</td>
                        <td>75%</td>
                        <td style={{ color: '#22c55e', fontWeight: 700 }}>89%</td>
                        <td><span className={styles.gradeBadge} style={{ background: '#dcfce7', color: '#15803d' }}>Compliant</span></td>
                      </tr>
                      <tr>
                        <td className={styles.collegeNameCell}>Commerce & Management</td>
                        <td>75%</td>
                        <td style={{ color: '#22c55e', fontWeight: 700 }}>86%</td>
                        <td><span className={styles.gradeBadge} style={{ background: '#dcfce7', color: '#15803d' }}>Compliant</span></td>
                      </tr>
                      <tr>
                        <td className={styles.collegeNameCell}>Arts & Humanities</td>
                        <td>75%</td>
                        <td style={{ color: '#22c55e', fontWeight: 700 }}>84%</td>
                        <td><span className={styles.gradeBadge} style={{ background: '#dcfce7', color: '#15803d' }}>Compliant</span></td>
                      </tr>
                      <tr>
                        <td className={styles.collegeNameCell}>Physical Sciences</td>
                        <td>75%</td>
                        <td style={{ color: '#22c55e', fontWeight: 700 }}>85%</td>
                        <td><span className={styles.gradeBadge} style={{ background: '#dcfce7', color: '#15803d' }}>Compliant</span></td>
                      </tr>
                      <tr>
                        <td className={styles.collegeNameCell}>Legal Studies</td>
                        <td>75%</td>
                        <td style={{ color: '#22c55e', fontWeight: 700 }}>92%</td>
                        <td><span className={styles.gradeBadge} style={{ background: '#dcfce7', color: '#15803d' }}>Compliant</span></td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className={styles.chartCard} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', background: 'linear-gradient(135deg, #0f172a, #1e293b)', color: 'white' }}>
                  <Calendar size={48} style={{ color: '#f97316', marginBottom: '16px' }} />
                  <h3 style={{ margin: '0 0 8px 0', fontSize: '20px', fontWeight: 700 }}>87.0% Overall Average</h3>
                  <p style={{ margin: '0', fontSize: '13px', color: '#94a3b8', textAlign: 'center', padding: '0 20px' }}>
                    Congratulations! GC Gurugram is in the top 5% of Haryana government colleges for student engagement.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: EXAMINATIONS TAB */}
          {activeNav === 'examinations' && (
            <div className={styles.tabContentCard}>
              <div className={styles.statsOverviewHeader}>
                <h3>Examinations Scheduling & Records</h3>
                <p>View upcoming examinations, verify grade thresholds, and submit internal assessment scores.</p>
              </div>

              <div className={styles.tabControls}>
                <div className={styles.tabFilters}>
                  <select className={styles.selectInput}>
                    <option>End-Semester Exams (May 2026)</option>
                    <option>Mid-Semester Internals</option>
                    <option>Practical Viva Schedules</option>
                  </select>
                </div>
                <button className={styles.actionBtn} onClick={() => triggerToast("Opening new assessment score sheet...", "success")}>
                  Upload Internal marks
                </button>
              </div>

              <table className={styles.leaderboardTable}>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Course Code</th>
                    <th>Subject</th>
                    <th>Session</th>
                    <th>Enrolled Count</th>
                    <th>Chief Superintendent</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ fontWeight: 600 }}>25 May 2026</td>
                    <td style={{ fontFamily: 'monospace' }}>CSE-301</td>
                    <td className={styles.collegeNameCell}>Advanced Java Programming</td>
                    <td>Morning (09:30 AM)</td>
                    <td>65</td>
                    <td>Prof. Anshu Malhotra</td>
                    <td><span className={styles.gradeBadge} style={{ background: '#fef3c7', color: '#d97706' }}>Assigned</span></td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600 }}>27 May 2026</td>
                    <td style={{ fontFamily: 'monospace' }}>COM-202</td>
                    <td className={styles.collegeNameCell}>Corporate Accounting</td>
                    <td>Afternoon (02:00 PM)</td>
                    <td>82</td>
                    <td>Dr. R. K. Sharma</td>
                    <td><span className={styles.gradeBadge} style={{ background: '#fef3c7', color: '#d97706' }}>Assigned</span></td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600 }}>29 May 2026</td>
                    <td style={{ fontFamily: 'monospace' }}>SCI-304</td>
                    <td className={styles.collegeNameCell}>Organic Chemistry II</td>
                    <td>Morning (09:30 AM)</td>
                    <td>52</td>
                    <td>Dr. Meena Malik</td>
                    <td><span className={styles.gradeBadge} style={{ background: '#e0f2fe', color: '#0284c7' }}>Verified</span></td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600 }}>01 Jun 2026</td>
                    <td style={{ fontFamily: 'monospace' }}>LAW-312</td>
                    <td className={styles.collegeNameCell}>Constitutional Law of India</td>
                    <td>Afternoon (02:00 PM)</td>
                    <td>45</td>
                    <td>Adv. Harish Hooda</td>
                    <td><span className={styles.gradeBadge} style={{ background: '#dcfce7', color: '#16a34a' }}>Approved</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 7: RESEARCH TAB */}
          {activeNav === 'research' && (
            <div className={styles.tabContentCard}>
              <div className={styles.statsOverviewHeader}>
                <h3>Research Projects & Innovation Disclosures</h3>
                <p>Centralized tracking of DST/HEC research grants, lead investigators, and patent filings.</p>
              </div>

              <div className={styles.splitGrid} style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px', marginTop: '20px' }}>
                {/* Active Grants List */}
                <div className={styles.chartCard}>
                  <h4 style={{ margin: '0 0 16px 0', fontSize: '15px', color: '#1e293b', fontWeight: 700 }}>Government Funded Projects</h4>
                  <table className={styles.leaderboardTable}>
                    <thead>
                      <tr>
                        <th>Proposal Title</th>
                        <th>Lead Researcher</th>
                        <th>Fundings</th>
                        <th>Grants status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {RESEARCH_PROJECTS.map((rg, i) => (
                        <tr key={i}>
                          <td style={{ fontWeight: 600, fontSize: '13px' }}>{rg.title}</td>
                          <td>{rg.pi}</td>
                          <td><strong>{rg.funding}</strong></td>
                          <td>
                            <span className={`${styles.gradeBadge} ${rg.status === 'Active' ? styles.A : styles.B_plus_plus}`}>
                              {rg.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Patent Registry */}
                <div className={styles.chartCard}>
                  <h4 style={{ margin: '0 0 16px 0', fontSize: '15px', color: '#1e293b', fontWeight: 700 }}>Patent registries & Filings</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {PATENTS_DATA.map(pat => (
                      <div key={pat.id} style={{ display: 'flex', gap: '12px', padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
                        <FlaskConical size={20} style={{ color: '#f97316', flexShrink: 0, marginTop: '2px' }} />
                        <div style={{ flex: 1 }}>
                          <h5 style={{ margin: '0 0 4px 0', fontSize: '13px', color: '#1e293b', fontWeight: 600 }}>{pat.title}</h5>
                          <p style={{ margin: '0', fontSize: '11px', color: '#64748b' }}>
                            ID: {pat.id} · Lead: {pat.pi}
                          </p>
                        </div>
                        <div style={{ fontSize: '11px', fontWeight: 700, color: '#f97316', textTransform: 'uppercase' }}>
                          {pat.status}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: FORMS TAB */}
          {activeNav === 'forms' && (
            formNameSlug ? (
              <CollegeFormViewer
                formNameSlug={formNameSlug}
                formId={formId}
                collegeCode={aisheCode}
                navigate={navigate}
                triggerToast={triggerToast}
                backendData={backendData}
              />
            ) : (
              <CollegeFormsTab 
                backendData={backendData}
                collegeCode={aisheCode}
                navigate={navigate}
                triggerToast={triggerToast}
              />
            )
          )}

          {/* TAB 9: SETTINGS TAB */}
          {activeNav === 'settings' && (
            <div className={styles.tabContentCard}>
              <div className={styles.statsOverviewHeader}>
                <h3>College Profile & Portal Settings</h3>
                <p>Configure institution parameters, update email addresses, select active academic cycles, and adjust security preferences.</p>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); triggerToast("College settings updated successfully!", "success"); }} style={{ marginTop: '20px' }}>
                <div className={styles.settingsFormGrid}>
                  <div className={styles.settingsGroup}>
                    <label>College Name</label>
                    <input className={styles.settingsInput} type="text" value={collegeName} disabled />
                  </div>
                  <div className={styles.settingsGroup}>
                    <label>AISHE Code</label>
                    <input className={styles.settingsInput} type="text" value={aisheCode} disabled />
                  </div>
                  <div className={styles.settingsGroup}>
                    <label>Principal Name</label>
                    <input className={styles.settingsInput} type="text" value={principalName} disabled />
                  </div>
                  <div className={styles.settingsGroup}>
                    <label>Active Academic Year</label>
                    <select className={styles.settingsInput} value={activeAY} onChange={(e) => setActiveAY(e.target.value)}>
                      <option value="AY 2025–26">AY 2025–26</option>
                      <option value="AY 2026–27">AY 2026–27</option>
                      <option value="AY 2024–25">AY 2024–25</option>
                    </select>
                  </div>
                  <div className={styles.settingsGroup}>
                    <label>Institutional Email</label>
                    <input className={styles.settingsInput} type="email" value={collegeEmail} onChange={(e) => setCollegeEmail(e.target.value)} required />
                  </div>
                  <div className={styles.settingsGroup}>
                    <label>Institutional Contact Number</label>
                    <input className={styles.settingsInput} type="text" value={collegeContact} onChange={(e) => setCollegeContact(e.target.value)} required />
                  </div>
                  <div className={styles.settingsGroup} style={{ gridColumn: 'span 2' }}>
                    <label>College Campus Address</label>
                    <input className={styles.settingsInput} type="text" value={collegeAddress} onChange={(e) => setCollegeAddress(e.target.value)} required />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid #f1f5f9', paddingTop: '20px' }}>
                  <button type="button" className={styles.actionBtnSecondary} onClick={() => {
                    setCollegeEmail("principal.gcg@gmail.com");
                    setCollegeContact("0124-2322418");
                    setCollegeAddress("Railway Rd, Gurugram, Haryana 122001");
                    triggerToast("Form values reset.", "info");
                  }}>
                    Reset Changes
                  </button>
                  <button type="submit" className={styles.actionBtn}>
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>
      </div>

    </div>
  );
};

export default CollegeDashboard;
