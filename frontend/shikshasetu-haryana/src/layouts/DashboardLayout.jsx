import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Sidebar from "../components/dashboard/Sidebar/Sidebar";
import Topbar from "../components/dashboard/Topbar/Topbar";
import { logoutUser } from "../services/api";
import { clearSession } from "../utils/auth";
import styles from "./DashboardLayout.module.css";

const DashboardLayout = ({
  sidebarItems,
  sidebarTitle,
  topbarTitle,
  topbarMode = "college",
  children,
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const activeItem = useMemo(
    () =>
      sidebarItems.find((item) => item.path === location.pathname)?.id ||
      "dashboard",
    [location.pathname, sidebarItems],
  );

  const handleNavigate = (path) => {
    if (path && path !== "#") {
      navigate(path);
      setIsSidebarOpen(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch {
      // Clear client session even if server logout fails.
    } finally {
      clearSession();
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className={styles.layoutRoot}>
      <Sidebar
        title={sidebarTitle}
        items={sidebarItems}
        activeItem={activeItem}
        onNavigate={handleNavigate}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className={styles.mainPanel}>
        <Topbar
          title={topbarTitle}
          mode={topbarMode}
          onMenuClick={() => setIsSidebarOpen(true)}
          onLogout={handleLogout}
        />

        <main className={styles.contentArea}>{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
