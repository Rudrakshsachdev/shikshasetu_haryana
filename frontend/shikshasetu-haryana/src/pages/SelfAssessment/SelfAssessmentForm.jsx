import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  AlertCircle,
  Save,
  Send,
  ChevronRight,
  BookOpen,
  Users,
  Lightbulb,
  Building,
  HeartHandshake,
  Shield,
  Globe,
  FileUp,
} from "lucide-react";

import CriterionTab1 from "./tabs/CriterionTab1";
import CriterionTab2 from "./tabs/CriterionTab2";
import CriterionTab3 from "./tabs/CriterionTab3";
import CriterionTab4 from "./tabs/CriterionTab4";
import CriterionTab5 from "./tabs/CriterionTab5";
import CriterionTab6 from "./tabs/CriterionTab6";
import CriterionTab7 from "./tabs/CriterionTab7";
import SupportingDocumentsTab from "./tabs/SupportingDocumentsTab";
import { calculateRealtimeScores } from "./utils/scoring";


import DashboardLayout from "../../layouts/DashboardLayout";
import Toast from "../../components/Toast/Toast";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import styles from "./SelfAssessmentForm.module.css";
import { useAuth } from "../../context/AuthContext";

import {
  getSelfAssessment,
  saveSelfAssessment,
  updateSelfAssessment,
  submitSelfAssessment,
} from "../../services/api";

const TABS = [
  {
    id: "c1",
    label: "Criterion 1: Curricular & NEP",
    icon: BookOpen,
    criteria: [1, 2, 3, 4],
  },
  {
    id: "c2",
    label: "Criterion 2: Teaching-Learning",
    icon: Users,
    criteria: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
  },
  {
    id: "c3",
    label: "Criterion 3: Research Innovation",
    icon: Lightbulb,
    criteria: [15, 16, 17, 18, 19, 20, 21, 22],
  },
  {
    id: "c4",
    label: "Criterion 4: Infrastructure",
    icon: Building,
    criteria: [23, 24, 25, 26, 27, 28, 29, 30],
  },
  {
    id: "c5",
    label: "Criterion 5: Student Support",
    icon: HeartHandshake,
    criteria: [31, 32, 33, 34, 35, 36, 37, 38, 39],
  },
  {
    id: "c6",
    label: "Criterion 6: Governance",
    icon: Shield,
    criteria: [40, 41, 42, 43, 44, 45, 46, 47],
  },
  {
    id: "c7",
    label: "Criterion 7: Values & Practices",
    icon: Globe,
    criteria: [48, 49, 50],
  },
  {
    id: "documents",
    label: "Supporting Documents",
    icon: FileUp,
    criteria: [],
  },
];

const SelfAssessmentForm = ({ readOnly: defaultReadOnly = false }) => {
  const { id, institutionCode } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Redirect principal to the new integrated high-fidelity dashboard forms view
  useEffect(() => {
    if (user?.role === "principal") {
      const code = institutionCode || user?.college?.code || "C-24018";
      const base = window.location.pathname.includes("/institution/")
        ? "institution"
        : "institutions";
      navigate(
        `/${base}/${code}/dashboard/forms/self-assessment/new`,
        { replace: true },
      );
    }
  }, [user, navigate, institutionCode]);

  const [activeTab, setActiveTab] = useState(0);
  const [data, setData] = useState({ criteria_data: {} });
  const [assessmentId, setAssessmentId] = useState(null);
  const [status, setStatus] = useState("draft");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [savedTabs, setSavedTabs] = useState(new Set());
  const [readOnly, setReadOnly] = useState(defaultReadOnly);

  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const autoSaveTimerRef = useRef(null);

  // Simple evaluation: a tab is "completed" if at least one criterion has some data
  // In a real app, you'd check every required field
  const evaluateCompletedTabs = (criteriaData) => {
    const completed = new Set();
    if (!criteriaData || Object.keys(criteriaData).length === 0)
      return completed;

    TABS.forEach((tab, index) => {
      let hasData = false;
      for (const cNum of tab.criteria) {
        const key = `c${cNum}`;
        const val = criteriaData[key];
        if (val !== undefined && val !== null && val !== "") {
          if (typeof val === "object") {
            const hasSubData = Object.values(val).some(
              (v) => v !== undefined && v !== null && v !== ""
            );
            if (hasSubData) {
              hasData = true;
              break;
            }
          } else {
            hasData = true;
            break;
          }
        }
      }
      if (hasData) {
        completed.add(index);
      }
    });

    // Handle documents tab completion
    if (criteriaData._last_doc_update) {
      completed.add(7);
    }

    return completed;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const res = await getSelfAssessment(id);

        if (res.data) {
          setData(res.data);
          setAssessmentId(res.data.id);
          setStatus(res.data.status);

          if (res.data.status === "submitted") {
            setReadOnly(true);
            setSavedTabs(new Set(TABS.map((_, i) => i)));
          } else {
            setSavedTabs(evaluateCompletedTabs(res.data.criteria_data));
          }
        }
      } catch (err) {
        if (err.status !== 404) {
          showToast(err.message || "Failed to load self-assessment", "error");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id]);

  useEffect(() => {
    if (readOnly) return;

    autoSaveTimerRef.current = setInterval(() => {
      handleSave(true);
    }, 60000);

    return () => clearInterval(autoSaveTimerRef.current);
  }, [data, readOnly, assessmentId]);

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
  };

  const handleSave = async (isAutoSave = false) => {
    if (readOnly) return;

    try {
      if (!isAutoSave) setIsSaving(true);

      let res;
      if (assessmentId) {
        res = await updateSelfAssessment(assessmentId, data);
      } else {
        res = await saveSelfAssessment(data);
        setAssessmentId(res.data.id);
      }

      setSavedTabs(evaluateCompletedTabs(data.criteria_data));

      if (!isAutoSave) {
        showToast("Draft saved successfully");
      } else {
        showToast("Auto-saved draft", "success");
      }
    } catch (err) {
      showToast(err.message || "Failed to save draft", "error");
    } finally {
      if (!isAutoSave) setIsSaving(false);
    }
  };

  const handleSubmit = async () => {
    try {
      setIsSaving(true);

      // Save current progress before final submission
      let currentAssessmentId = assessmentId;
      if (currentAssessmentId) {
        await updateSelfAssessment(currentAssessmentId, data);
      } else {
        const res = await saveSelfAssessment(data);
        currentAssessmentId = res.data.id;
        setAssessmentId(currentAssessmentId);
      }

      await submitSelfAssessment(currentAssessmentId);
      setStatus("submitted");
      setReadOnly(true);
      setSavedTabs(new Set(TABS.map((_, i) => i)));
      setShowConfirmModal(false);
      showToast("Self-Assessment submitted successfully!");
    } catch (err) {
      showToast(err.message || "Failed to submit", "error");
      setShowConfirmModal(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCriteriaChange = (updatedCriteria) => {
    setData((prev) => ({ ...prev, criteria_data: updatedCriteria }));
  };

  const renderTabContent = () => {
    const props = {
      data: data.criteria_data || {},
      onChange: handleCriteriaChange,
      readOnly,
      scores,
    };

    switch (activeTab) {
      case 0:
        return <CriterionTab1 {...props} />;
      case 1:
        return <CriterionTab2 {...props} />;
      case 2:
        return <CriterionTab3 {...props} />;
      case 3:
        return <CriterionTab4 {...props} />;
      case 4:
        return <CriterionTab5 {...props} />;
      case 5:
        return <CriterionTab6 {...props} />;
      case 6:
        return <CriterionTab7 {...props} />;
      case 7:
        return <SupportingDocumentsTab {...props} />;
      default:
        return null;
    }
  };

  const scores = calculateRealtimeScores(data.criteria_data || {});
  const completionPercent = Math.round((savedTabs.size / TABS.length) * 100);
  const canSubmit =
    savedTabs.size === TABS.length && activeTab === TABS.length - 1;

  if (isLoading) {
    return <div className={styles.loader}>Loading...</div>;
  }

  const sidebarItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      path:
        user?.role === "principal"
          ? "/college/dashboard"
          : `/${user?.role}/dashboard`,
      icon: "LayoutDashboard",
    },
    { id: "assessment", label: "Self Assessment", path: "#", icon: "FileText" },
  ];

  return (
    <DashboardLayout
      sidebarItems={sidebarItems}
      sidebarTitle={
        user?.role === "principal" ? "Institution Portal" : "Admin Portal"
      }
      topbarTitle="Institution Self-Assessment (Annexure II)"
      topbarMode={user?.role === "principal" ? "college" : "admin"}
    >
      <div className={styles.pageContainer}>
        {readOnly && (
          <div className={styles.readOnlyBanner}>
            <AlertCircle size={20} />
            <span>
              {status === "submitted"
                ? "This assessment has been submitted and is currently in Read-Only mode."
                : "You are viewing this assessment in Read-Only mode."}
            </span>
          </div>
        )}

        <div className={styles.progressContainer}>
          <div className={styles.progressHeader}>
            <div>
              <span className={styles.progressTitle}>
                Form Completion Progress
              </span>
              {data.application_id && (
                <div className={styles.appId}>ID: {data.application_id}</div>
              )}
            </div>
            <span className={styles.progressPercent}>{completionPercent}%</span>
          </div>
          <div className={styles.progressBar}>
            <div
              className={styles.progressFill}
              style={{ width: `${completionPercent}%` }}
            />
          </div>
        </div>

        {/* NAAC Self-Assessment Scorecard Overview */}
        <div className={styles.scorecardOverview}>
          <div className={styles.scoreGaugeContainer}>
            <div className={styles.radialGauge}>
              <svg width="140" height="140" viewBox="0 0 140 140">
                <circle cx="70" cy="70" r="60" fill="none" stroke="#f1f5f9" strokeWidth="10" />
                <circle
                  cx="70"
                  cy="70"
                  r="60"
                  fill="none"
                  stroke="var(--gov-saffron)"
                  strokeWidth="10"
                  strokeDasharray={`${(scores.cgpa / 4.0) * 377} 377`}
                  strokeLinecap="round"
                  transform="rotate(-90 70 70)"
                  style={{ transition: 'stroke-dasharray 0.5s ease' }}
                />
              </svg>
              <div className={styles.radialText}>
                <span className={styles.radialValue}>{scores.cgpa.toFixed(2)}</span>
                <span className={styles.radialLabel}>CGPA</span>
              </div>
            </div>
            <span className={styles.gpaTitle}>NAAC Self-Assessment GPA</span>
            <span className={styles.gpaSubtitle}>Based on {Object.keys(scores.metricScores).length} metrics scored from 0.0 to 4.0</span>
          </div>

          <div className={styles.criterionGrid}>
            {Object.entries(scores.criterionScores).map(([critName, critGpa]) => {
              const fillPct = (critGpa / 4) * 100;
              const fillColors = {
                'Criterion 1': '#3b82f6',
                'Criterion 2': '#10b981',
                'Criterion 3': '#8b5cf6',
                'Criterion 4': '#ec4899',
                'Criterion 5': '#f59e0b',
                'Criterion 6': '#06b6d4',
                'Criterion 7': '#14b8a6'
              };
              const color = fillColors[critName] || 'var(--gov-saffron)';
              return (
                <div key={critName} className={styles.criterionCard}>
                  <div className={styles.critCardName}>{critName}</div>
                  <div className={styles.critCardValueGroup}>
                    <span className={styles.critCardValue}>{critGpa.toFixed(2)}</span>
                    <span className={styles.critCardMax}>/ 4.00</span>
                  </div>
                  <div className={styles.critProgressBar}>
                    <div className={styles.critProgressFill} style={{ width: `${fillPct}%`, backgroundColor: color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className={styles.layout}>

          <aside className={styles.sidebar}>
            {TABS.map((tab, idx) => {
              const Icon = tab.icon;
              const isSaved = savedTabs.has(idx);
              const isActive = activeTab === idx;

              return (
                <button
                  key={tab.id}
                  className={`${styles.tabBtn} ${isActive ? styles.activeTab : ""}`}
                  onClick={() => setActiveTab(idx)}
                >
                  <Icon size={18} className={styles.tabIcon} />
                  <span className={styles.tabLabel}>{tab.label}</span>
                  {isSaved && (
                    <CheckCircle2 size={16} className={styles.checkIcon} />
                  )}
                </button>
              );
            })}
          </aside>

          <main className={styles.mainContent}>
            {renderTabContent()}

            {!readOnly && (
              <div className={styles.formActions}>
                <button
                  className={styles.saveDraftBtn}
                  onClick={() => handleSave(false)}
                  disabled={isSaving}
                >
                  <Save size={18} />
                  {isSaving ? "Saving..." : "Save Draft"}
                </button>

                {activeTab < TABS.length - 1 ? (
                  <button
                    className={styles.nextBtn}
                    onClick={async () => {
                      await handleSave(false);
                      setActiveTab((prev) => prev + 1);
                    }}
                    disabled={isSaving}
                  >
                    Save & Next
                    <ChevronRight size={18} />
                  </button>
                ) : (
                  <button
                    className={styles.submitBtn}
                    onClick={() => setShowConfirmModal(true)}
                    disabled={!canSubmit || isSaving}
                    title={!canSubmit ? "Save all tabs before submitting" : ""}
                  >
                    <Send size={18} />
                    Final Submit
                  </button>
                )}
              </div>
            )}
          </main>
        </div>
      </div>

      <Toast
        {...toast}
        onClose={() => setToast((prev) => ({ ...prev, show: false }))}
      />

      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleSubmit}
        title="Submit Self-Assessment"
        message="Are you sure you want to submit the Self-Assessment? Once submitted, you will not be able to edit this information."
        isLoading={isSaving}
      />
    </DashboardLayout>
  );
};
export default SelfAssessmentForm;
