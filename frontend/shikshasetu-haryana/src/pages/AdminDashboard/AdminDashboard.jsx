import React, { useState, useEffect } from "react";
import { FileText, Eye, Send, Download, Clock, FlaskConical, BarChart3, SlidersHorizontal, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import { fetchAdminDashboard } from "../../services/api";
import { adminSidebarItems } from "../../data/mockSchemeData";
import styles from "./AdminDashboard.module.css";

const ICON_MAP = {
  FileText: <FileText size={24} />,
  FlaskConical: <FlaskConical size={24} />,
  BarChart3: <BarChart3 size={24} />,
  SlidersHorizontal: <SlidersHorizontal size={24} />
};

const STAT_COLORS = ["#1e3a5f", "#f97316", "#22c55e", "#ef4444"];

const STATUS_CLASS_MAP = {
  Draft: "sBadgeDraft",
  Submitted: "sBadgeSubmitted",
  "Under Review": "sBadgeReview",
  Shortlisted: "sBadgeShortlisted",
  Rejected: "sBadgeRejected",
};

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const loadData = async () => {
      try {
        const result = await fetchAdminDashboard();
        setData(result);
      } catch (err) {
        setError(err.message || "Failed to load admin dashboard.");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <DashboardLayout sidebarItems={adminSidebarItems} sidebarTitle="Admin Command" topbarTitle="Loading..." topbarMode="admin">
        <div style={{ padding: '2rem' }}>Loading dashboard data...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      sidebarItems={adminSidebarItems}
      sidebarTitle="Admin Command"
      topbarTitle="DHE Admin Panel"
      topbarMode="admin"
    >
      {error && <div style={{ background: '#fef2f2', color: '#ef4444', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}><AlertCircle size={16} /> {error}</div>}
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
        {data?.stats?.map((stat, i) => (
          <article key={stat.title} className={styles.statCard}>
            <div className={styles.statAccent} style={{ background: STAT_COLORS[i % STAT_COLORS.length] }} />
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
              {data?.applications?.length > 0 ? data.applications.map((app, idx) => (
                <tr key={`${app.collegeName}-${idx}`}>
                  <td>{app.district}</td>
                  <td className={styles.collegeName}>{app.collegeName}</td>
                  <td>{app.submittedOn}</td>
                  <td>
                    <span className={`${styles.sBadge} ${styles[STATUS_CLASS_MAP[app.status]] || styles.sBadgeDraft}`}>
                      {app.status}
                    </span>
                  </td>
                  <td>
                    <button 
                      className={styles.viewBtn}
                      onClick={() => navigate(`/admin/college-profile/${app.collegeId}`)}
                    >
                      <Eye size={14} />
                      <span>View</span>
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: "center", padding: "2rem" }}>No applications found.</td>
                </tr>
              )}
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
            {data?.recentActivity?.length > 0 ? data.recentActivity.map((item, i) => (
              <div key={i} className={styles.activityItem}>
                <span className={styles.activityDot} />
                <div className={styles.activityBody}>
                  <p className={styles.activityText}>{item.text}</p>
                  <small className={styles.activityTime}>
                    <Clock size={12} /> {new Date(item.time).toLocaleString()}
                  </small>
                </div>
              </div>
            )) : (
              <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>No recent activity.</p>
            )}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
