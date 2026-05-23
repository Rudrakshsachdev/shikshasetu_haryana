import React, { useMemo, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PremiumSidebar from "../components/dashboard/PremiumSidebar/PremiumSidebar";
import Topbar from "../components/dashboard/Topbar/Topbar";
import { useAuth } from "../context/AuthContext";
import { fetchCollegeDashboard } from "../services/api";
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
  const { user, logout } = useAuth();
  const collegeCode = user?.college?.code;
  const [backendData, setBackendData] = useState(null);

  useEffect(() => {
    if (user?.role === "principal" && collegeCode) {
      fetchCollegeDashboard()
        .then((data) => setBackendData(data))
        .catch((err) => console.warn("Failed to fetch dashboard data in layout:", err));
    }
  }, [user, collegeCode]);

  const resolvedSidebarItems = useMemo(() => {
    if (!collegeCode) return sidebarItems;
    return sidebarItems.map((item) => {
      let resolvedPath = item.path;
      if (resolvedPath === "/college/dashboard") {
        resolvedPath = `/institutions/${collegeCode}/dashboard`;
      } else if (resolvedPath === "/forms") {
        resolvedPath = `/institutions/${collegeCode}/dashboard/forms`;
      } else if (resolvedPath === "/college/settings") {
        resolvedPath = `/institutions/${collegeCode}/dashboard/settings`;
      } else if (resolvedPath === "/college/profile") {
        const profileId = backendData?.college_profile_id || "new";
        resolvedPath = `/institutions/${collegeCode}/dashboard/forms/college-profile/${profileId}`;
      } else if (resolvedPath === "/college/self-assessment") {
        const assessmentId = backendData?.self_assessment_id || "new";
        resolvedPath = `/institutions/${collegeCode}/dashboard/forms/self-assessment/${assessmentId}`;
      }
      return { ...item, path: resolvedPath };
    });
  }, [sidebarItems, collegeCode, backendData]);

  const activeItem = useMemo(
    () =>
      resolvedSidebarItems.find((item) => item.path === location.pathname)?.id ||
      "dashboard",
    [location.pathname, resolvedSidebarItems],
  );

  const handleNavigate = (path) => {
    if (path && path !== "#") {
      navigate(path);
      setIsSidebarOpen(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/auth/login", { replace: true });
  };

  return (
    <div className={styles.layoutRoot}>
      <PremiumSidebar
        title={sidebarTitle}
        items={resolvedSidebarItems}
        activeItem={activeItem}
        onNavigate={handleNavigate}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onLogout={handleLogout}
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
