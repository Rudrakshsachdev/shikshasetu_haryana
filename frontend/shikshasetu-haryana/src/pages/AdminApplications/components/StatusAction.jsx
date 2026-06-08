import React, { useState } from 'react';
import { CheckSquare, AlertCircle, Save, Info } from 'lucide-react';
import styles from '../ApplicationDetail.module.css';

const ADMIN_STATUS_OPTIONS = [
  { value: 'submitted', label: 'Submitted' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

const MENTOR_STATUS_OPTIONS = [
  { value: 'shortlisted', label: 'Recommend' },
  { value: 'rejected', label: 'Not Recommend' },
];

const StatusAction = ({
  currentStatus,
  onUpdateStatus,
  isSubmitting,
  isMentor = false,
}) => {
  const statusOptions = isMentor ? MENTOR_STATUS_OPTIONS : ADMIN_STATUS_OPTIONS;
  const defaultStatus = isMentor ? 'shortlisted' : (currentStatus || 'submitted');
  const [targetStatus, setTargetStatus] = useState(defaultStatus);
  const [remarks, setRemarks] = useState('');
  const [validationError, setValidationError] = useState('');

  // Sync internal state when currentStatus changes (admin only)
  React.useEffect(() => {
    if (!isMentor && currentStatus) {
      setTargetStatus(currentStatus);
    }
  }, [currentStatus, isMentor]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError('');

    if (!remarks.trim()) {
      setValidationError(
        isMentor
          ? 'Remarks are mandatory. Please provide your observations before submitting.'
          : 'Review remarks/notes are required to update the status.'
      );
      return;
    }

    onUpdateStatus(targetStatus, remarks);
    setRemarks(''); // Reset remarks after submission
  };

  return (
    <div className={styles.decisionPanelCard}>
      <div className={styles.panelHeader}>
        <CheckSquare size={18} className={styles.panelHeaderIcon} />
        <h3 className={styles.panelTitle}>
          {isMentor ? 'Mentor Review & Recommendation' : 'Review & Decision Desk'}
        </h3>
      </div>
      
      <form onSubmit={handleSubmit} className={styles.decisionForm}>
        <div className={styles.formGroup}>
          <label className={styles.formLabel}>
            {isMentor ? 'Your Recommendation' : 'Target Application Status'}
          </label>
          <select
            className={styles.statusDropdownSelect}
            value={targetStatus}
            onChange={(e) => setTargetStatus(e.target.value)}
            disabled={isSubmitting}
          >
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <span className={styles.inputHelpText}>
            {isMentor
              ? 'Select whether you recommend this application for approval.'
              : 'Select the next step in the compliance verification workflow.'}
          </span>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.formLabel}>
            {isMentor ? 'Remarks & Observations *' : 'Review Remarks & Notes'}
          </label>
          <textarea
            className={styles.remarksTextarea}
            placeholder={
              isMentor
                ? "Provide your observations, rationale for recommendation, and any improvement suggestions..."
                : "Type comprehensive notes on land safety, AISHE credentials, budget discrepancies, or audit validation..."
            }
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
              <span>{isMentor ? 'Submit Recommendation' : 'Save & Commit Decision'}</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default StatusAction;
