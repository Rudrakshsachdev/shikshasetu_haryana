import React, { useState } from "react";
import { ChevronLeft, Bell, ChevronDown, User, Lock, LogOut } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import styles from "./Topbar.module.css";

const Topbar = ({ title, mode, onMenuClick, onLogout }) => {
  const { user } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);

  // Extract initials
  const initials = (user?.first_name?.[0] || "U").toUpperCase() + (user?.last_name?.[0] || "").toUpperCase();

  return (
    <header className={styles.topbar}>
      <div className={styles.left}>
        <button
          type="button"
          className={styles.menuBtn}
          onClick={onMenuClick}
          aria-label="Open sidebar"
        >
          <ChevronLeft size={20} />
        </button>
        <h1 className={styles.pageTitle}>{title || "Dashboard Overview"}</h1>
      </div>

      <div className={styles.right}>
        {/* Notification Bell */}
        <button className={styles.iconBtn} aria-label="Notifications">
          <Bell size={18} />
          <span className={styles.notificationBadge}>3</span>
        </button>

        {/* Profile Dropdown */}
        <div className={styles.profileContainer}>
          <button 
            className={styles.profileTrigger}
            onClick={() => setShowDropdown(!showDropdown)}
          >
            <div className={styles.avatar}>
              {initials}
            </div>
            <ChevronDown size={14} className={styles.dropdownChevron} />
          </button>

          {showDropdown && (
            <div className={styles.dropdownMenu}>
              <div className={styles.dropdownHeader}>
                <p className={styles.dropdownName}>{user?.first_name} {user?.last_name}</p>
                <p className={styles.dropdownEmail}>{user?.email}</p>
              </div>
              <div className={styles.dropdownDivider} />
              <button className={styles.dropdownItem}>
                <User size={14} /> My Profile
              </button>
              <button className={styles.dropdownItem}>
                <Lock size={14} /> Change Password
              </button>
              <div className={styles.dropdownDivider} />
              <button className={`${styles.dropdownItem} ${styles.logoutItem}`} onClick={onLogout}>
                <LogOut size={14} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
