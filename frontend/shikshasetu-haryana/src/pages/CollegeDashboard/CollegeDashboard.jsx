import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  LayoutDashboard,
  Award,
  Settings,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  TrendingUp,
  Menu,
  X,
  CheckCircle2,
  AlertCircle,
  FileText,
  Calendar,
  ShieldAlert,
  LogOut,
  FileSpreadsheet,
  Building2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ComplianceProjectionChart from "./components/ComplianceProjectionChart";
import BenchmarkBreakdownChart from "./components/BenchmarkBreakdownChart";
import CriticalGapAnalysis from "./components/CriticalGapAnalysis";
import RoadmapMilestones from "./components/RoadmapMilestones";
import StudentProgressionFunnelChart from "./components/StudentProgressionFunnelChart";
import GapToBenchmarkChart from "./components/GapToBenchmarkChart";
import { useAuth } from "../../context/AuthContext";
import {
  fetchCollegeDashboard,
  updateInstitutionSettings,
} from "../../services/api";
import CollegeFormsTab from "./CollegeFormsTab";
import CollegeFormViewer from "./CollegeFormViewer";
import MySubmissionsTab from "./components/MySubmissionsTab";
import InstitutionFooter from "./components/InstitutionFooter";
import Institutions from "./components/Institutions";
import styles from "./CollegeDashboard.module.css";

/* ── Static Mock Data Scoped to a Single College (GC Gurugram) ── */

/* ── Framer Motion Animation Variants for Premiumness ── */
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 15 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 80,
      damping: 14,
    },
  },
};

/* ── Main Component ── */
const CollegeDashboard = () => {
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();

  const { institutionCode, tab, formNameSlug, formId } = useParams();
  const activeNav =
    formNameSlug || tab === "forms" ? "forms" : tab || "dashboard";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState("success");
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isLive, setIsLive] = useState(true);
  const [livePulse, setLivePulse] = useState(0);

  /* ── Backend data states ── */
  const [backendData, setBackendData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  /* ── Form States for Settings tab ── */
  const [instName, setInstName] = useState("");
  const [aishe, setAishe] = useState("");
  const [prName, setPrName] = useState("");
  const [instEmail, setInstEmail] = useState("");
  const [instAddress, setInstAddress] = useState("");
  const [campusAddress, setCampusAddress] = useState("");
  const [instType, setInstType] = useState("");
  const [associatedUniversity, setAssociatedUniversity] = useState("");
  const [academicYear, setAcademicYear] = useState("");

  /* ── Load real data from recently updated production API ── */
  const loadBackendData = useCallback(async () => {
    try {
      const result = await fetchCollegeDashboard();
      setBackendData(result);
      setApiError(null);
    } catch (err) {
      console.warn(
        "Failed fetching backend dashboard, utilizing session fallbacks",
        err,
      );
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

  useEffect(() => {
    if (backendData) {
      setInstName(backendData.institution_name || "");
      setAishe(backendData.aishe_code || "");
      setPrName(backendData.principal_name || "");
      setInstEmail(backendData.institutional_email || "");
      setInstAddress(backendData.institutional_address || "");
      setCampusAddress(backendData.campus_address || "");
      setInstType(backendData.institution_type || "");
      setAssociatedUniversity(backendData.associated_university || "");
      setAcademicYear(backendData.academic_year || "");
    }
  }, [backendData]);

  const handleResetSettings = () => {
    if (backendData) {
      setInstName(backendData.institution_name || "");
      setAishe(backendData.aishe_code || "");
      setPrName(backendData.principal_name || "");
      setInstEmail(backendData.institutional_email || "");
      setInstAddress(backendData.institutional_address || "");
      setCampusAddress(backendData.campus_address || "");
      setInstType(backendData.institution_type || "");
      setAssociatedUniversity(backendData.associated_university || "");
      setAcademicYear(backendData.academic_year || "");
      triggerToast("Form values reset.", "info");
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        institution_name: instName,
        aishe_code: aishe,
        principal_name: prName,
        institutional_email: instEmail,
        institutional_address: instAddress,
        campus_address: campusAddress,
        institution_type: instType,
        associated_university: associatedUniversity,
      };
      const result = await updateInstitutionSettings(payload);

      setBackendData((prev) =>
        prev
          ? {
              ...prev,
              institution_name: result.institution_name,
              aishe_code: result.aishe_code,
              principal_name: result.principal_name,
              institutional_email: result.institutional_email,
              institutional_address: result.institutional_address,
              campus_address: result.campus_address,
              institution_type: result.institution_type,
              associated_university: result.associated_university,
              academic_year: result.academic_year,
              college_name: result.institution_name,
              aishe_code: result.aishe_code,
            }
          : prev,
      );

      await updateProfile();
      triggerToast("Institution settings updated successfully!", "success");

      const currentBase = window.location.pathname.includes("/institution/")
        ? "institution"
        : "institutions";
      if (aishe !== institutionCode) {
        navigate(`/${currentBase}/${aishe}/dashboard/settings`);
      }
    } catch (err) {
      triggerToast(
        err.message || "Failed to update institution settings.",
        "error",
      );
    }
  };

  /* ── Live Sync Simulator ── */
  useEffect(() => {
    if (!isLive) return;
    const interval = setInterval(() => {
      setLivePulse((p) => p + 1);
    }, 8000);
    return () => clearInterval(interval);
  }, [isLive]);

  /* ── Toast Helper ── */
  const triggerToast = (msg, type = "success") => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => {
      setToastMessage("");
    }, 4000);
  };

  /* ── Format ISO Date to "May 21, 2026 at 11:36 AM" ── */
  const formatLastSavedDate = (isoStr) => {
    if (!isoStr) return "Not saved yet";
    try {
      const date = new Date(isoStr);
      if (isNaN(date.getTime())) return "Not saved yet";
      const optionsDate = { month: "short", day: "numeric", year: "numeric" };
      const optionsTime = { hour: "numeric", minute: "2-digit", hour12: true };
      const datePart = date.toLocaleDateString("en-US", optionsDate);
      const timePart = date.toLocaleTimeString("en-US", optionsTime);
      return `Saved: ${datePart} at ${timePart}`;
    } catch (e) {
      return "Not saved yet";
    }
  };

  const complianceProjectionData = useMemo(() => {
    return backendData?.action_plan_compliance_projection || [];
  }, [backendData]);

  const benchmarkBreakdownData = useMemo(() => {
    if (!backendData) return [];
    return [
      {
        name: "On Track",
        value: backendData.action_plan_on_track_count ?? 0,
        color: "#10b981",
      },
      {
        name: "Below Benchmark",
        value: backendData.action_plan_below_benchmark_count ?? 0,
        color: "#ef4444",
      },
      {
        name: "Not Filled",
        value: backendData.action_plan_unfilled_count ?? 26,
        color: "#cbd5e1",
      },
    ];
  }, [backendData]);

  const studentProgressionFunnelData = useMemo(() => {
    return backendData?.student_progression_funnel || null;
  }, [backendData]);

  /* ── Profile Fallbacks based on user and database details ── */
  const collegeName = user?.college?.name || backendData?.college_name || "";
  const principalName =
    user?.first_name || user?.last_name
      ? `${user.first_name || ""} ${user.last_name || ""}`.trim()
      : backendData?.principal_name || user?.email || "";
  const aisheCode = user?.college?.code || backendData?.aishe_code || "";
  const institutionBadgeLabel = collegeName
    ? aisheCode
      ? `${collegeName} · ${aisheCode}`
      : collegeName
    : aisheCode;
  const userInitials =
    principalName
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .substring(0, 2)
      .toUpperCase() || "U";
  const activeAY = academicYear || backendData?.academic_year || "AY 2026–27";

  /* ── Scoped Sidebar Items ── */
  const NAV_ITEMS = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "forms", label: "Forms", icon: FileSpreadsheet },
    { id: "submissions", label: "My Submissions", icon: FileText },
    { id: "institutions", label: "Institutions", icon: Building2 },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const statusLabel = useMemo(() => {
    const statusMap = {
      draft: "Draft",
      submitted: "Submitted",
      not_started: "Not Started",
    };
    return statusMap[backendData?.action_plan_form_status] || "Not Started";
  }, [backendData?.action_plan_form_status]);

  const statusColor = useMemo(() => {
    const status = backendData?.action_plan_form_status;
    if (status === "submitted") return "#22c55e";
    if (status === "draft") return "#f97316";
    return "#94a3b8";
  }, [backendData?.action_plan_form_status]);

  const statusBg = useMemo(() => {
    const status = backendData?.action_plan_form_status;
    if (status === "submitted") return "rgba(34,197,94,0.12)";
    if (status === "draft") return "rgba(249,115,22,0.12)";
    return "rgba(148,163,184,0.12)";
  }, [backendData?.action_plan_form_status]);

  return (
    <div className={styles.dashboardRoot}>
      {/* ── TOAST NOTIFICATION ── */}
      {toastMessage && (
        <div className={`${styles.toastPopup} ${styles[toastType]}`}>
          {toastType === "success" ? (
            <CheckCircle2 size={18} />
          ) : (
            <ShieldAlert size={18} />
          )}
          <span>{toastMessage}</span>
          <button
            className={styles.toastClose}
            onClick={() => setToastMessage("")}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* ── SIDEBAR (Dark Navy & Orange Accent) ── */}
      <aside
        className={`${styles.sidebar} ${mobileMenuOpen ? styles.sidebarOpen : ""} ${isCollapsed ? styles.sidebarCollapsed : ""}`}
      >
        <div className={styles.sidebarHeader}>
          <div className={styles.brandIcon}>
            <img
              src="/hshec_logo.png"
              alt="HSHEC Logo"
              className={styles.brandLogoImg}
            />
          </div>
          {!isCollapsed && (
            <div className={styles.brandText}>
              <span className={styles.brandName}>MSCMEP</span>
              <span className={styles.brandSub}>HSHEC</span>
            </div>
          )}
          <button
            type="button"
            className={styles.collapseToggleInline}
            onClick={() => setIsCollapsed(!isCollapsed)}
            aria-label="Toggle sidebar collapse"
          >
            {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>

        <nav className={styles.sidebarNav}>
          <div className={styles.navGroup}>
            <div className={styles.navGroupLabel}>Institution Portal</div>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <motion.button
                  key={item.id}
                  className={`${styles.navItem} ${isActive ? styles.navItemActive : ""}`}
                  whileHover={{ x: 4, backgroundColor: isActive ? "#fff7ed" : "#f1f5f9" }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    const base = window.location.pathname.includes(
                      "/institution/",
                    )
                      ? "institution"
                      : "institutions";
                    const code =
                      institutionCode || user?.college?.code || "C-24018";
                    if (item.id === "dashboard") {
                      navigate(`/${base}/${code}/dashboard`);
                    } else {
                      navigate(`/${base}/${code}/dashboard/${item.id}`);
                    }
                    setMobileMenuOpen(false);
                    setShowProfileDropdown(false);
                  }}
                >
                  <span className={styles.navItemIcon}>
                    <Icon size={18} />
                  </span>
                  <span className={styles.navItemLabel}>{item.label}</span>
                  {isActive && <span className={styles.activeDot} />}
                </motion.button>
              );
            })}
          </div>
        </nav>

        {/* Sidebar Profile Footer */}
        <div
          className={styles.sidebarFooter}
          onClick={() => {
            setShowProfileDropdown(!showProfileDropdown);
          }}
        >
          <div className={styles.footerAvatar}>{userInitials}</div>
          <div className={styles.footerInfo}>
            <div className={styles.footerName}>{principalName}</div>
            <div className={styles.footerRole}>Institution Principal</div>
          </div>
          <ChevronDown size={14} className={styles.footerChevron} />

          <AnimatePresence>
            {showProfileDropdown && (
              <motion.div
                className={styles.profileDropdown}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                <div className={styles.dropdownHeader}>
                  <strong>{principalName}</strong>
                  <span>AISHE Code: {aisheCode}</span>
                </div>
                <div className={styles.dropdownDivider} />
                <div
                  className={styles.dropdownItem}
                  onClick={() => {
                    const base = window.location.pathname.includes(
                      "/institution/",
                    )
                      ? "institution"
                      : "institutions";
                    const code =
                      institutionCode || user?.college?.code || "C-24018";
                    navigate(`/${base}/${code}/dashboard/settings`);
                    setShowProfileDropdown(false);
                  }}
                >
                  <Settings size={14} /> Institution Settings
                </div>
                <div
                  className={styles.dropdownItem}
                  onClick={() =>
                    triggerToast("Viewing credentials details", "success")
                  }
                >
                  <Award size={14} /> Accreditation details
                </div>
                <div className={styles.dropdownDivider} />
                <div
                  className={`${styles.dropdownItem} ${styles.logout}`}
                  onClick={async () => {
                    try {
                      await logout();
                      triggerToast("Exit session completed", "success");
                    } catch {
                      triggerToast("Session closed", "success");
                    }
                  }}
                >
                  <LogOut size={14} /> Exit Session
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </aside>

      {mobileMenuOpen && (
        <div
          className={styles.mobileOverlay}
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* ── MAIN CONTENT AREA ── */}
      <div className={`${styles.mainPanel} ${isCollapsed ? styles.mainPanelCollapsed : ""}`}>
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
              {activeNav === "dashboard"
                ? "Institution Dashboard"
                : NAV_ITEMS.find((item) => item.id === activeNav)?.label ||
                  "Dashboard"}
            </h1>
          </div>

          <div className={styles.topbarRight}>
            <span className={styles.ayBadge}>{institutionBadgeLabel}</span>

            <div
              className={styles.topbarAvatar}
              onClick={() => {
                const base = window.location.pathname.includes("/institution/")
                  ? "institution"
                  : "institutions";
                const code =
                  institutionCode || user?.college?.code || "C-24018";
                navigate(`/${base}/${code}/dashboard/settings`);
              }}
            >
              {userInitials}
            </div>
          </div>
        </header>

        {/* Sub-view Content render */}
        <div className={styles.contentArea}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeNav + (formNameSlug || "")}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* TAB 1: OVERVIEW DASHBOARD */}
              {activeNav === "dashboard" && (
                <>
                  {/* Welcome Section */}
                  <section className={styles.greetingSection}>
                    <div>
                      <div className={styles.greetingKicker}>
                        Institutional Overview · {activeAY}
                      </div>
                      <h2 className={styles.greetingTitle}>
                        Welcome Back, {principalName} 👋
                      </h2>
                      <p className={styles.greetingSub}>
                        Overall attendance and academic results are currently pacing
                        3.4% higher than last semester.
                      </p>
                    </div>
                  </section>

              {/* KPI Cards Row (Row of 4) */}
              <motion.div
                className={styles.kpiRow}
                variants={containerVariants}
                initial="hidden"
                animate="show"
              >
                {/* Card 1: Overall Health Score */}
                <motion.div
                  className={styles.kpiCard}
                  variants={cardVariants}
                  whileHover={{ y: -5, boxShadow: "0 12px 24px rgba(0,0,0,0.08)" }}
                >
                  <div
                    className={styles.kpiCardAccent}
                    style={{ background: "#22c55e" }}
                  />
                  <div
                    className={styles.kpiCardIcon}
                    style={{
                      background: "rgba(34,197,94,0.12)",
                      color: "#22c55e",
                    }}
                  >
                    <CheckCircle2 size={18} />
                  </div>
                  <div className={styles.kpiCardLabel}>
                    Overall Health Score
                  </div>
                  <div className={styles.kpiCardValue}>
                    {backendData?.action_plan_health_score ?? 0}%
                  </div>
                  <div className={styles.kpiCardDelta}>
                    <CheckCircle2 size={13} className={styles.deltaIcon} />
                    <span>
                      {backendData?.action_plan_on_track_count ?? 0}/26 On Track
                    </span>
                  </div>
                </motion.div>

                {/* Card 2: Action Plan Status */}
                <motion.div
                  className={styles.kpiCard}
                  variants={cardVariants}
                  whileHover={{ y: -5, boxShadow: "0 12px 24px rgba(0,0,0,0.08)" }}
                >
                  <div
                    className={styles.kpiCardAccent}
                    style={{ background: statusColor }}
                  />
                  <div
                    className={styles.kpiCardIcon}
                    style={{ background: statusBg, color: statusColor }}
                  >
                    <FileSpreadsheet size={18} />
                  </div>
                  <div className={styles.kpiCardLabel}>Action Plan Status</div>
                  <div className={styles.kpiCardValue}>{statusLabel}</div>
                  <div
                    className={styles.kpiCardDelta}
                    style={{ color: "#64748b" }}
                  >
                    <Calendar size={13} className={styles.deltaIcon} />
                    <span
                      className={styles.deltaText}
                      style={{ marginLeft: 0 }}
                    >
                      {formatLastSavedDate(backendData?.action_plan_last_saved)}
                    </span>
                  </div>
                </motion.div>

                {/* Card 3: Below Benchmark */}
                <motion.div
                  className={styles.kpiCard}
                  variants={cardVariants}
                  whileHover={{ y: -5, boxShadow: "0 12px 24px rgba(0,0,0,0.08)" }}
                >
                  <div
                    className={styles.kpiCardAccent}
                    style={{ background: "#ef4444" }}
                  />
                  <div
                    className={styles.kpiCardIcon}
                    style={{
                      background: "rgba(239,68,68,0.12)",
                      color: "#ef4444",
                    }}
                  >
                    <AlertCircle size={18} />
                  </div>
                  <div className={styles.kpiCardLabel}>Below Benchmark</div>
                  <div className={styles.kpiCardValue}>
                    {backendData?.action_plan_below_benchmark_count ?? 0}
                  </div>
                  <div
                    className={styles.kpiCardDelta}
                    style={{ color: "#ef4444" }}
                  >
                    <AlertCircle size={13} className={styles.deltaIcon} />
                    <span>Requires attention</span>
                  </div>
                </motion.div>

                {/* Card 4: Action Plan Progress */}
                <motion.div
                  className={styles.kpiCard}
                  variants={cardVariants}
                  whileHover={{ y: -5, boxShadow: "0 12px 24px rgba(0,0,0,0.08)" }}
                >
                  <div
                    className={styles.kpiCardAccent}
                    style={{ background: "#8b5cf6" }}
                  />
                  <div
                    className={styles.kpiCardIcon}
                    style={{
                      background: "rgba(139,92,246,0.12)",
                      color: "#8b5cf6",
                    }}
                  >
                    <TrendingUp size={18} />
                  </div>
                  <div className={styles.kpiCardLabel}>
                    Action Plan Progress
                  </div>
                  <div className={styles.kpiCardValue}>
                    {backendData?.action_plan_completion ?? 0}%
                  </div>
                  <div
                    className={styles.kpiCardDelta}
                    style={{ color: "#8b5cf6" }}
                  >
                    <FileText size={13} className={styles.deltaIcon} />
                    <span>
                      {backendData?.action_plan_filled_count ?? 0}/26 Criteria
                      Filled
                    </span>
                  </div>
                </motion.div>
              </motion.div>

              {/* Charts Row */}
              <motion.div
                className={styles.chartsRow}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15, duration: 0.45 }}
              >
                <ComplianceProjectionChart data={complianceProjectionData} />
                <BenchmarkBreakdownChart data={benchmarkBreakdownData} />
              </motion.div>

              {/* Student Progression & Success Funnel Row */}
              <motion.div
                className={styles.chartsRow}
                style={{ marginTop: '8px' }}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.45 }}
              >
                <StudentProgressionFunnelChart data={studentProgressionFunnelData} />
                <GapToBenchmarkChart roadmapList={backendData?.roadmap_list || []} />
              </motion.div>

              {/* Bottom Section: Gap Analysis & Target Roadmap */}
              <motion.div
                className={styles.bottomSectionGrid}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.45 }}
              >
                <CriticalGapAnalysis
                  data={backendData?.below_benchmark_list || []}
                />
                <RoadmapMilestones data={backendData?.roadmap_list || []} />
              </motion.div>
            </>
          )}

          {/* TAB 8: FORMS TAB */}
          {activeNav === "forms" &&
            (formNameSlug ? (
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
            ))}

          {/* TAB 10: MY SUBMISSIONS TAB */}
          {activeNav === "submissions" && (
            <MySubmissionsTab
              backendData={backendData}
              triggerToast={triggerToast}
            />
          )}

          {/* TAB: INSTITUTIONS MATRIX TAB */}
          {activeNav === "institutions" && (
            <Institutions />
          )}

          {/* TAB 9: SETTINGS TAB */}
          {activeNav === "settings" && (
            <div className={styles.tabContentCard}>
              <div className={styles.statsOverviewHeader}>
                <h3>Institution Settings</h3>
                <p>
                  Configure institution parameters, update email addresses,
                  specify campus locations, and view active academic cycles.
                </p>
              </div>

              <form onSubmit={handleSaveSettings} style={{ marginTop: "20px" }}>
                <div className={styles.settingsFormGrid}>
                  <div className={styles.settingsGroup}>
                    <label>Institution Name</label>
                    <input
                      className={styles.settingsInput}
                      type="text"
                      value={instName}
                      onChange={(e) => setInstName(e.target.value)}
                      required
                    />
                  </div>
                  <div className={styles.settingsGroup}>
                    <label>AISHE Code</label>
                    <input
                      className={styles.settingsInput}
                      type="text"
                      value={aishe}
                      onChange={(e) => setAishe(e.target.value)}
                      required
                    />
                  </div>
                  <div className={styles.settingsGroup}>
                    <label>Principal Name</label>
                    <input
                      className={styles.settingsInput}
                      type="text"
                      value={prName}
                      onChange={(e) => setPrName(e.target.value)}
                      required
                    />
                  </div>
                  <div className={styles.settingsGroup}>
                    <label>Active Academic Year</label>
                    <input
                      className={styles.settingsInput}
                      type="text"
                      value={academicYear}
                      disabled
                    />
                  </div>
                  <div className={styles.settingsGroup}>
                    <label>Institutional Email</label>
                    <input
                      className={styles.settingsInput}
                      type="email"
                      value={instEmail}
                      onChange={(e) => setInstEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className={styles.settingsGroup}>
                    <label>Institution Type</label>
                    <select
                      className={styles.settingsInput}
                      value={instType}
                      onChange={(e) => setInstType(e.target.value)}
                      required
                    >
                      <option value="">Select Type</option>
                      <option value="government">Government</option>
                      <option value="private">Private</option>
                      <option value="aided">Government-Aided</option>
                      <option value="autonomous">Autonomous</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div
                    className={styles.settingsGroup}
                    style={{ gridColumn: "span 2" }}
                  >
                    <label>Associated / Affiliated University</label>
                    <input
                      className={styles.settingsInput}
                      type="text"
                      value={associatedUniversity}
                      onChange={(e) => setAssociatedUniversity(e.target.value)}
                      required
                    />
                  </div>
                  <div
                    className={styles.settingsGroup}
                    style={{ gridColumn: "span 2" }}
                  >
                    <label>Institutional Address</label>
                    <textarea
                      className={styles.settingsInput}
                      value={instAddress}
                      onChange={(e) => setInstAddress(e.target.value)}
                      rows={2}
                      required
                    />
                  </div>
                  <div
                    className={styles.settingsGroup}
                    style={{ gridColumn: "span 2" }}
                  >
                    <label>Campus Address</label>
                    <textarea
                      className={styles.settingsInput}
                      value={campusAddress}
                      onChange={(e) => setCampusAddress(e.target.value)}
                      rows={2}
                      required
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: "12px",
                    justifyContent: "flex-end",
                    borderTop: "1px solid #f1f5f9",
                    paddingTop: "20px",
                  }}
                >
                  <button
                    type="button"
                    className={styles.actionBtnSecondary}
                    onClick={handleResetSettings}
                  >
                    Reset Changes
                  </button>
                  <button type="submit" className={styles.actionBtn}>
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          )}
            </motion.div>
          </AnimatePresence>
        </div>

        <InstitutionFooter
          institutionName={collegeName}
          aisheCode={aisheCode}
          academicYear={activeAY}
          principalName={principalName}
        />
      </div>
    </div>
  );
};

export default CollegeDashboard;
