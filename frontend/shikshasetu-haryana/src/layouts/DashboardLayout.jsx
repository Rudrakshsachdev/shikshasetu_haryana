import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Sidebar from "../components/dashboard/Sidebar/Sidebar";
import Topbar from "../components/dashboard/Topbar/Topbar";
import { useAuth } from "../context/AuthContext";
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
  const { logout } = useAuth();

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
    await logout();
    navigate("/login", { replace: true });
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
