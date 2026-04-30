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
  Settings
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
};

const PremiumSidebar = ({ title, items, activeItem, onNavigate, isOpen, onClose, onLogout }) => {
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
            {!isCollapsed && <h2 className={styles.brandTitle}>{title || "Portal"}</h2>}
          </div>
          
          {/* Mobile Close Button */}
          {isMobile && (
            <button className={styles.mobileCloseBtn} onClick={onClose} aria-label="Close sidebar">
              <X size={20} />
            </button>
          )}

          {/* Desktop Collapse Toggle */}
          {!isMobile && (
            <button 
              className={styles.collapseToggle} 
              onClick={toggleCollapse}
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>
          )}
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
                    title={isCollapsed ? item.label : ""}
                  >
                    <div className={styles.iconWrapper}>
                      <Icon size={20} />
                    </div>
                    {!isCollapsed && <span className={styles.navLabel}>{item.label}</span>}
                    
                    {/* Active Indicator Line */}
                    {active && <div className={styles.activeIndicator} />}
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
              <button className={styles.navItem} title={isCollapsed ? "Settings" : ""}>
                <div className={styles.iconWrapper}>
                  <Settings size={20} />
                </div>
                {!isCollapsed && <span className={styles.navLabel}>Settings</span>}
              </button>
            </li>
            <li className={styles.navListItem}>
              <button 
                className={`${styles.navItem} ${styles.logoutBtn}`} 
                onClick={onLogout}
                title={isCollapsed ? "Logout" : ""}
              >
                <div className={styles.iconWrapper}>
                  <LogOut size={20} />
                </div>
                {!isCollapsed && <span className={styles.navLabel}>Logout</span>}
              </button>
            </li>
          </ul>
        </div>
      </aside>
    </>
  );
};

export default PremiumSidebar;
