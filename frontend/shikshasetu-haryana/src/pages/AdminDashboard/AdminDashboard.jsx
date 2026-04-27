import React from "react";
import { FileText, Eye, Send, Download, Clock } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import {
  adminSidebarItems,
  adminStats,
  districtApplications,
  adminRecentActivity,
} from "../../data/mockSchemeData";
import styles from "./AdminDashboard.module.css";

const STAT_COLORS = ["#1e3a5f", "#f97316", "#22c55e", "#ef4444"];

const STATUS_CLASS_MAP = {
  Draft: "sBadgeDraft",
  Submitted: "sBadgeSubmitted",
  "Under Review": "sBadgeReview",
  Shortlisted: "sBadgeShortlisted",
  Rejected: "sBadgeRejected",
};

const AdminDashboard = () => {
  return (
    <DashboardLayout
      sidebarItems={adminSidebarItems}
      sidebarTitle="Admin Command"
      topbarTitle="DHE Admin Panel"
      topbarMode="admin"
    >
      <section className={styles.pageHeader}>
        <div className={styles.headerContent}>
          <p className={styles.headerKicker}>Model Sanskiti College Scheme</p>
          <h1 className={styles.headerTitle}>Application Management Dashboard</h1>
          <p className={styles.headerSub}>Monitor, review, and manage college scheme applications across all districts.</p>
        </div>
        <div className={styles.headerMeta}>
          <span className={styles.metaChip}>Cycle: 2025–26</span>
          <span className={styles.metaChipAccent}>Review Window Open</span>
        </div>
      </section>

      <section className={styles.statsRow}>
        {adminStats.map((stat, i) => (
          <article key={stat.title} className={styles.statCard}>
            <div className={styles.statAccent} style={{ background: STAT_COLORS[i] }} />
            <p className={styles.statTitle}>{stat.title}</p>
            <h3 className={styles.statValue}>{stat.value}</h3>
          </article>
        ))}
      </section>

      <section className={styles.tableSection}>
        <div className={styles.tableSectionHeader}>
          <h2>District-Wise Applications</h2>
          <p>Consolidated view of all submitted applications</p>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>District</th>
                <th>College Name</th>
                <th>Submitted On</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {districtApplications.map((app) => (
                <tr key={app.collegeName}>
                  <td>{app.district}</td>
                  <td className={styles.collegeName}>{app.collegeName}</td>
                  <td>{app.submittedOn}</td>
                  <td>
                    <span className={`${styles.sBadge} ${styles[STATUS_CLASS_MAP[app.status]]}`}>
                      {app.status}
                    </span>
                  </td>
                  <td>
                    <button className={styles.viewBtn}>
                      <Eye size={14} />
                      <span>View</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className={styles.bottomGrid}>
        <section className={styles.quickActionsCard}>
          <h2 className={styles.cardTitle}>Quick Actions</h2>
          <div className={styles.qaList}>
            <button className={styles.qaBtn}><Eye size={18} /><span>View All Applications</span></button>
            <button className={styles.qaBtn}><Send size={18} /><span>Send to Screening Committee</span></button>
            <button className={styles.qaBtn}><Download size={18} /><span>Download Report</span></button>
          </div>
        </section>

        <section className={styles.activityCard}>
          <h2 className={styles.cardTitle}>Recent Activity</h2>
          <div className={styles.activityList}>
            {adminRecentActivity.map((item, i) => (
              <div key={i} className={styles.activityItem}>
                <span className={styles.activityDot} />
                <div className={styles.activityBody}>
                  <p className={styles.activityText}>{item.text}</p>
                  <small className={styles.activityTime}><Clock size={12} /> {item.time}</small>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
