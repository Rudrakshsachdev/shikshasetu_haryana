import React from "react";
import {
  FileText,
  Upload,
  ClipboardCheck,
  Send,
  CheckCircle2,
  Circle,
  Clock,
  AlertCircle,
  Calendar,
  Download,
  Phone,
} from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import {
  principalSidebarItems,
  principalProfile,
  applicationSteps,
  principalNotices,
} from "../../data/mockSchemeData";
import styles from "./CollegeDashboard.module.css";

const STATUS_CONFIG = {
  Draft: { className: "statusDraft", label: "Draft" },
  Submitted: { className: "statusSubmitted", label: "Submitted" },
  "Under Review": { className: "statusReview", label: "Under Review" },
  Approved: { className: "statusApproved", label: "Approved" },
  Rejected: { className: "statusRejected", label: "Rejected" },
};

const STEP_ICONS = {
  complete: <CheckCircle2 size={20} />,
  incomplete: <Circle size={20} />,
  pending: <Clock size={20} />,
};

const NOTICE_ICONS = {
  deadline: <Calendar size={18} />,
  download: <Download size={18} />,
  contact: <Phone size={18} />,
};

const ACTION_BUTTONS = [
  { label: "Fill College Profile", icon: FileText, disabled: false },
  { label: "Fill Self Assessment", icon: ClipboardCheck, disabled: false },
  { label: "Upload Documents", icon: Upload, disabled: false },
  { label: "Submit Application", icon: Send, disabled: true },
];

const completedSteps = applicationSteps.filter(
  (s) => s.status === "complete"
).length;
const completionPercent = Math.round(
  (completedSteps / applicationSteps.length) * 100
);

const CollegeDashboard = () => {
  const statusConf =
    STATUS_CONFIG[principalProfile.applicationStatus] || STATUS_CONFIG.Draft;

  return (
    <DashboardLayout
      sidebarItems={principalSidebarItems}
      sidebarTitle="College Portal"
      topbarTitle={principalProfile.college}
      topbarMode="college"
    >
      {/* ── Welcome Banner ── */}
      <section className={styles.welcomeBanner}>
        <div className={styles.welcomeContent}>
          <p className={styles.welcomeKicker}>Model Sanskiti College Scheme</p>
          <h1 className={styles.welcomeTitle}>
            Welcome, {principalProfile.name}
          </h1>
          <p className={styles.welcomeCollege}>{principalProfile.college}</p>
        </div>
        <div className={styles.welcomeMeta}>
          <span
            className={`${styles.statusBadge} ${styles[statusConf.className]}`}
          >
            {statusConf.label}
          </span>
          <span className={styles.sessionChip}>Session 2025–26</span>
        </div>
      </section>

      {/* ── Application Progress ── */}
      <section className={styles.progressCard}>
        <div className={styles.progressHeader}>
          <h2>Application Progress</h2>
          <span className={styles.progressPercent}>{completionPercent}%</span>
        </div>

        <div className={styles.progressBarTrack}>
          <div
            className={styles.progressBarFill}
            style={{ width: `${completionPercent}%` }}
          />
        </div>

        <div className={styles.stepsList}>
          {applicationSteps.map((step) => (
            <div
              key={step.id}
              className={`${styles.stepItem} ${styles[`step_${step.status}`]}`}
            >
              <span className={styles.stepIcon}>
                {STEP_ICONS[step.status]}
              </span>
              <div className={styles.stepInfo}>
                <span className={styles.stepNumber}>Step {step.id}</span>
                <span className={styles.stepLabel}>{step.label}</span>
              </div>
              <span className={styles.stepStatus}>
                {step.status === "complete"
                  ? "Complete"
                  : step.status === "incomplete"
                  ? "Incomplete"
                  : "Pending"}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Quick Actions ── */}
      <section className={styles.quickActions}>
        <h2 className={styles.sectionTitle}>Quick Actions</h2>
        <div className={styles.actionsGrid}>
          {ACTION_BUTTONS.map((btn) => {
            const Icon = btn.icon;
            return (
              <button
                key={btn.label}
                className={`${styles.actionBtn} ${
                  btn.disabled ? styles.actionBtnDisabled : ""
                }`}
                disabled={btn.disabled}
              >
                <Icon size={20} />
                <span>{btn.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── Notice Board ── */}
      <section className={styles.noticeBoard}>
        <h2 className={styles.sectionTitle}>Notice Board</h2>
        <div className={styles.noticeList}>
          {principalNotices.map((notice) => (
            <div key={notice.id} className={styles.noticeItem}>
              <span className={styles.noticeIcon}>
                {NOTICE_ICONS[notice.type]}
              </span>
              <div>
                <p className={styles.noticeTitle}>{notice.title}</p>
                <p className={styles.noticeDetail}>{notice.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </DashboardLayout>
  );
};

export default CollegeDashboard;
