import React, { useState, useEffect } from "react";
import { 
  Menu, ChevronDown, UserCircle, Search, LayoutDashboard,
  FolderOpen, FileText, CheckCircle2, ShieldAlert, X
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import styles from "./MentorDashboard.module.css";
import hshecLogo from '../../assets/hshec_logo.png';
import { useAuth } from '../../context/AuthContext';
import { fetchMentorDashboard } from '../../services/api';
import MentorDashboardTab from "./components/MentorDashboardTab";
import MentorCollegesTab from "./components/MentorCollegesTab";
import MentorReviewedTab from "./components/MentorReviewedTab";
import MentorProfileTab from "./components/MentorProfileTab";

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

const MentorDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  
  // Shell State
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [activeNav, setActiveNav] = useState('dashboard');
  const [activeAY, setActiveAY] = useState('AY 2025–26');

  useEffect(() => {
    const loadAY = async () => {
      try {
        const result = await fetchMentorDashboard();
        if (result?.academic_year) {
          setActiveAY(result.academic_year);
        }
      } catch (err) {
        console.warn("Failed to load academic year:", err);
      }
    };
    loadAY();
  }, []);

  const userFullName = user?.email || "mentor@haryana.gov.in";
  const userInitials = (user?.first_name?.[0] || "M").toUpperCase();
  const userRole = "Mentor";

  const triggerToast = (msg, type = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => {
      setToastMessage('');
    }, 4000);
  };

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
                      setActiveNav(item.id);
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
            <span className={styles.ayBadge}>{activeAY}</span>
            <div className={styles.topbarAvatar} onClick={() => setShowProfileDropdown(true)}>{userInitials}</div>
          </div>
        </header>

        <div className={styles.contentArea}>
          {activeNav === 'dashboard' && (
            <MentorDashboardTab setActiveNav={setActiveNav} />
          )}

          {activeNav === 'assigned' && (
            <MentorCollegesTab triggerToast={triggerToast} />
          )}

          {activeNav === 'reviewed' && (
            <MentorReviewedTab />
          )}

          {activeNav === 'myprofile' && (
            <MentorProfileTab />
          )}
        </div>
      </div>
    </div>
  );
};

export default MentorDashboard;
