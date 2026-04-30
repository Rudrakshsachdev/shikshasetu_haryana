import React from "react";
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
} from "lucide-react";
import styles from "./Sidebar.module.css";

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

const Sidebar = ({ title, items, activeItem, onNavigate, isOpen, onClose }) => {
  return (
    <>
      <button
        type="button"
        className={`${styles.backdrop} ${isOpen ? styles.showBackdrop : ""}`}
        onClick={onClose}
        aria-label="Close menu"
      />

      <aside className={`${styles.sidebar} ${isOpen ? styles.open : ""}`}>
        <div className={styles.sidebarHeader}>
          <h2>{title}</h2>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className={styles.nav}>
          {items.map((item) => {
            const Icon = iconMap[item.icon] || LayoutDashboard;
            const active = activeItem === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`${styles.navItem} ${active ? styles.active : ""}`}
                onClick={() => onNavigate(item.path)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
