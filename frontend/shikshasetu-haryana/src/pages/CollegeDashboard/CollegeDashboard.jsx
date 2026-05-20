import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  FileText, Upload, ClipboardCheck, Send, CheckCircle2,
  Search, Shield, Clock, Calendar, Download, Phone, Mail,
  Building2, FolderOpen, ChevronRight, AlertCircle, Check, X,
} from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { principalSidebarItems } from "../../data/mockSchemeData";
import { fetchDashboardData, submitApplication } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import styles from "./CollegeDashboard.module.css";

/* ── Constants ── */
const STATUS_MAP = {
  draft:        { label: "Draft",        cls: "statusDraft",       color: "#6b7280" },
  submitted:    { label: "Submitted",    cls: "statusSubmitted",   color: "#3b82f6" },
  under_review: { label: "Under Review", cls: "statusUnderReview", color: "#f59e0b" },
  shortlisted:  { label: "Shortlisted",  cls: "statusShortlisted", color: "#8b5cf6" },
  approved:     { label: "Approved",     cls: "statusApproved",    color: "#22c55e" },
  rejected:     { label: "Rejected",     cls: "statusRejected",    color: "#ef4444" },
};

const ANNEXURE_I_SECTIONS = [
  { key: "basicInfo",             label: "Basic Information" },
  { key: "communication",        label: "Communication Details" },
  { key: "institutionalDetails", label: "Institutional Details" },
  { key: "statutoryRecognitions",label: "Statutory Recognitions" },
  { key: "locationArea",         label: "Location & Area" },
  { key: "programmesOffered",    label: "Programmes Offered" },
  { key: "departments",          label: "Departments" },
  { key: "staffPositions",       label: "Staff Positions" },
  { key: "staffQualifications",  label: "Staff Qualifications" },
  { key: "studentAdmissions",    label: "Student Admissions" },
  { key: "studentEnrollment",    label: "Student Enrollment" },
];

const ANNEXURE_II_SECTIONS = [
  { key: "selfAssessmentCriterion1", label: "Criterion 1: Curricular" },
  { key: "selfAssessmentCriterion2", label: "Criterion 2: Teaching" },
  { key: "selfAssessmentCriterion3", label: "Criterion 3: Research" },
  { key: "selfAssessmentCriterion4", label: "Criterion 4: Infrastructure" },
  { key: "selfAssessmentCriterion5", label: "Criterion 5: Student Support" },
  { key: "selfAssessmentCriterion6", label: "Criterion 6: Governance" },
  { key: "selfAssessmentCriterion7", label: "Criterion 7: Values" },
];

const DOC_TYPES = [
  { key: "ability_enhancement", label: "Ability Enhancement" },
  { key: "vision_mission",     label: "Vision & Mission" },
  { key: "ncc_list",           label: "NCC Activities" },
  { key: "nss_list",           label: "NSS Activities" },
  { key: "infrastructure_list",label: "Infrastructure" },
  { key: "affiliation_letter", label: "Affiliation Letter" },
  { key: "naac_certificate",   label: "NAAC Certificate" },
];

const TRACKER_STEPS = [
  { label: "Fill Application", icon: FileText },
  { label: "Upload Docs",      icon: Upload },
  { label: "Submit",            icon: Send },
  { label: "Under Review",     icon: Search },
  { label: "Decision",          icon: Shield },
];

/* ── Helpers ── */
function getDotClass(pct) {
  if (pct <= 0)  return styles.dotRed;
  if (pct < 50)  return styles.dotAmber;
  if (pct < 100) return styles.dotBlue;
  return styles.dotGreen;
}

function getTrackerState(appData) {
  const s = appData?.status || "draft";
  const oc = appData?.overall_completion || 0;
  const docsUploaded = appData?.documents_uploaded || 0;
  const formsDone = oc >= 60; // Annexure I + II forms partially done
  const docsDone = docsUploaded >= 7;

  if (s === "approved" || s === "rejected") return 5;
  if (s === "under_review" || s === "shortlisted") return 4;
  if (s === "submitted") return 3;
  if (docsDone) return 2;
  if (formsDone) return 1;
  return 0;
}

function formatDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleString("en-IN", { day:"numeric", month:"short", year:"numeric", hour:"2-digit", minute:"2-digit" });
}

function timeAgo(iso) {
  if (!iso) return "";
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

/* ── Circular Progress Ring ── */
function ProgressRing({ percent, size = 130 }) {
  const r = (size - 12) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (percent / 100) * circ;
  return (
    <div className={styles.completionRing} style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`}>
        <circle className={styles.ringTrack} cx={size/2} cy={size/2} r={r} />
        <circle className={styles.ringFill} cx={size/2} cy={size/2} r={r}
          strokeDasharray={circ} strokeDashoffset={offset} />
      </svg>
      <span className={styles.ringPercent}>{percent}%</span>
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   Main Component
   ══════════════════════════════════════════════════════ */
const CollegeDashboard = () => {
  const { user } = useAuth();
  const collegeCode = user?.college?.code || "unknown";
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [declChecked, setDeclChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const result = await fetchDashboardData();
      setData(result);
      setError(null);
    } catch (err) {
      setError(err.message || "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 60000);
    return () => clearInterval(interval);
  }, [loadData]);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const result = await submitApplication(true);
      setData(result);
      setSubmitSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout sidebarItems={principalSidebarItems} sidebarTitle="College Portal" topbarTitle="Loading..." topbarMode="college">
        <div className={styles.skeleton}>
          <div className={styles.skeletonBar} />
          <div className={styles.skeletonBar} style={{ height: 80 }} />
          <div className={styles.skeletonRow}>
            <div className={styles.skeletonCard} />
            <div className={styles.skeletonCard} />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const sc = data?.section_completion || {};
  const statusConf = STATUS_MAP[data?.status] || STATUS_MAP.draft;
  const isDraft = data?.status === "draft";
  const trackerStep = getTrackerState(data);
  const docsUploaded = data?.documents_uploaded || 0;
  const docTypesUploaded = data?.document_types_uploaded || [];

  const incompleteSections = [...ANNEXURE_I_SECTIONS, ...ANNEXURE_II_SECTIONS, { key: "documents", label: "Documents" }]
    .filter(s => {
      const d = sc[s.key] || {};
      return !d.isComplete;
    });

  return (
    <DashboardLayout sidebarItems={principalSidebarItems} sidebarTitle="College Portal" topbarTitle={data?.college_name || "Dashboard"} topbarMode="college">
      {error && <div className={styles.errorBanner}><AlertCircle size={16} /> {error}</div>}

      {/* ── SECTION 1: Welcome Banner ── */}
      <section className={styles.welcomeBanner}>
        <div className={styles.welcomeContent}>
          <p className={styles.welcomeKicker}>Model Sanskiti College Scheme</p>
          <h1 className={styles.welcomeTitle}>Welcome, {data?.principal_name || "Principal"}</h1>
          <p className={styles.welcomeCollege}>{data?.college_name}</p>
          {data?.aishe_code && <p className={styles.welcomeAishe}>AISHE: {data.aishe_code}</p>}
        </div>
        <div className={styles.welcomeMeta}>
          <span className={`${styles.statusBadge} ${styles[statusConf.cls]}`}>{statusConf.label}</span>
          <span className={styles.lastSaved}>Last saved {timeAgo(data?.last_updated)}</span>
        </div>
      </section>

      {/* ── SECTION 2: Status Step Tracker ── */}
      <section className={styles.trackerCard}>
        <h2 className={styles.sectionTitle}>Application Status</h2>
        <div className={styles.trackerSteps}>
          {TRACKER_STEPS.map((step, i) => {
            const Icon = step.icon;
            let cls = "";
            if (i < trackerStep) cls = "stepDone";
            else if (i === trackerStep) cls = "stepActive";
            return (
              <div key={i} className={`${styles.trackerStep} ${cls ? styles[cls] : ""}`}>
                <div className={styles.stepCircle}><Icon size={16} /></div>
                <span className={styles.stepName}>{step.label}</span>
                <span className={styles.stepStatus}>
                  {i < trackerStep ? "Complete" : i === trackerStep ? "In Progress" : "Pending"}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── SECTION 3: Overall Completion ── */}
      <section className={styles.completionCard}>
        <div className={styles.ringWrapper}>
          <ProgressRing percent={data?.overall_completion || 0} />
          <span className={styles.ringLabel}>Overall Completion</span>
        </div>
        <div className={styles.pillColumns}>
          {[...ANNEXURE_I_SECTIONS, ...ANNEXURE_II_SECTIONS, { key: "documents", label: "Document Uploads" }].map(s => {
            const d = sc[s.key] || {};
            const pct = d.completionPercent || 0;
            return (
              <div key={s.key} className={styles.sectionPill}>
                <span>{s.label}</span>
                <span className={styles.pillPercent}>{pct}%</span>
                <span className={`${styles.pillDot} ${getDotClass(pct)}`} />
              </div>
            );
          })}
        </div>
      </section>

      {/* ── SECTION 4: Quick Action Cards ── */}
      <div className={styles.actionsGrid}>
        {/* Card 1: College Profile */}
        <div className={styles.actionCard}>
          <div className={styles.actionCardHeader}>
            <div className={styles.actionCardIcon}><Building2 size={18} /></div>
            <span className={styles.actionCardTitle}>College Profile (Annexure I)</span>
          </div>
          <div className={styles.miniBar}><div className={styles.miniBarFill} style={{ width: `${sc.basicInfo?.completionPercent || 0}%` }} /></div>
          <Link to={`/institutions/${collegeCode}/profile`} className={`${styles.actionBtn} ${isDraft ? styles.btnPrimary : styles.btnSecondary}`}>
            {isDraft ? "Continue Filling" : "View Profile"} <ChevronRight size={16} />
          </Link>
        </div>

        {/* Card 2: Self Assessment */}
        <div className={styles.actionCard}>
          <div className={styles.actionCardHeader}>
            <div className={styles.actionCardIcon}><ClipboardCheck size={18} /></div>
            <span className={styles.actionCardTitle}>Self Assessment (Annexure II)</span>
          </div>
          <div className={styles.criterionList}>
            {ANNEXURE_II_SECTIONS.map(c => {
              const pct = sc[c.key]?.completionPercent || 0;
              return (
                <div key={c.key} className={styles.criterionItem}>
                  <span className={`${styles.criterionDot} ${getDotClass(pct)}`} />
                  <span>{c.label.replace("Criterion ", "C")}</span>
                </div>
              );
            })}
          </div>
          <Link to={`/institutions/${collegeCode}/self-assessment`} className={`${styles.actionBtn} ${isDraft ? styles.btnPrimary : styles.btnSecondary}`}>
            {isDraft ? "Continue Filling" : "View Assessment"} <ChevronRight size={16} />
          </Link>
        </div>

        {/* Card 3: Documents */}
        <div className={styles.actionCard}>
          <div className={styles.actionCardHeader}>
            <div className={styles.actionCardIcon}><FolderOpen size={18} /></div>
            <span className={styles.actionCardTitle}>Document Uploads</span>
            <span className={`${styles.actionCardStatus} ${docsUploaded >= 7 ? styles.statusComplete : styles.statusIncomplete}`}>
              {docsUploaded}/7
            </span>
          </div>
          <div className={styles.docPills}>
            {DOC_TYPES.map(dt => (
              <span key={dt.key} className={`${styles.docPill} ${docTypesUploaded.includes(dt.key) ? styles.docPillDone : styles.docPillPending}`}>
                {docTypesUploaded.includes(dt.key) ? <Check size={10} /> : <X size={10} />}
                {dt.label}
              </span>
            ))}
          </div>
          <Link to={`/institutions/${collegeCode}/forms`} className={`${styles.actionBtn} ${isDraft ? styles.btnPrimary : styles.btnSecondary}`}>
            {isDraft ? "Manage Documents" : "View Documents"} <ChevronRight size={16} />
          </Link>
        </div>

        {/* Card 4: Submit */}
        <div className={`${styles.actionCard} ${
          !isDraft ? styles.submitDone : data?.can_submit ? styles.submitReady : styles.submitIncomplete
        }`}>
          <div className={styles.actionCardHeader}>
            <div className={styles.actionCardIcon}><Send size={18} /></div>
            <span className={styles.actionCardTitle}>
              {!isDraft ? "Application Submitted" : data?.can_submit ? "Ready to Submit!" : "Submit Application"}
            </span>
          </div>
          {!isDraft ? (
            <div className={styles.submittedInfo}>
              <strong>✓ Submitted Successfully</strong>
              Submitted on {formatDate(data?.submitted_at)}<br />
              Application ID: <span style={{ fontFamily: "monospace" }}>{data?.application_id}</span>
            </div>
          ) : data?.can_submit ? (
            <>
              <p className={styles.submitMessage}>All sections complete. Review and submit your application.</p>
              <button className={`${styles.actionBtn} ${styles.btnSuccess}`} onClick={() => setShowModal(true)}>
                Submit Application <Send size={16} />
              </button>
            </>
          ) : (
            <>
              <p className={styles.submitMessage}>{incompleteSections.length} section(s) still incomplete.</p>
              <ul className={styles.incompleteList}>
                {incompleteSections.slice(0, 4).map(s => <li key={s.key}>{s.label}</li>)}
                {incompleteSections.length > 4 && <li>+{incompleteSections.length - 4} more...</li>}
              </ul>
              <button className={`${styles.actionBtn} ${styles.btnDisabled}`} disabled>Submit Application</button>
            </>
          )}
        </div>
      </div>

      {/* ── SECTION 5 + 6: Timeline + Notices ── */}
      <div className={styles.bottomGrid}>
        <div className={styles.timelineCard}>
          <h2 className={styles.sectionTitle}>Application Timeline</h2>
          <div className={styles.timelineList}>
            {(data?.status_history || []).slice().reverse().map((entry, i) => {
              const sc2 = STATUS_MAP[entry.status] || STATUS_MAP.draft;
              return (
                <div key={i} className={styles.timelineItem}>
                  <span className={`${styles.timelineDot} ${i === 0 ? styles.dotPulsing : ""}`} style={{ background: sc2.color }} />
                  <div className={styles.timelineBody}>
                    <span className={styles.timelineStatus}>{sc2.label}</span>
                    {entry.remarks && <p className={styles.timelineRemarks}>{entry.remarks}</p>}
                    <span className={styles.timelineDate}>{formatDate(entry.changed_at)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className={styles.noticeCard}>
          <h2 className={styles.sectionTitle}>Important Notices</h2>
          <div className={styles.noticeList}>
            <div className={styles.noticeItem}>
              <span className={styles.noticeIcon}><Calendar size={16} /></span>
              <div><p className={styles.noticeTitle}>Last Date to Apply</p><p className={styles.noticeDetail}>30th June, 2026</p></div>
            </div>
            <div className={styles.noticeItem}>
              <span className={styles.noticeIcon}><AlertCircle size={16} /></span>
              <div><p className={styles.noticeTitle}>Important</p><p className={styles.noticeDetail}>Ensure all documents are uploaded before submitting</p></div>
            </div>
            <div className={styles.noticeItem}>
              <span className={styles.noticeIcon}><Mail size={16} /></span>
              <div><p className={styles.noticeTitle}>Contact</p><p className={styles.noticeDetail}>gcbhiwani@gmail.com</p></div>
            </div>
            <div className={styles.noticeItem}>
              <span className={styles.noticeIcon}><Phone size={16} /></span>
              <div><p className={styles.noticeTitle}>Helpline</p><p className={styles.noticeDetail}>01664-242418</p></div>
            </div>
            <div className={styles.noticeItem}>
              <span className={styles.noticeIcon}><Download size={16} /></span>
              <div><p className={styles.noticeTitle}>Scheme Guidelines</p><p className={styles.noticeDetail}>Download Model Sanskiti College Scheme Guidelines (PDF)</p></div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Submit Modal ── */}
      {showModal && (
        <div className={styles.modalOverlay} onClick={() => !submitting && setShowModal(false)}>
          <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
            {submitSuccess ? (
              <div className={styles.successScreen}>
                <CheckCircle2 size={64} className={styles.successIcon} />
                <h2 className={styles.successTitle}>Application Submitted Successfully!</h2>
                <p className={styles.successDetail}>
                  Your application has been submitted for review.<br />
                  Submitted on {formatDate(data?.submitted_at)}
                </p>
                <span className={styles.successId}>{data?.application_id}</span>
                <br /><br />
                <button className={`${styles.actionBtn} ${styles.btnSecondary}`} onClick={() => { setShowModal(false); loadData(); }}>
                  Back to Dashboard
                </button>
              </div>
            ) : (
              <>
                <h2 className={styles.modalTitle}>Review Before Submitting</h2>
                <div className={styles.summaryGrid}>
                  <div className={styles.summaryItem}><div className={styles.summaryLabel}>College</div><div className={styles.summaryValue}>{data?.college_name}</div></div>
                  <div className={styles.summaryItem}><div className={styles.summaryLabel}>Completion</div><div className={styles.summaryValue}>{data?.overall_completion}%</div></div>
                  <div className={styles.summaryItem}><div className={styles.summaryLabel}>Documents</div><div className={styles.summaryValue}>{docsUploaded}/7</div></div>
                  <div className={styles.summaryItem}><div className={styles.summaryLabel}>Application ID</div><div className={styles.summaryValue} style={{ fontSize: "0.8rem", fontFamily: "monospace" }}>{data?.application_id}</div></div>
                </div>
                <div className={styles.declarationBox}>
                  <label className={styles.declarationLabel}>
                    <input type="checkbox" checked={declChecked} onChange={e => setDeclChecked(e.target.checked)} />
                    <span>
                      I, <strong>{data?.principal_name}</strong>, hereby declare that all information provided
                      in this application is true and correct to the best of my knowledge. I understand that
                      any false information may lead to rejection of this application.
                    </span>
                  </label>
                </div>
                <div className={styles.modalActions}>
                  <button className={styles.btnCancel} onClick={() => setShowModal(false)} disabled={submitting}>Cancel</button>
                  <button className={styles.btnSubmitFinal} onClick={handleSubmit} disabled={!declChecked || submitting}>
                    {submitting ? "Submitting..." : "Submit Application"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default CollegeDashboard;
