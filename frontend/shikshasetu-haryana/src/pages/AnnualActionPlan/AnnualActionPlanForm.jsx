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

import ActionPlanTab1 from "./tabs/ActionPlanTab1";
import ActionPlanTab2 from "./tabs/ActionPlanTab2";
import ActionPlanTab3 from "./tabs/ActionPlanTab3";
import ActionPlanTab4 from "./tabs/ActionPlanTab4";
import ActionPlanTab5 from "./tabs/ActionPlanTab5";
import ActionPlanTab6 from "./tabs/ActionPlanTab6";
import ActionPlanTab7 from "./tabs/ActionPlanTab7";

import DashboardLayout from "../../layouts/DashboardLayout";
import Toast from "../../components/Toast/Toast";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import styles from "./AnnualActionPlanForm.module.css";
import { useAuth } from "../../context/AuthContext";

import {
  getActionPlan,
  saveActionPlan,
  updateActionPlan,
  submitActionPlan,
  fetchActionPlanBenchmarks,
} from "../../services/api";

const TABS = [
  {
    id: "tab1",
    label: "Enrolment & Academic Structure",
    icon: BookOpen,
    criteria: [1, 2, 6, 7],
  },
  {
    id: "tab2",
    label: "Add-On Programs & Skill Development",
    icon: Users,
    criteria: [3, 4, 5],
  },
  { id: "tab3", label: "Faculty", icon: Lightbulb, criteria: [8, 9, 10] },
  {
    id: "tab4",
    label: "Academic Outcomes & Research",
    icon: Building,
    criteria: [11, 12, 13, 14, 15],
  },
  {
    id: "tab5",
    label: "Outreach, Linkages & Infrastructure",
    icon: HeartHandshake,
    criteria: [16, 17, 18],
  },
  {
    id: "tab6",
    label: "Student Welfare & Competitive Exams",
    icon: Shield,
    criteria: [19, 20, 21, 22],
  },
  {
    id: "tab7",
    label: "Sports, Culture & Faculty Development",
    icon: Globe,
    criteria: [23, 24, 25, 26],
  },
];

import ActionPlanTab from "./tabs/ActionPlanTab";

const evaluate = (value, benchmarkValue, type) => {
  if (value === "" || value === null || value === undefined) return "empty";
  const numValue = Number(value);
  const target = Number(benchmarkValue);

  if (isNaN(numValue) || isNaN(target)) return "empty";

  if (type === "gte") return numValue >= target ? "green" : "red";
  if (type === "lte") return numValue <= target ? "green" : "red";
  if (type === "lt") return numValue < target ? "green" : "red";
  if (type === "exact") return numValue >= target ? "green" : "red";
  if (type === "eq") return numValue === target ? "green" : "red";
  return "empty";
};

const AnnualActionPlanForm = ({ readOnly: defaultReadOnly = false }) => {
  const { id, institutionCode } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user?.role === "principal") {
      const code = institutionCode || user?.college?.code || "C-24018";
      const base = window.location.pathname.includes("/institution/")
        ? "institution"
        : "institutions";
      navigate(`/${base}/${code}/dashboard/forms/action-plan/STU-FORM-0002`, {
        replace: true,
      });
    }
  }, [user, navigate, institutionCode]);

  const [activeTab, setActiveTab] = useState(0);
  const [data, setData] = useState({ criteria_data: {} });
  const [planId, setPlanId] = useState(null);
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

  const [benchmarks, setBenchmarks] = useState({});
  const [benchmarksLoaded, setBenchmarksLoaded] = useState(false);

  const autoSaveTimerRef = useRef(null);

  const evaluateCompletedTabs = (criteriaData) => {
    const completed = new Set();
    if (!criteriaData || Object.keys(criteriaData).length === 0)
      return completed;

    TABS.forEach((tab, index) => {
      let hasData = false;
      for (const cNum of tab.criteria) {
        const key = `c${cNum}`;
        if (criteriaData[key] && Object.keys(criteriaData[key]).length > 0) {
          hasData = true;
          break;
        }
      }
      if (hasData) {
        completed.add(index);
      }
    });

    return completed;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [benchmarksRes, planRes] = await Promise.all([
          fetchActionPlanBenchmarks(),
          getActionPlan(id).catch((err) => {
            if (err.status === 404) return { data: null };
            throw err;
          }),
        ]);

        if (benchmarksRes) {
          const benchmarksMap = {};
          benchmarksRes.forEach((b) => {
            benchmarksMap[b.criteria_id] = {
              value: b.benchmark_value,
              type: b.benchmark_type,
              label: b.label,
              helper_text: b.helper_text,
              display: b.benchmark_display,
              is_ratio: b.is_ratio,
            };
          });
          setBenchmarks(benchmarksMap);
          setBenchmarksLoaded(true);
        }

        if (planRes && planRes.data) {
          setData(planRes.data);
          setPlanId(planRes.data.id);
          setStatus(planRes.data.status);

          if (planRes.data.status === "submitted") {
            setReadOnly(true);
            setSavedTabs(new Set(TABS.map((_, i) => i)));
          } else {
            setSavedTabs(evaluateCompletedTabs(planRes.data.criteria_data));
          }
        }
      } catch (err) {
        showToast(
          err.message || "Failed to load action plan or benchmarks",
          "error",
        );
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
  }, [data, readOnly, planId]);

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
  };

  const handleSave = async (isAutoSave = false) => {
    if (readOnly) return;

    try {
      if (!isAutoSave) setIsSaving(true);

      let res;
      if (planId) {
        res = await updateActionPlan(planId, data);
      } else {
        res = await saveActionPlan(data);
        setPlanId(res.data.id);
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

      // Save the current form state first so that the last tab's input is stored
      let currentPlanId = planId;
      if (currentPlanId) {
        await updateActionPlan(currentPlanId, data);
      } else {
        const res = await saveActionPlan(data);
        currentPlanId = res.data.id;
        setPlanId(currentPlanId);
      }

      await submitActionPlan(currentPlanId);
      setStatus("submitted");
      setReadOnly(true);
      setSavedTabs(new Set(TABS.map((_, i) => i)));
      setShowConfirmModal(false);
      showToast("Action Plan submitted successfully!");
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

  // Health Score Calculation
  const getHealthScore = () => {
    if (!data.criteria_data || Object.keys(data.criteria_data).length === 0) {
      return null;
    }

    let totalCriteria = 0;
    let greenCount = 0;

    for (let i = 1; i <= 26; i++) {
      const key = `c${i}`;
      const val = data.criteria_data[key]?.baseline;
      const benchmark = benchmarks[i];

      if (val !== undefined && val !== "" && benchmark) {
        totalCriteria++;
        const color = evaluate(val, benchmark.value, benchmark.type);
        if (color === "green") {
          greenCount++;
        }
      }
    }

    if (totalCriteria === 0) return null;

    const score = Math.round((greenCount / totalCriteria) * 100);
    return score;
  };

  const renderHealthPanel = () => {
    const score = getHealthScore();

    if (score === null) {
      return (
        <div className={styles.healthPanel}>
          <div className={styles.healthEmpty}>
            Fill in your baseline values to see your health score.
          </div>
        </div>
      );
    }

    let barClass = styles.healthBarGreen;
    if (score < 50) barClass = styles.healthBarRed;
    else if (score < 75) barClass = styles.healthBarAmber;

    return (
      <div className={styles.healthPanel}>
        <div className={styles.healthGrid}>
          <div className={styles.healthStat}>
            <div className={styles.healthStatValue}>{score}%</div>
            <div className={styles.healthStatLabel}>Overall Health Score</div>
            <div className={styles.progressBar} style={{ marginTop: "8px" }}>
              <div
                className={`${styles.progressFill} ${barClass}`}
                style={{ width: `${score}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderTabContent = () => {
    const props = {
      data: data.criteria_data || {},
      onChange: handleCriteriaChange,
      readOnly,
      evaluate,
      benchmarks,
    };
    switch (activeTab) {
      case 0:
        return <ActionPlanTab1 {...props} />;
      case 1:
        return <ActionPlanTab2 {...props} />;
      case 2:
        return <ActionPlanTab3 {...props} />;
      case 3:
        return <ActionPlanTab4 {...props} />;
      case 4:
        return <ActionPlanTab5 {...props} />;
      case 5:
        return <ActionPlanTab6 {...props} />;
      case 6:
        return <ActionPlanTab7 {...props} />;
      default:
        return null;
    }
  };

  const completionPercent = Math.round((savedTabs.size / TABS.length) * 100);
  const canSubmit =
    savedTabs.size === TABS.length && activeTab === TABS.length - 1;

  if (isLoading || !benchmarksLoaded) {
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
    { id: "assessment", label: "Action Plan", path: "#", icon: "FileText" },
  ];

  return (
    <DashboardLayout
      sidebarItems={sidebarItems}
      sidebarTitle={
        user?.role === "principal" ? "Institution Portal" : "Admin Portal"
      }
      topbarTitle="Institution Annual Action Plan (Annexure III)"
      topbarMode={user?.role === "principal" ? "college" : "admin"}
    >
      <div className={styles.pageContainer}>
        {readOnly && (
          <div className={styles.readOnlyBanner}>
            <AlertCircle size={20} />
            <span>
              {status === "submitted"
                ? "This action plan has been submitted and is currently in Read-Only mode."
                : "You are viewing this action plan in Read-Only mode."}
            </span>
          </div>
        )}

        {renderHealthPanel()}

        <div className={styles.progressContainer} style={{ marginTop: "20px" }}>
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
                    onClick={() => {
                      handleSave(false);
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
        title="Submit Action Plan"
        message="Are you sure you want to submit the Action Plan? Once submitted, you will not be able to edit this information."
        isLoading={isSaving}
      />
    </DashboardLayout>
  );
};

export default AnnualActionPlanForm;
