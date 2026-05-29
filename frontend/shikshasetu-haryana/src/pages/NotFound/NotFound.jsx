import React from "react";
import { useNavigate } from "react-router-dom";
import { HelpCircle, ArrowLeft } from "lucide-react";
import styles from "./NotFound.module.css";
import { useAuth } from "../../context/AuthContext";
import { getDefaultDashboardPath } from "../../utils/auth";
import haryanaLogo from "../../assets/haryana-logo.png";
import hshecLogo from "../../assets/hshec_logo.png";

const NotFound = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleReturn = () => {
    if (user) {
      navigate(getDefaultDashboardPath(user.role, user.college?.code), { replace: true });
    } else {
      navigate("/", { replace: true });
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.emblemsWrapper}>
          <img
            src={haryanaLogo}
            alt="Haryana Government Emblem"
            className={styles.sealIcon}
          />
          <span className={styles.emblemDivider}></span>
          <img src={hshecLogo} alt="HSHEC Logo" className={styles.sealIcon} />
        </div>
        <div className={styles.iconWrapper}>
          <HelpCircle className={styles.icon} size={64} />
        </div>
        <h1 className={styles.title}>404 — Page Not Found</h1>
        <p className={styles.description}>
          The page you are looking for does not exist or has been moved. 
          Please verify the URL or return to the main dashboard.
        </p>
        <button onClick={handleReturn} className={styles.returnBtn}>
          <ArrowLeft size={18} />
          <span>Return Home</span>
        </button>
      </div>
    </div>
  );
};

export default NotFound;
