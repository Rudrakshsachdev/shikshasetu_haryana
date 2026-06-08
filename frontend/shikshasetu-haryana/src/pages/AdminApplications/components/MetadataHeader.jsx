import React from 'react';
import { 
  Building2, MapPin, Calendar, FileText, CheckCircle2, 
  Clock, AlertCircle, XCircle, ChevronRight, FileSpreadsheet,
  SlidersHorizontal, History, FolderOpen
} from 'lucide-react';
import styles from '../ApplicationDetail.module.css';

const STATUS_CONFIG = {
  'submitted': { label: 'Submitted', icon: Clock, className: styles.statusSubmitted },
  'under_review': { label: 'Under Review', icon: Clock, className: styles.statusReview },
  'shortlisted': { label: 'Shortlisted', icon: CheckCircle2, className: styles.statusShortlisted },
  'approved': { label: 'Approved', icon: CheckCircle2, className: styles.statusApproved },
  'rejected': { label: 'Rejected', icon: XCircle, className: styles.statusRejected },
  // fallback for title-cased ones
  'Submitted': { label: 'Submitted', icon: Clock, className: styles.statusSubmitted },
  'Under Review': { label: 'Under Review', icon: Clock, className: styles.statusReview },
  'Shortlisted': { label: 'Shortlisted', icon: CheckCircle2, className: styles.statusShortlisted },
  'Approved': { label: 'Approved', icon: CheckCircle2, className: styles.statusApproved },
  'Rejected': { label: 'Rejected', icon: XCircle, className: styles.statusRejected },
};

const MetadataHeader = ({
  collegeName,
  collegeCode,
  district,
  status,
  applicationId,
  submittedAt,
  activeTab,
  onTabChange,
  tabIds = {},
  onBack,
  backText = 'Applications Registry',
}) => {
  const statusCfg = STATUS_CONFIG[status] || { label: status || 'Submitted', icon: Clock, className: styles.statusSubmitted };
  const StatusIcon = statusCfg.icon;

  const formattedDate = submittedAt 
    ? new Date(submittedAt).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      })
    : 'N/A';

  const tabs = [
    { id: 'college-profile', label: '1. College Profile', icon: Building2, active: tabIds.profileId !== null },
    { id: 'self-assessment', label: '2. Self-Assessment', icon: FileText, active: tabIds.selfAssessmentId !== null },
    { id: 'annual-action-plan', label: '3. Annual Action Plan', icon: SlidersHorizontal, active: tabIds.actionPlanId !== null },
    { id: 'documents', label: 'Uploaded Documents', icon: FolderOpen, active: true },
    { id: 'timeline', label: 'Review History', icon: History, active: true }
  ];

  return (
    <div className={styles.headerContainer}>
      {/* Breadcrumbs & Back Button */}
      <div className={styles.topBar}>
        <div className={styles.breadcrumbs}>
          <span className={styles.breadcrumbLink} onClick={onBack}>{backText === 'Back to Dashboard' ? 'Dashboard' : backText}</span>
          <ChevronRight size={14} className={styles.breadcrumbSeparator} />
          <span className={styles.breadcrumbActive}>{collegeName || 'Detailed View'}</span>
        </div>
        <button className={styles.backButton} onClick={onBack}>
          &larr; {backText}
        </button>
      </div>

      {/* Main Info Card */}
      <div className={styles.mainInfoCard}>
        <div className={styles.metaMain}>
          <div className={styles.logoCircle}>
            <Building2 size={32} className={styles.logoIcon} />
          </div>
          <div className={styles.titleInfo}>
            <h1 className={styles.collegeTitle}>{collegeName}</h1>
            <div className={styles.metaRow}>
              <div className={`${styles.metaItem} ${styles.codePill}`}>
                <span className={styles.metaLabel}>Code:</span>
                <span className={styles.metaValue}>{collegeCode || 'N/A'}</span>
              </div>
              <div className={`${styles.metaItem} ${styles.locationPill}`}>
                <MapPin size={13} className={styles.locationPinIcon} />
                <span className={styles.metaValue}>{district || 'Not Specified'}</span>
              </div>
              {applicationId && (
                <div className={`${styles.metaItem} ${styles.appIdPill}`}>
                  <span className={styles.metaLabel}>App ID:</span>
                  <span className={styles.metaValueCode}>{applicationId}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Status and Actions Block */}
        <div className={styles.headerRight}>
          <div className={styles.submissionMeta}>
            <div className={styles.submissionDateRow}>
              <Calendar size={13} className={styles.calendarIcon} />
              <span>Submitted: <strong className={styles.dateHighlight}>{formattedDate}</strong></span>
            </div>
            <div className={`${styles.statusBadge} ${statusCfg.className}`}>
              <span className={styles.statusDot} />
              <StatusIcon size={13} className={styles.statusBadgeIcon} />
              <span>{statusCfg.label}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className={styles.tabNavBar}>
        {tabs.map((tab) => {
          const TabIcon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              disabled={!tab.active}
              onClick={() => onTabChange(tab.id)}
              className={`${styles.navTabButton} ${isSelected ? styles.navTabButtonSelected : ''} ${!tab.active ? styles.navTabButtonDisabled : ''}`}
            >
              <TabIcon size={15} className={styles.tabIcon} />
              <span>{tab.label}</span>
              {!tab.active && <span className={styles.notStartedLabel}>Not Started</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MetadataHeader;
