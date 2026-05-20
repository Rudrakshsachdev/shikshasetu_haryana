import React from "react";
import { useNavigate } from "react-router-dom";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import styles from "./Unauthorized.module.css";
import { useAuth } from "../../context/AuthContext";
import { getDefaultDashboardPath } from "../../utils/auth";

const Unauthorized = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleReturn = () => {
    if (user) {
      navigate(getDefaultDashboardPath(user.role, user.college?.code), { replace: true });
    } else {
      navigate("/auth/login", { replace: true });
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.iconWrapper}>
          <ShieldAlert className={styles.icon} size={64} />
        </div>
        <h1 className={styles.title}>Access Denied</h1>
        <p className={styles.description}>
          You don't have permission to access this page. Please ensure you're
          logged in with the correct account privileges.
        </p>
        <button onClick={handleReturn} className={styles.returnBtn}>
          <ArrowLeft size={18} />
          <span>Return to Dashboard</span>
        </button>
      </div>
    </div>
  );
};

export default Unauthorized;
