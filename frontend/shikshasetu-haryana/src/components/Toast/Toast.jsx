import React, { useEffect } from "react";
import { CheckCircle, XCircle, X } from "lucide-react";
import styles from "./Toast.module.css";

const Toast = ({ message, type = "success", isVisible, onClose }) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  return (
    <div className={`${styles.toast} ${styles[type]} animate-fade-in`}>
      <div className={styles.icon}>
        {type === "success" ? <CheckCircle size={20} /> : <XCircle size={20} />}
      </div>
      <div className={styles.content}>
        <p className={styles.message}>{message}</p>
      </div>
      <button onClick={onClose} className={styles.closeBtn} aria-label="Close">
        <X size={16} />
      </button>
    </div>
  );
};

export default Toast;
