import React, { useState } from 'react';
import { CheckSquare, AlertCircle, Save, Info } from 'lucide-react';
import styles from '../ApplicationDetail.module.css';

const STATUS_OPTIONS = [
  { value: 'submitted', label: 'Submitted' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

const StatusAction = ({
  currentStatus,
  onUpdateStatus,
  isSubmitting,
}) => {
  const [targetStatus, setTargetStatus] = useState(currentStatus || 'submitted');
  const [remarks, setRemarks] = useState('');
  const [validationError, setValidationError] = useState('');

  // Sync internal state when currentStatus changes
  React.useEffect(() => {
    if (currentStatus) {
      setTargetStatus(currentStatus);
    }
  }, [currentStatus]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError('');

    if (!remarks.trim()) {
      setValidationError('Review remarks/notes are required to update the status.');
      return;
    }

    onUpdateStatus(targetStatus, remarks);
    setRemarks(''); // Reset remarks after submission
  };

  return (
    <div className={styles.decisionPanelCard}>
      <div className={styles.panelHeader}>
        <CheckSquare size={18} className={styles.panelHeaderIcon} />
        <h3 className={styles.panelTitle}>Review & Decision Desk</h3>
      </div>
      
      <form onSubmit={handleSubmit} className={styles.decisionForm}>
        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Target Application Status</label>
          <select
            className={styles.statusDropdownSelect}
            value={targetStatus}
            onChange={(e) => setTargetStatus(e.target.value)}
            disabled={isSubmitting}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <span className={styles.inputHelpText}>
            Select the next step in the compliance verification workflow.
          </span>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Review Remarks & Notes</label>
          <textarea
            className={styles.remarksTextarea}
            placeholder="Type comprehensive notes on land safety, AISHE credentials, budget discrepancies, or audit validation..."
            value={remarks}
            onChange={(e) => {
              setRemarks(e.target.value);
              if (e.target.value.trim()) setValidationError('');
            }}
            disabled={isSubmitting}
            rows={5}
            required
          />
          {validationError && (
            <div className={styles.fieldErrorMsg}>
              <AlertCircle size={12} />
              <span>{validationError}</span>
            </div>
          )}
        </div>

        <div className={styles.infoTipBox}>
          <Info size={14} className={styles.infoTipIcon} />
          <p className={styles.infoTipText}>
            Remarks will be appended to the public review log and are visible to other reviewers and the institution's principal.
          </p>
        </div>

        <button
          type="submit"
          className={styles.saveStatusBtn}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Save size={16} className={styles.spin} />
              <span>Saving Decision...</span>
            </>
          ) : (
            <>
              <Save size={16} />
              <span>Save & Commit Decision</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default StatusAction;
