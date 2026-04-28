import React from "react";
import { AlertTriangle, X } from "lucide-react";
import styles from "./ConfirmModal.module.css";

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, isLoading }) => {
  if (!isOpen) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div className={styles.iconContainer}>
            <AlertTriangle className={styles.icon} size={24} />
          </div>
          <button className={styles.closeButton} onClick={onClose} disabled={isLoading}>
            <X size={20} />
          </button>
        </div>
        
        <div className={styles.content}>
          <h3 className={styles.title}>{title}</h3>
          <p className={styles.message}>{message}</p>
        </div>

        <div className={styles.actions}>
          <button 
            className={styles.cancelBtn} 
            onClick={onClose}
            disabled={isLoading}
          >
            Cancel
          </button>
          <button 
            className={styles.confirmBtn} 
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? "Submitting..." : "Yes, Submit"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
