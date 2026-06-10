import React, { useMemo, useState, useEffect } from "react";
import { fetchMentorReviewHistory } from "../../../services/api";
import {
  CheckCircle2,
  Clock,
  Send,
  Award,
  XCircle,
  AlertCircle,
  MinusCircle,
  FileText,
  Building2,
  FileSpreadsheet,
  Calendar,
  Paperclip,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import styles from "./MySubmissionsTab.module.css";

const MySubmissionsTab = ({ backendData, triggerToast }) => {
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  useEffect(() => {
    const loadReviews = async () => {
      if (!backendData?.college_user) return;
      try {
        const data = await fetchMentorReviewHistory(backendData.college_user);
        setReviews(data || []);
      } catch (err) {
        console.error("Failed to fetch mentor reviews:", err);
      } finally {
        setReviewsLoading(false);
      }
    };
    loadReviews();
  }, [backendData?.college_user]);
  // Calculate average completion percentages identical to CollegeFormsTab
  const profilePct = useMemo(() => {
    const status = backendData?.profile_status;
    if (status && status !== "draft" && status !== "not_started") {
      return 100;
    }
    if (backendData?.status && backendData?.status !== "draft" && backendData?.status !== "not_started") {
      return 100;
    }
    if (!backendData || !backendData.section_completion) return 0;
    const sections = [
      "basicInfo",
      "communication",
      "institutionalDetails",
      "statutoryRecognitions",
      "locationArea",
      "programmesOffered",
      "departments",
      "staffPositions",
      "staffQualifications",
      "studentAdmissions",
      "studentEnrollment",
    ];
    let total = 0;
    sections.forEach((s) => {
      total += backendData.section_completion[s]?.completionPercent || 0;
    });
    return Math.round(total / sections.length);
  }, [backendData]);

  const assessmentPct = useMemo(() => {
    const status = backendData?.assessment_status;
    if (status && status !== "draft" && status !== "not_started") {
      return 100;
    }
    if (backendData?.status && backendData?.status !== "draft" && backendData?.status !== "not_started") {
      return 100;
    }
    if (!backendData || !backendData.section_completion) return 0;
    const sections = [
      "selfAssessmentCriterion1",
      "selfAssessmentCriterion2",
      "selfAssessmentCriterion3",
      "selfAssessmentCriterion4",
      "selfAssessmentCriterion5",
      "selfAssessmentCriterion6",
      "selfAssessmentCriterion7",
    ];
    let total = 0;
    sections.forEach((s) => {
      total += backendData.section_completion[s]?.completionPercent || 0;
    });
    return Math.round(total / sections.length);
  }, [backendData]);

  const actionPlanPct = useMemo(() => {
    return backendData?.action_plan_completion || 0;
  }, [backendData]);

  // Status mapping
  const profileStatus = backendData?.profile_status || (profilePct > 0 ? "draft" : "not_started");
  const assessmentStatus = backendData?.assessment_status || (assessmentPct > 0 ? "draft" : "not_started");
  const actionPlanStatus = backendData?.action_plan_status || (actionPlanPct > 0 ? "draft" : "not_started");

  // Date helper
  const formatDate = (isoStr) => {
    if (!isoStr) return "N/A";
    try {
      const date = new Date(isoStr);
      if (isNaN(date.getTime())) return "N/A";
      return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return "N/A";
    }
  };

  // Status helpers for icons and labels
  const getStatusConfig = (status) => {
    switch (status) {
      case "approved":
        return {
          label: "Approved",
          icon: CheckCircle2,
          colorClass: styles.status_approved,
          cardColorClass: styles.cardStatus_approved,
          dotClass: styles.dot_approved,
        };
      case "submitted":
        return {
          label: "Submitted",
          icon: Send,
          colorClass: styles.status_submitted,
          cardColorClass: styles.cardStatus_submitted,
          dotClass: styles.dot_submitted,
        };
      case "under_review":
        return {
          label: "Under Review",
          icon: Clock,
          colorClass: styles.status_under_review,
          cardColorClass: styles.cardStatus_under_review,
          dotClass: styles.dot_under_review,
        };
      case "shortlisted":
        return {
          label: "Shortlisted",
          icon: Award,
          colorClass: styles.status_shortlisted,
          cardColorClass: styles.cardStatus_shortlisted,
          dotClass: styles.dot_shortlisted,
        };
      case "rejected":
        return {
          label: "Returned / Rejected",
          icon: XCircle,
          colorClass: styles.status_rejected,
          cardColorClass: styles.cardStatus_rejected,
          dotClass: styles.dot_rejected,
        };
      case "draft":
        return {
          label: "Draft",
          icon: AlertCircle,
          colorClass: styles.status_draft,
          cardColorClass: styles.cardStatus_draft,
          dotClass: styles.dot_draft,
        };
      default:
        return {
          label: "Not Started",
          icon: MinusCircle,
          colorClass: styles.status_not_started,
          cardColorClass: styles.cardStatus_not_started,
          dotClass: styles.status_not_started,
        };
    }
  };

  const overallStatus = backendData?.status || "draft";
  const overallConfig = getStatusConfig(overallStatus);
  const OverallIcon = overallConfig.icon;

  // Audit Logs (Timeline)
  const auditLogs = useMemo(() => {
    if (!backendData?.status_history || !Array.isArray(backendData.status_history)) {
      return [];
    }
    // Deep copy and reverse to show newest first
    return [...backendData.status_history].reverse();
  }, [backendData?.status_history]);

  return (
    <div className={styles.tabRoot}>
      {/* ── Overview Header Banner ── */}
      <header className={styles.headerCard}>
        <div className={styles.headerTop}>
          <div>
            <div className={styles.headerKicker}>
              <ShieldCheck size={14} />
              Accreditation Tracker · Active Cycle
            </div>
            <h2 className={styles.applicationId}>
              {backendData?.application_id || "MSC-APPLICATION-TRACKER"}
            </h2>
          </div>
          <div className={styles.badgeWrapper}>
            <div className={`${styles.overallStatusBadge} ${overallConfig.colorClass}`}>
              <OverallIcon size={14} />
              {overallConfig.label}
            </div>
          </div>
        </div>

        <div className={styles.headerGrid}>
          <div className={styles.metaItem}>
            <div className={styles.metaIcon}>
              <Calendar size={18} />
            </div>
            <div className={styles.metaContent}>
              <span className={styles.metaLabel}>Last Action Date</span>
              <span className={styles.metaValue}>
                {formatDate(backendData?.last_updated || backendData?.updated_at)}
              </span>
            </div>
          </div>

          <div className={styles.metaItem}>
            <div className={styles.metaIcon}>
              <Paperclip size={18} />
            </div>
            <div className={styles.metaContent}>
              <span className={styles.metaLabel}>Supporting Documents</span>
              <span className={styles.metaValue}>
                {backendData?.documents_uploaded ?? 0} of {backendData?.documents_total ?? 7} uploaded
              </span>
            </div>
          </div>

          <div className={styles.metaItem}>
            <div className={styles.metaIcon}>
              <FileText size={18} />
            </div>
            <div className={styles.metaContent}>
              <span className={styles.metaLabel}>Academic Cycle</span>
              <span className={styles.metaValue}>
                {backendData?.academic_year || "AY 2026–27"}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* ── Three Side-by-Side Cards ── */}
      <section className={styles.cardsGrid}>
        {/* Card 1: College Profile */}
        <div className={styles.formCard}>
          <div
            className={styles.formCardAccent}
            style={{ background: "linear-gradient(90deg, #3b82f6, #60a5fa)" }}
          />
          <div className={styles.cardHeader}>
            <div
              className={styles.iconWrapper}
              style={{ background: "rgba(59, 130, 246, 0.08)", color: "#3b82f6" }}
            >
              <Building2 size={20} />
            </div>
            <div className={styles.cardMeta}>
              <span className={styles.annexureBadge}>Annexure I</span>
              <span className={`${styles.cardStatusBadge} ${getStatusConfig(profileStatus).cardColorClass}`}>
                {getStatusConfig(profileStatus).label}
              </span>
            </div>
          </div>

          <div className={styles.cardBody}>
            <h4 className={styles.cardTitle}>Institutional Profile</h4>
            <p className={styles.cardDesc}>
              College infrastructure, statutory recognition certificates, faculty positions, student admissions, and institutional metrics.
            </p>
          </div>

          <div className={styles.progressSection}>
            <div className={styles.progressText}>
              <span>Completion Progress</span>
              <span className={`${styles.progressPercent} ${styles.percentBlue}`}>{profilePct}%</span>
            </div>
            <div className={styles.progressBar}>
              <div
                className={styles.progressFill}
                style={{
                  width: `${profilePct}%`,
                  background: "linear-gradient(90deg, #3b82f6, #60a5fa)",
                }}
              />
            </div>
          </div>
        </div>

        {/* Card 2: Self-Assessment */}
        <div className={styles.formCard}>
          <div
            className={styles.formCardAccent}
            style={{ background: "linear-gradient(90deg, #f97316, #fb923c)" }}
          />
          <div className={styles.cardHeader}>
            <div
              className={styles.iconWrapper}
              style={{ background: "rgba(249, 115, 22, 0.08)", color: "#f97316" }}
            >
              <FileSpreadsheet size={20} />
            </div>
            <div className={styles.cardMeta}>
              <span className={styles.annexureBadge}>Annexure II</span>
              <span className={`${styles.cardStatusBadge} ${getStatusConfig(assessmentStatus).cardColorClass}`}>
                {getStatusConfig(assessmentStatus).label}
              </span>
            </div>
          </div>

          <div className={styles.cardBody}>
            <h4 className={styles.cardTitle}>Self-Assessment Sheet</h4>
            <p className={styles.cardDesc}>
              Quality indexes mapping for all 50 parameters across the seven critical NAAC assessment frameworks.
            </p>
          </div>

          <div className={styles.progressSection}>
            <div className={styles.progressText}>
              <span>Completion Progress</span>
              <span className={`${styles.progressPercent} ${styles.percentOrange}`}>{assessmentPct}%</span>
            </div>
            <div className={styles.progressBar}>
              <div
                className={styles.progressFill}
                style={{
                  width: `${assessmentPct}%`,
                  background: "linear-gradient(90deg, #f97316, #fb923c)",
                }}
              />
            </div>
          </div>
        </div>

        {/* Card 3: Annual Action Plan */}
        <div className={styles.formCard}>
          <div
            className={styles.formCardAccent}
            style={{ background: "linear-gradient(90deg, #10b981, #34d399)" }}
          />
          <div className={styles.cardHeader}>
            <div
              className={styles.iconWrapper}
              style={{ background: "rgba(16, 185, 129, 0.08)", color: "#10b981" }}
            >
              <FileText size={20} />
            </div>
            <div className={styles.cardMeta}>
              <span className={styles.annexureBadge}>Annexure III</span>
              <span className={`${styles.cardStatusBadge} ${getStatusConfig(actionPlanStatus).cardColorClass}`}>
                {getStatusConfig(actionPlanStatus).label}
              </span>
            </div>
          </div>

          <div className={styles.cardBody}>
            <h4 className={styles.cardTitle}>Annual Action Plan</h4>
            <p className={styles.cardDesc}>
              Baseline metrics alongside Year 1, Year 2, and Year 3 targets across 26 crucial index points.
            </p>
          </div>

          <div className={styles.progressSection}>
            <div className={styles.progressText}>
              <span>Completion Progress</span>
              <span className={`${styles.progressPercent} ${styles.percentGreen}`}>{actionPlanPct}%</span>
            </div>
            <div className={styles.progressBar}>
              <div
                className={styles.progressFill}
                style={{
                  width: `${actionPlanPct}%`,
                  background: "linear-gradient(90deg, #10b981, #34d399)",
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── Mentor Reviews & Observations ── */}
      <section className={styles.timelineSection} style={{ marginTop: "24px" }}>
        <h3 className={styles.timelineTitle}>Mentor Evaluation & Remarks</h3>
        <p className={styles.timelineDesc}>
          Detailed feedback, observations, recommendations, and ratings provided by your assigned mentor.
        </p>

        {reviewsLoading ? (
          <div style={{ padding: "20px", textAlign: "center", color: "#64748b" }}>Loading mentor feedback...</div>
        ) : reviews.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "40px 20px",
              color: "#94a3b8",
              background: "#f8fafc",
              borderRadius: "8px",
              border: "1px dashed #cbd5e1",
            }}
          >
            <p style={{ margin: 0, fontSize: "14px", fontWeight: 500 }}>
              No mentor evaluations submitted yet.
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {reviews.map((rev) => (
              <div key={rev.id} style={{
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "12px",
                padding: "20px",
                boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)"
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                  <div>
                    <h4 style={{ margin: 0, fontSize: "15px", fontWeight: 600, color: "#1e293b" }}>
                      Feedback from {rev.mentor_name}
                    </h4>
                    <span style={{ fontSize: "12px", color: "#64748b" }}>{rev.mentor_email}</span>
                  </div>
                  {rev.overall_rating && (
                    <div style={{ display: "flex", alignItems: "center", gap: "4px", background: "#fff7ed", padding: "4px 10px", borderRadius: "20px", border: "1px solid #ffedd5" }}>
                      <span style={{ fontSize: "13px", fontWeight: 700, color: "#ea580c" }}>{rev.overall_rating} / 5</span>
                    </div>
                  )}
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <span style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "4px" }}>
                    Overall Observations
                  </span>
                  <p style={{ margin: 0, fontSize: "14px", color: "#334155", lineHeight: "1.5" }}>
                    {rev.overall_observations || "No observations written."}
                  </p>
                </div>

                {rev.recommendations && (
                  <div style={{ marginBottom: "12px", padding: "12px", background: "#f8fafc", borderRadius: "8px", borderLeft: "4px solid #3b82f6" }}>
                    <span style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "4px" }}>
                      Recommendations for Improvement
                    </span>
                    <p style={{ margin: 0, fontSize: "13px", color: "#334155", lineHeight: "1.5" }}>
                      {rev.recommendations}
                    </p>
                  </div>
                )}

                {rev.section_feedback && Object.keys(rev.section_feedback).length > 0 && (
                  <div>
                    <span style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "6px" }}>
                      Section-Level Feedback
                    </span>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "10px" }}>
                      {Object.entries(rev.section_feedback).map(([section, feed]) => {
                        const labels = {
                          annexure_1: "Institutional Profile (Annexure I)",
                          annexure_2: "Self-Assessment (Annexure II)",
                          action_plan: "Action Plan (Annexure III)",
                          documents: "Supporting Documents",
                        };
                        return feed?.comments ? (
                          <div key={section} style={{ background: "#f8fafc", padding: "8px 12px", borderRadius: "6px", border: "1px solid #e2e8f0" }}>
                            <span style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "#64748b" }}>
                              {labels[section] || section}
                            </span>
                            <span style={{ fontSize: "13px", color: "#334155" }}>{feed.comments}</span>
                          </div>
                        ) : null;
                      })}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── Auditing Decision Log Timeline ── */}
      <section className={styles.timelineSection}>
        <h3 className={styles.timelineTitle}>Review & Decision Timeline</h3>
        <p className={styles.timelineDesc}>
          Official chronological trail of application submission status changes, reviewer remarks, and committee decisions.
        </p>

        {auditLogs.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "40px 20px",
              color: "#94a3b8",
              background: "#f8fafc",
              borderRadius: "8px",
              border: "1px dashed #cbd5e1",
            }}
          >
            <Clock size={36} style={{ marginBottom: "12px", opacity: 0.5 }} />
            <p style={{ margin: 0, fontSize: "14px", fontWeight: 500 }}>
              No history logs available yet.
            </p>
          </div>
        ) : (
          <div className={styles.timelineContainer}>
            {auditLogs.map((log, idx) => {
              const statusCfg = getStatusConfig(log.status);
              const LogIcon = statusCfg.icon;

              // Customize container classes depending on status to highlight approvals/rejections
              let itemHighlightClass = "";
              if (log.status === "approved") {
                itemHighlightClass = styles.timelineItemApproved;
              } else if (log.status === "rejected") {
                itemHighlightClass = styles.timelineItemRejected;
              } else if (log.status === "under_review") {
                itemHighlightClass = styles.timelineItemUnderReview;
              }

              // Determine author designation
              const actorDesignation =
                log.status === "draft"
                  ? "College Principal"
                  : log.status === "submitted"
                  ? "College Principal"
                  : "HSHEC Committee Admin";

              return (
                <div
                  key={idx}
                  className={`${styles.timelineItem} ${itemHighlightClass}`}
                >
                  <div className={`${styles.timelineDot} ${statusCfg.dotClass}`}>
                    <LogIcon size={12} />
                  </div>

                  <div className={styles.timelineHeader}>
                    <div className={styles.timelineMeta}>
                      <span className={styles.timelineStatus}>
                        {statusCfg.label}
                      </span>
                      <span className={styles.timelineActor}>
                        {actorDesignation}
                      </span>
                    </div>
                    <span className={styles.timelineTime}>
                      {formatDate(log.changed_at)}
                    </span>
                  </div>

                  {log.remarks && (
                    <blockquote className={styles.timelineRemarks}>
                      "{log.remarks}"
                    </blockquote>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default MySubmissionsTab;
