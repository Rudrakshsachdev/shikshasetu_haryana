import React from 'react';
import { Calendar, User, Clock, MessageSquare, History } from 'lucide-react';
import styles from '../ApplicationDetail.module.css';

const STATUS_LABELS = {
  'submitted': 'Submitted',
  'under_review': 'Under Review',
  'shortlisted': 'Shortlisted',
  'approved': 'Approved',
  'rejected': 'Rejected',
  'Submitted': 'Submitted',
  'Under Review': 'Under Review',
  'Shortlisted': 'Shortlisted',
  'Approved': 'Approved',
  'Rejected': 'Rejected',
};

const ActivityTimeline = ({ history = [] }) => {
  return (
    <div className={styles.timelineContainer}>
      <div className={styles.sectionHeaderLine}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <History size={20} className={styles.sectionHeaderIcon} />
          <h2 className={styles.sectionPanelTitle}>Application Audit Log & Timeline</h2>
        </div>
      </div>

      {history.length === 0 ? (
        <div className={styles.emptyTimelineState}>
          <Clock size={32} style={{ color: '#94a3b8', marginBottom: '8px' }} />
          <p>No activity log entries found for this application.</p>
        </div>
      ) : (
        <div className={styles.timelineFlow}>
          {history.map((item, index) => {
            const dateObj = new Date(item.changed_at);
            const formattedDate = dateObj.toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });
            const statusText = STATUS_LABELS[item.status] || item.status;

            return (
              <div key={index} className={styles.timelineStep}>
                <div className={styles.timelineConnectorLine} />
                <div className={styles.timelineNodeIconWrapper}>
                  <div className={styles.timelineNodeDot} />
                </div>
                <div className={styles.timelineContentCard}>
                  <div className={styles.timelineCardHeader}>
                    <span className={styles.timelineStatusTag}>
                      {statusText}
                    </span>
                    <div className={styles.timelineDateWrap}>
                      <Calendar size={12} />
                      <span>{formattedDate}</span>
                    </div>
                  </div>
                  {item.remarks && (
                    <div className={styles.timelineRemarksBox}>
                      <MessageSquare size={13} className={styles.quoteIcon} />
                      <p className={styles.timelineRemarksText}>{item.remarks}</p>
                    </div>
                  )}
                  <div className={styles.timelineMetaRow}>
                    <User size={12} />
                    <span>Reviewer: {item.changed_by_name || (item.changed_by ? `User #${item.changed_by}` : 'System')}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ActivityTimeline;
