import React, { useState, useEffect } from "react";
import { Eye, Send, FileText, ClipboardList, Star, FolderOpen, FlaskConical, AlertCircle, CheckCircle, XCircle, X } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { fetchCommitteeDashboard, updateApplicationStatus } from "../../services/api";
import {
  committeeSidebarItems,
  evaluationKPIs,
} from "../../data/mockSchemeData";
import { useNavigate } from "react-router-dom";
import styles from "./CommitteeDashboard.module.css";

const STAT_COLORS = ["#1e3a5f", "#22c55e", "#f97316"];

const STATUS_CLASS = {
  "Pending Review": "cBadgePending",
  Reviewed: "cBadgeReviewed",
  Recommended: "cBadgeRecommended",
  "Not Recommended": "cBadgeNotRecommended",
};

const CommitteeDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Modal State
  const [declineModalOpen, setDeclineModalOpen] = useState(false);
  const [selectedAppId, setSelectedAppId] = useState(null);
  const [declineReason, setDeclineReason] = useState("");

  const loadData = async () => {
    try {
      const result = await fetchCommitteeDashboard();
      setData(result);
    } catch (err) {
      setError(err.message || "Failed to load committee dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApprove = async (collegeUserId) => {
    if (!window.confirm("Are you sure you want to approve (recommend) this application?")) return;
    try {
      setLoading(true);
      await updateApplicationStatus(collegeUserId, "shortlisted", "Application recommended by screening committee.");
      await loadData();
    } catch (err) {
      alert(err.message || "Failed to approve application.");
      setLoading(false);
    }
  };

  const handleDeclineClick = (collegeUserId) => {
    setSelectedAppId(collegeUserId);
    setDeclineReason("");
    setDeclineModalOpen(true);
  };

  const submitDecline = async () => {
    if (!declineReason.trim()) {
      alert("Please provide a reason for declining.");
      return;
    }
    
    try {
      setDeclineModalOpen(false);
      setLoading(true);
      await updateApplicationStatus(selectedAppId, "rejected", declineReason);
      await loadData();
    } catch (err) {
      alert(err.message || "Failed to decline application.");
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout sidebarItems={committeeSidebarItems} sidebarTitle="Committee" topbarTitle="Loading..." topbarMode="college">
        <div style={{ padding: '2rem' }}>Loading dashboard data...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      sidebarItems={committeeSidebarItems}
      sidebarTitle="Committee"
      topbarTitle="Screening Committee"
      topbarMode="college"
    >
      {error && <div style={{ background: '#fef2f2', color: '#ef4444', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}><AlertCircle size={16} /> {error}</div>}
      {/* Page Header */}
      <section className={styles.pageHeader}>
        <div>
          <p className={styles.headerKicker}>Model Sanskiti College Scheme</p>
          <h1 className={styles.headerTitle}>Screening & Evaluation Panel</h1>
          <p className={styles.headerSub}>Review assigned applications and submit evaluation recommendations.</p>
        </div>
        <div className={styles.headerMeta}>
          <span className={styles.metaChip}>Cycle: 2025–26</span>
          <span className={styles.metaChipAccent}>Evaluation Active</span>
        </div>
      </section>

      {/* Stats Row */}
      <section className={styles.statsRow}>
        {data?.stats?.map((stat, i) => (
          <article key={stat.title} className={styles.statCard}>
            <div className={styles.statAccent} style={{ background: STAT_COLORS[i % STAT_COLORS.length] }} />
            <p className={styles.statTitle}>{stat.title}</p>
            <h3 className={styles.statValue}>{stat.value}</h3>
          </article>
        ))}
      </section>

      {/* Assigned Applications Table */}
      <section className={styles.tableSection}>
        <div className={styles.tableSectionHeader}>
          <h2>Assigned Applications</h2>
          <p>Applications assigned to you for evaluation</p>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>College Name</th>
                <th>District</th>
                <th>Submitted On</th>
                <th>Score</th>
                <th>Status</th>
                <th style={{ minWidth: '220px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {data?.assignments?.length > 0 ? data.assignments.map((app, idx) => (
                <tr key={`${app.collegeName}-${idx}`}>
                  <td className={styles.collegeName}>{app.collegeName}</td>
                  <td>{app.district}</td>
                  <td>{app.submittedOn}</td>
                  <td className={styles.scoreCell}>{app.score}</td>
                  <td>
                    <span className={`${styles.cBadge} ${styles[STATUS_CLASS[app.status]] || styles.cBadgePending}`}>
                      {app.status}
                    </span>
                  </td>
                  <td>
                    <div className={styles.actionGroup}>
                      <button 
                        className={styles.reviewBtn}
                        onClick={() => navigate(`/admin/college-profile/${app.collegeId}`)}
                        title="Review Application"
                      >
                        <Eye size={14} />
                      </button>
                      <button 
                        className={styles.approveBtn}
                        onClick={() => handleApprove(app.collegeUserId)}
                        title="Approve / Recommend"
                      >
                        <CheckCircle size={14} />
                        Approve
                      </button>
                      <button 
                        className={styles.declineBtn}
                        onClick={() => handleDeclineClick(app.collegeUserId)}
                        title="Decline / Reject"
                      >
                        <XCircle size={14} />
                        Decline
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: "center", padding: "2rem" }}>No applications assigned.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom Grid: Quick Actions + KPI Card */}
      <div className={styles.bottomGrid}>
        <section className={styles.quickActionsCard}>
          <h2 className={styles.cardTitle}>Quick Actions</h2>
          <div className={styles.qaList}>
            <button className={styles.qaBtn}><ClipboardList size={18} /><span>Start Review</span></button>
            <button className={styles.qaBtn}><Send size={18} /><span>Submit Recommendations</span></button>
            <button className={styles.qaBtn}><FileText size={18} /><span>View Final Report</span></button>
          </div>
        </section>

        <section className={styles.kpiCard}>
          <h2 className={styles.cardTitle}>
            <Star size={16} /> Evaluation Criteria
          </h2>
          <p className={styles.kpiSubtitle}>Assess each college on the following 6 key performance indicators:</p>
          <ol className={styles.kpiList}>
            {evaluationKPIs.map((kpi, i) => (
              <li key={i} className={styles.kpiItem}>
                <span className={styles.kpiNumber}>{i + 1}</span>
                <span>{kpi}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* Decline Reason Modal */}
      {declineModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>Decline Application</h3>
              <button className={styles.closeBtn} onClick={() => setDeclineModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <div className={styles.modalBody}>
              <p>Please provide a reason for declining this application. This will be visible to the college.</p>
              <textarea
                className={styles.reasonTextarea}
                placeholder="Enter decline reason here..."
                value={declineReason}
                onChange={(e) => setDeclineReason(e.target.value)}
                rows={5}
              />
            </div>
            <div className={styles.modalFooter}>
              <button className={styles.cancelBtn} onClick={() => setDeclineModalOpen(false)}>Cancel</button>
              <button className={styles.submitDeclineBtn} onClick={submitDecline}>Submit Decline</button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default CommitteeDashboard;
