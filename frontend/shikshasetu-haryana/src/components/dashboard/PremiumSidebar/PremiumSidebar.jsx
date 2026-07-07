import React, { useState, useEffect } from "react";
import {
  BarChart3,
  Building2,
  FileText,
  FlaskConical,
  FolderOpen,
  LayoutDashboard,
  SlidersHorizontal,
  Upload,
  UserCircle,
  X,
  FileUp,
  FileSpreadsheet,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Settings,
} from "lucide-react";
import styles from "./PremiumSidebar.module.css";
import haryanaLogo from "../../../assets/haryana-logo.png";

const iconMap = {
  LayoutDashboard,
  Upload,
  FlaskConical,
  FolderOpen,
  UserCircle,
  Building2,
  BarChart3,
  FileText,
  SlidersHorizontal,
  FileUp,
  FileSpreadsheet,
  Settings,
};

const PremiumSidebar = ({
  title,
  items,
  activeItem,
  onNavigate,
  isOpen,
  onClose,
  onLogout,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Handle window resize for mobile detection
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 1024) {
        setIsMobile(true);
        setIsCollapsed(false); // Mobile drawer is never "collapsed" in the desktop sense
      } else {
        setIsMobile(false);
      }
    };

    handleResize(); // Initialize
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleCollapse = () => {
    if (!isMobile) {
      setIsCollapsed(!isCollapsed);
    }
  };

  const handleNavClick = (path) => {
    onNavigate(path);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      <div
        className={`${styles.backdrop} ${isOpen && isMobile ? styles.showBackdrop : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`
          ${styles.sidebar} 
          ${isCollapsed ? styles.collapsed : ""} 
          ${isOpen && isMobile ? styles.mobileOpen : ""}
        `}
      >
        {/* Top Branding Section */}
        <div className={styles.sidebarHeader}>
          <div className={styles.brandContainer}>
            <img src={haryanaLogo} alt="Logo" className={styles.brandLogo} />
            {!isCollapsed && (
              <span className={styles.brandTitle}>
                {title || "Institution Portal"}
              </span>
            )}
          </div>
          {!isMobile && (
            <button
              type="button"
              className={styles.collapseToggleInline}
              onClick={toggleCollapse}
              aria-label="Toggle sidebar collapse"
            >
              {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </button>
          )}
        </div>

        {/* Action Buttons Row */}
        <div className={styles.actionRow}>
          <button className={styles.actionBtn} onClick={() => onNavigate("/")}>
            <ChevronLeft size={14} /> Back to Portal
          </button>
          <button className={styles.actionBtnIcon} title="Help & Support">
            <span className={styles.helpIcon}>?</span>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className={styles.navContainer}>
          <ul className={styles.navList}>
            {items.map((item) => {
              const Icon = iconMap[item.icon] || LayoutDashboard;
              const active = activeItem === item.id;

              return (
                <li key={item.id} className={styles.navListItem}>
                  <button
                    type="button"
                    className={`${styles.navItem} ${active ? styles.active : ""}`}
                    onClick={() => handleNavClick(item.path)}
                  >
                    <div className={styles.iconWrapper}>
                      <Icon size={16} />
                    </div>
                    <span className={styles.navLabel}>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer Section */}
        <div className={styles.sidebarFooter}>
          <ul className={styles.navList}>
            <li className={styles.navListItem}>
              <button
                className={styles.navItem}
                onClick={() => handleNavClick("/settings")}
              >
                <div className={styles.iconWrapper}>
                  <Settings size={16} />
                </div>
                <span className={styles.navLabel}>Settings</span>
              </button>
            </li>
            <li className={styles.navListItem}>
              <button
                className={`${styles.navItem} ${styles.logoutBtn}`}
                onClick={onLogout}
              >
                <div className={styles.iconWrapper}>
                  <LogOut size={16} />
                </div>
                <span className={styles.navLabel}>Logout</span>
              </button>
            </li>
          </ul>
        </div>
      </aside>
    </>
  );
};

export default PremiumSidebar;
