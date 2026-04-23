import React from "react";
import { Bell, LogOut, Menu, Search } from "lucide-react";
import styles from "./Topbar.module.css";

const Topbar = ({ title, mode, onMenuClick, onLogout }) => {
  return (
    <header className={styles.topbar}>
      <div className={styles.left}>
        <button
          type="button"
          className={styles.menuBtn}
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>
        <h1>{title}</h1>
      </div>

      <div className={styles.right}>
        {mode === "admin" ? (
          <label className={styles.searchWrap}>
            <Search size={16} />
            <input
              type="search"
              placeholder="Search colleges, reports, analytics"
            />
          </label>
        ) : (
          <button
            type="button"
            className={styles.iconBtn}
            aria-label="Notifications"
          >
            <Bell size={18} />
            <span className={styles.dot} />
          </button>
        )}

        <button type="button" className={styles.logoutBtn} onClick={onLogout}>
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Topbar;
