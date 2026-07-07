import React, { useState, useEffect, useMemo, useRef } from 'react';
import { CheckCircle2, AlertCircle, BarChart3, FileText } from 'lucide-react';

/* --- College Profile Sub-Tabs Imports --- */
import BasicInfoTab from "../../CollegeProfile/tabs/BasicInfoTab";
import CommunicationTab from "../../CollegeProfile/tabs/CommunicationTab";
import InstitutionalDetailsTab from "../../CollegeProfile/tabs/InstitutionalDetailsTab";
import LocationAreaTab from "../../CollegeProfile/tabs/LocationAreaTab";
import ProgrammesTab from "../../CollegeProfile/tabs/ProgrammesTab";
import DepartmentsTab from "../../CollegeProfile/tabs/DepartmentsTab";
import StaffPositionsTab from "../../CollegeProfile/tabs/StaffPositionsTab";
import StaffQualificationsTab from "../../CollegeProfile/tabs/StaffQualificationsTab";
import StudentAdmissionsTab from "../../CollegeProfile/tabs/StudentAdmissionsTab";
import StudentEnrollmentTab from "../../CollegeProfile/tabs/StudentEnrollmentTab";
import DocumentsTab from "../../CollegeProfile/tabs/DocumentsTab";

/* --- Self Assessment Sub-Tabs Imports --- */
import CriterionTab1 from "../../SelfAssessment/tabs/CriterionTab1";
import CriterionTab2 from "../../SelfAssessment/tabs/CriterionTab2";
import CriterionTab3 from "../../SelfAssessment/tabs/CriterionTab3";
import CriterionTab4 from "../../SelfAssessment/tabs/CriterionTab4";
import CriterionTab5 from "../../SelfAssessment/tabs/CriterionTab5";
import CriterionTab6 from "../../SelfAssessment/tabs/CriterionTab6";
import CriterionTab7 from "../../SelfAssessment/tabs/CriterionTab7";
import SupportingDocumentsTab from "../../SelfAssessment/tabs/SupportingDocumentsTab";
import { calculateRealtimeScores, CRITERION_GROUPS } from "../../SelfAssessment/utils/scoring";


/* --- Annual Action Plan Sub-Tabs Imports --- */
import ActionPlanTab1 from "../../AnnualActionPlan/tabs/ActionPlanTab1";
import ActionPlanTab2 from "../../AnnualActionPlan/tabs/ActionPlanTab2";
import ActionPlanTab3 from "../../AnnualActionPlan/tabs/ActionPlanTab3";
import ActionPlanTab4 from "../../AnnualActionPlan/tabs/ActionPlanTab4";
import ActionPlanTab5 from "../../AnnualActionPlan/tabs/ActionPlanTab5";
import ActionPlanTab6 from "../../AnnualActionPlan/tabs/ActionPlanTab6";
import ActionPlanTab7 from "../../AnnualActionPlan/tabs/ActionPlanTab7";

import styles from '../ApplicationDetail.module.css';

const PROFILE_SUB_TABS = [
  { id: 0, label: "Basic Information" },
  { id: 1, label: "Communication Details" },
  { id: 2, label: "Institutional Details" },
  { id: 3, label: "Location & Area" },
  { id: 4, label: "Programmes Offered" },
  { id: 5, label: "Departments" },
  { id: 6, label: "Staff Positions" },
  { id: 7, label: "Staff Qualifications" },
  { id: 8, label: "Student Admissions" },
  { id: 9, label: "Student Enrollment" },
  { id: 10, label: "Supporting Documents" },
];

const ASSESSMENT_SUB_TABS = [
  { id: 0, label: "Criterion 1: Curricular & NEP", criterionKey: "Criterion 1" },
  { id: 1, label: "Criterion 2: Teaching-Learning", criterionKey: "Criterion 2" },
  { id: 2, label: "Criterion 3: Research Innovation", criterionKey: "Criterion 3" },
  { id: 3, label: "Criterion 4: Infrastructure", criterionKey: "Criterion 4" },
  { id: 4, label: "Criterion 5: Student Support", criterionKey: "Criterion 5" },
  { id: 5, label: "Criterion 6: Governance", criterionKey: "Criterion 6" },
  { id: 6, label: "Criterion 7: Institutional Values", criterionKey: "Criterion 7" },
  { id: 7, label: "Supporting Documents", criterionKey: null },
];

const ACTION_PLAN_SUB_TABS = [
  { id: 0, label: "Enrolment & Academic Structure" },
  { id: 1, label: "Add-On Programs & Skill Development" },
  { id: 2, label: "Faculty Strength & Credentials" },
  { id: 3, label: "Academic Outcomes & Research" },
  { id: 4, label: "Outreach & Infrastructure" },
  { id: 5, label: "Student Welfare & Placements" },
  { id: 6, label: "Sports, Culture & Staff Training" },
];

// Criterion accent colors (matches CollegeFormViewer)
const CRITERION_COLORS = {
  'Criterion 1': '#3b82f6',
  'Criterion 2': '#10b981',
  'Criterion 3': '#8b5cf6',
  'Criterion 4': '#ec4899',
  'Criterion 5': '#f59e0b',
  'Criterion 6': '#06b6d4',
  'Criterion 7': '#14b8a6'
};

// Criterion tab IDs mapped to their data keys for completion detection  
const ASSESSMENT_CRITERIA_KEYS = [
  [1, 2, 3, 4],         // C1
  [5, 6, 7, 8, 9, 10, 11, 12, 13, 14],  // C2
  [15, 16, 17, 18, 19, 20, 21, 22],      // C3
  [23, 24, 25, 26, 27, 28, 29, 30],      // C4
  [31, 32, 33, 34, 35, 36, 37, 38, 39],  // C5
  [40, 41, 42, 43, 44, 45, 46, 47],      // C6
  [48, 49, 50],                           // C7
  [],                                      // Documents
];

const FormSectionRenderer = ({
  formName,
  formData = {},
  benchmarks = [],
  collegeUserId,
}) => {
  const [activeSubTab, setActiveSubTab] = useState(0);
  const containerRef = useRef(null);

  // Reset active sub tab index when formName changes
  useEffect(() => {
    setActiveSubTab(0);
  }, [formName]);

  // DOM-based change highlighting
  useEffect(() => {
    if (!containerRef.current) return;

    // Helper to dynamically assign names to self assessment fields sequentially
    const assignNamesToAssessmentTab = (inputs, subTab) => {
      if (subTab === 0) {
        let idx = 0;
        if (inputs[idx]) inputs[idx++].setAttribute('name', 'criteria_data.c1');
        for (let y = 1; y <= 5; y++) {
          if (inputs[idx]) inputs[idx++].setAttribute('name', `criteria_data.c2.y${y}`);
        }
        for (let y = 1; y <= 5; y++) {
          if (inputs[idx]) inputs[idx++].setAttribute('name', `criteria_data.c3.y${y}`);
        }
        if (inputs[idx]) inputs[idx++].setAttribute('name', 'criteria_data.c1_4_1');
      } else if (subTab === 1) {
        let idx = 0;
        for (let c = 5; c <= 14; c++) {
          for (let y = 3; y <= 5; y++) {
            if (inputs[idx]) inputs[idx++].setAttribute('name', `criteria_data.c${c}.y${y}`);
          }
        }
      } else if (subTab === 2) {
        let idx = 0;
        for (let y = 1; y <= 5; y++) {
          if (inputs[idx]) inputs[idx++].setAttribute('name', `criteria_data.c15.y${y}`);
        }
        for (let c = 16; c <= 22; c++) {
          for (let y = 3; y <= 5; y++) {
            if (inputs[idx]) inputs[idx++].setAttribute('name', `criteria_data.c${c}.y${y}`);
          }
        }
      } else if (subTab === 3) {
        let idx = 0;
        for (let c = 23; c <= 25; c++) {
          for (let y = 3; y <= 5; y++) {
            if (inputs[idx]) inputs[idx++].setAttribute('name', `criteria_data.c${c}.y${y}`);
          }
        }
        for (let c = 26; c <= 28; c++) {
          for (let y = 4; y <= 5; y++) {
            if (inputs[idx]) inputs[idx++].setAttribute('name', `criteria_data.c${c}.y${y}`);
          }
        }
        for (let c = 29; c <= 30; c++) {
          for (let y = 3; y <= 5; y++) {
            if (inputs[idx]) inputs[idx++].setAttribute('name', `criteria_data.c${c}.y${y}`);
          }
        }
      } else if (subTab === 4) {
        let idx = 0;
        for (let y = 1; y <= 5; y++) {
          if (inputs[idx]) inputs[idx++].setAttribute('name', `criteria_data.c31.y${y}`);
        }
        for (let c = 32; c <= 34; c++) {
          for (let y = 3; y <= 5; y++) {
            if (inputs[idx]) inputs[idx++].setAttribute('name', `criteria_data.c${c}.y${y}`);
          }
        }
        for (let c = 35; c <= 37; c++) {
          for (let y = 4; y <= 5; y++) {
            if (inputs[idx]) inputs[idx++].setAttribute('name', `criteria_data.c${c}.y${y}`);
          }
        }
        for (let c = 38; c <= 39; c++) {
          for (let y = 3; y <= 5; y++) {
            if (inputs[idx]) inputs[idx++].setAttribute('name', `criteria_data.c${c}.y${y}`);
          }
        }
      } else if (subTab === 5) {
        let idx = 0;
        for (let y = 1; y <= 5; y++) {
          if (inputs[idx]) inputs[idx++].setAttribute('name', `criteria_data.c40.y${y}`);
        }
        for (let c = 41; c <= 47; c++) {
          for (let y = 3; y <= 5; y++) {
            if (inputs[idx]) inputs[idx++].setAttribute('name', `criteria_data.c${c}.y${y}`);
          }
        }
      } else if (subTab === 6) {
        let idx = 0;
        if (inputs[idx]) inputs[idx++].setAttribute('name', 'criteria_data.c48');
        if (inputs[idx]) inputs[idx++].setAttribute('name', 'criteria_data.c49');
        if (inputs[idx]) inputs[idx++].setAttribute('name', 'criteria_data.c50');
      }
    };

    // 1. Clear old badges and styles
    const oldBadges = containerRef.current.querySelectorAll('.change-tracker-badge');
    oldBadges.forEach(b => b.remove());

    const allInputs = containerRef.current.querySelectorAll('input, select, textarea');
    allInputs.forEach(el => {
      el.style.border = '';
      el.style.backgroundColor = '';
      el.style.boxShadow = '';
    });

    const changes = formData?.changes;
    if (!changes || Object.keys(changes).length === 0) return;

    // Wait a tiny bit for tabs to fully render/mount
    const timer = setTimeout(() => {
      const inputs = containerRef.current.querySelectorAll('input, select, textarea');
      
      // Dynamic name assignment for self-assessment criteria
      if (formName === 'self-assessment') {
        assignNamesToAssessmentTab(inputs, activeSubTab);
      }

      // Dynamic name assignment for college profile tables
      if (formName === 'college-profile') {
        if (activeSubTab === 4) { // Programmes Offered
          const rows = containerRef.current.querySelectorAll('tbody tr');
          rows.forEach((row, idx) => {
            const fields = ['programme_level', 'programme_name', 'duration', 'entry_qualification', 'medium_of_instruction', 'sanctioned_strength', 'students_admitted'];
            const rowInputs = row.querySelectorAll('input, select, textarea');
            rowInputs.forEach((input, fIdx) => {
              if (fields[fIdx]) {
                input.setAttribute('name', `programmes_offered[${idx}].${fields[fIdx]}`);
              }
            });
          });
        } else if (activeSubTab === 5) { // Departments
          const rows = containerRef.current.querySelectorAll('tbody tr');
          rows.forEach((row, idx) => {
            const fields = ['faculty', 'department_name', 'has_ug', 'has_pg', 'has_research'];
            const rowInputs = row.querySelectorAll('input, select, textarea');
            rowInputs.forEach((input, fIdx) => {
              if (fields[fIdx]) {
                input.setAttribute('name', `departments[${idx}].${fields[fIdx]}`);
              }
            });
          });
        }
      }

      Object.entries(changes).forEach(([key, change]) => {
        // Find element by name, with fallback queries
        const nameQueries = [
          `[name="${key}"]`,
          `[name="criteria_data.${key}"]`,
          `[name="${key.replace('criteria_data.', '')}"]`
        ];
        let element = null;
        for (const q of nameQueries) {
          element = containerRef.current.querySelector(q);
          if (element) break;
        }

        if (element) {
          // Apply beautiful highlight style
          element.style.border = '2px solid #0284c7';
          element.style.backgroundColor = '#f0f9ff';
          element.style.transition = 'all 0.3s ease';

          // Add tooltip / info badge
          const parent = element.parentElement;
          if (parent) {
            const badge = document.createElement('div');
            badge.className = 'change-tracker-badge';
            badge.style.fontSize = '11px';
            badge.style.color = '#0284c7';
            badge.style.fontWeight = '600';
            badge.style.marginTop = '4px';
            badge.style.display = 'inline-flex';
            badge.style.alignItems = 'center';
            badge.style.gap = '4px';

            const oldVal = change.old !== undefined && change.old !== null && change.old !== '' ? change.old : '—';
            badge.innerHTML = `<span style="background-color: #e0f2fe; padding: 2px 6px; border-radius: 4px; border: 1px solid #bae6fd;">Prev: ${oldVal}</span>`;

            parent.appendChild(badge);
          }
        }
      });
    }, 150);

    return () => clearTimeout(timer);
  }, [activeSubTab, formName, formData]);

  const isProfile = formName === 'college-profile';
  const isActionPlan = formName === 'annual-action-plan' || formName === 'action-plan';
  const isAssessment = formName === 'self-assessment';

  const subTabs = isProfile 
    ? PROFILE_SUB_TABS 
    : isActionPlan 
      ? ACTION_PLAN_SUB_TABS 
      : isAssessment 
        ? ASSESSMENT_SUB_TABS 
        : [];

  // Compute scores for self-assessment
  const scores = useMemo(() => {
    if (!isAssessment) return null;
    return calculateRealtimeScores(formData.criteria_data || {});
  }, [isAssessment, formData.criteria_data]);

  // Evaluate completed tabs for self-assessment
  const completedTabs = useMemo(() => {
    const completed = new Set();
    if (!isAssessment) return completed;
    const criteriaData = formData.criteria_data || {};

    ASSESSMENT_CRITERIA_KEYS.forEach((criteriaList, tabIndex) => {
      if (tabIndex === 7) return; // Documents tab handled separately
      let hasData = false;
      for (const cNum of criteriaList) {
        const key = `c${cNum}`;
        const val = criteriaData[key];
        if (val !== undefined && val !== null && String(val).trim() !== "") {
          if (typeof val === "object") {
            const hasSubData = Object.values(val).some(
              (v) => v !== undefined && v !== null && String(v).trim() !== ""
            );
            if (hasSubData) { hasData = true; break; }
          } else {
            hasData = true; break;
          }
        }
      }
      if (hasData) completed.add(tabIndex);
    });

    return completed;
  }, [isAssessment, formData.criteria_data]);

  const completionPercent = isAssessment 
    ? Math.round((completedTabs.size / 7) * 100) // 7 criterion tabs (exclude documents)
    : 0;

  const isNotStarted = formData?.status === 'not_started';

  const handleOnChange = () => {
    // Read-only view, no updates allowed
  };

  const renderActiveTabContent = () => {
    // Show "not started" empty state
    if (isNotStarted) {
      return (
        <div className={styles.notStartedState}>
          <FileText size={56} strokeWidth={1.2} style={{ color: '#cbd5e1' }} />
          <h3>Form Not Initiated</h3>
          <p>
            This institution has not yet started filling out this form section. 
            The college principal needs to begin filling their {formName === 'college-profile' ? 'Institutional Profile' : formName === 'self-assessment' ? 'Self-Assessment Sheet' : 'Annual Action Plan'} before data can be reviewed.
          </p>
        </div>
      );
    }

    if (isProfile) {
      const props = { data: formData, onChange: handleOnChange, readOnly: true };
      switch (activeSubTab) {
        case 0: return <BasicInfoTab {...props} />;
        case 1: return <CommunicationTab {...props} />;
        case 2: return <InstitutionalDetailsTab {...props} />;
        case 3: return <LocationAreaTab {...props} />;
        case 4: return <ProgrammesTab {...props} />;
        case 5: return <DepartmentsTab {...props} />;
        case 6: return <StaffPositionsTab {...props} />;
        case 7: return <StaffQualificationsTab {...props} />;
        case 8: return <StudentAdmissionsTab {...props} />;
        case 9: return <StudentEnrollmentTab {...props} />;
        case 10: return <DocumentsTab {...props} collegeUserId={collegeUserId} />;
        default: return null;
      }
    }

    if (isActionPlan) {
      const props = {
        data: formData.criteria_data || {},
        onChange: handleOnChange,
        readOnly: true,
        evaluate: (val, benchmarkValue, type) => {
          if (val === "" || val === null || val === undefined) return "empty";
          const numValue = Number(val);
          const target = Number(benchmarkValue);
          if (isNaN(numValue) || isNaN(target)) return "empty";
          if (type === "gte") return numValue >= target ? "green" : "red";
          if (type === "lte") return numValue <= target ? "green" : "red";
          if (type === "lt") return numValue < target ? "green" : "red";
          if (type === "exact") return numValue >= target ? "green" : "red";
          if (type === "eq") return numValue === target ? "green" : "red";
          return "empty";
        },
        benchmarks,
      };

      switch (activeSubTab) {
        case 0: return <ActionPlanTab1 {...props} />;
        case 1: return <ActionPlanTab2 {...props} />;
        case 2: return <ActionPlanTab3 {...props} />;
        case 3: return <ActionPlanTab4 {...props} />;
        case 4: return <ActionPlanTab5 {...props} />;
        case 5: return <ActionPlanTab6 {...props} />;
        case 6: return <ActionPlanTab7 {...props} />;
        default: return null;
      }
    }

    if (isAssessment) {
      const props = {
        data: formData.criteria_data || {},
        onChange: handleOnChange,
        readOnly: true,
        scores,
      };

      switch (activeSubTab) {
        case 0: return <CriterionTab1 {...props} />;
        case 1: return <CriterionTab2 {...props} />;
        case 2: return <CriterionTab3 {...props} />;
        case 3: return <CriterionTab4 {...props} />;
        case 4: return <CriterionTab5 {...props} />;
        case 5: return <CriterionTab6 {...props} />;
        case 6: return <CriterionTab7 {...props} />;
        case 7: return <SupportingDocumentsTab {...props} collegeUserId={collegeUserId} />;
        default: return null;
      }
    }

    return null;
  };

  // NAAC grade label from CGPA
  const getGradeLabel = (cgpa) => {
    if (cgpa >= 3.51) return { grade: 'A++', color: '#059669' };
    if (cgpa >= 3.01) return { grade: 'A+', color: '#10b981' };
    if (cgpa >= 2.76) return { grade: 'A', color: '#22c55e' };
    if (cgpa >= 2.51) return { grade: 'B++', color: '#3b82f6' };
    if (cgpa >= 2.01) return { grade: 'B+', color: '#6366f1' };
    if (cgpa >= 1.51) return { grade: 'B', color: '#8b5cf6' };
    if (cgpa >= 1.01) return { grade: 'C', color: '#f59e0b' };
    return { grade: 'D', color: '#ef4444' };
  };

  return (
    <div className={styles.formSectionWrapper} ref={containerRef}>
      {/* Read-Only Review Banner */}
      <div className={styles.adminReadOnlyBanner}>
        <AlertCircle size={16} />
        <span>
          <strong>Review Mode</strong> — You are viewing this form in read-only mode. All data shown reflects the institution's submitted responses.
        </span>
      </div>

      {/* NAAC Scorecard Overview (Self-Assessment only) */}
      {isAssessment && scores && !isNotStarted && (
        <div className={styles.scorecardBanner}>
          <div className={styles.scorecardHeader}>
            <div className={styles.scorecardTitleRow}>
              <BarChart3 size={20} style={{ color: '#f47920' }} />
              <h3>NAAC Self-Assessment Scorecard</h3>
            </div>
            <p>Real-time computed scores based on {Object.keys(scores.metricScores).length} NAAC metrics across 7 criteria</p>
          </div>

          <div className={styles.scorecardContent}>
            {/* Radial CGPA Gauge */}
            <div className={styles.cgpaGaugeSection}>
              <div className={styles.cgpaRadial}>
                <svg width="160" height="160" viewBox="0 0 160 160">
                  <circle cx="80" cy="80" r="65" fill="none" stroke="#f1f5f9" strokeWidth="12" />
                  <circle
                    cx="80" cy="80" r="65"
                    fill="none"
                    stroke={getGradeLabel(scores.cgpa).color}
                    strokeWidth="12"
                    strokeDasharray={`${(scores.cgpa / 4.0) * 408.4} 408.4`}
                    strokeLinecap="round"
                    transform="rotate(-90 80 80)"
                    style={{ transition: 'stroke-dasharray 0.6s cubic-bezier(0.4, 0, 0.2, 1)' }}
                  />
                </svg>
                <div className={styles.cgpaTextOverlay}>
                  <span className={styles.cgpaValue}>{scores.cgpa.toFixed(2)}</span>
                  <span className={styles.cgpaLabel}>CGPA</span>
                </div>
              </div>
              <div className={styles.cgpaMeta}>
                <span className={styles.cgpaGradeBadge} style={{ backgroundColor: `${getGradeLabel(scores.cgpa).color}15`, color: getGradeLabel(scores.cgpa).color, borderColor: `${getGradeLabel(scores.cgpa).color}30` }}>
                  Grade {getGradeLabel(scores.cgpa).grade}
                </span>
                <span className={styles.cgpaSubLabel}>NAAC Estimated Grade</span>
              </div>
            </div>

            {/* Criterion Score Cards Grid */}
            <div className={styles.criterionScoreGrid}>
              {Object.entries(scores.criterionScores).map(([critName, critGpa]) => {
                const fillPct = (critGpa / 4) * 100;
                const color = CRITERION_COLORS[critName] || '#f97316';
                const metricsCount = CRITERION_GROUPS[critName]?.length || 0;
                const scoredMetrics = (CRITERION_GROUPS[critName] || []).filter(m => scores.metricScores[m] > 0).length;

                return (
                  <div key={critName} className={styles.criterionScoreCard}>
                    <div className={styles.critScoreHeader}>
                      <span className={styles.critScoreName}>{critName}</span>
                      <span className={styles.critScoreMetrics}>{scoredMetrics}/{metricsCount} metrics</span>
                    </div>
                    <div className={styles.critScoreValueRow}>
                      <span className={styles.critScoreValue} style={{ color }}>{critGpa.toFixed(2)}</span>
                      <span className={styles.critScoreMax}>/ 4.00</span>
                    </div>
                    <div className={styles.critScoreBar}>
                      <div className={styles.critScoreBarFill} style={{ width: `${fillPct}%`, backgroundColor: color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Progress Bar (Self-Assessment) */}
      {isAssessment && !isNotStarted && (
        <div className={styles.progressBanner}>
          <div className={styles.progressInfo}>
            <span className={styles.progressLabel}>Section Completion</span>
            <span className={styles.progressPct}>{completedTabs.size}/7 Criteria Filled</span>
          </div>
          <div className={styles.progressTrack}>
            <div className={styles.progressFill} style={{ width: `${completionPercent}%` }} />
          </div>
        </div>
      )}

      {/* Main Layout: Sidebar + Content */}
      <div className={styles.sectionRendererRoot}>
        {/* Sub-tab sidebar navigator */}
        <div className={styles.subTabSidebar}>
          <div className={styles.sidebarTitle}>
            {isProfile ? 'Profile Sections' : isActionPlan ? 'Action Plan Sections' : 'Assessment Criteria'}
          </div>
          <div className={styles.sidebarNavList}>
            {subTabs.map((tab) => {
              const isSelected = activeSubTab === tab.id;
              const isCompleted = isAssessment && completedTabs.has(tab.id);
              const criterionGpa = isAssessment && tab.criterionKey
                ? scores?.criterionScores?.[tab.criterionKey]
                : null;
              const criterionColor = tab.criterionKey ? CRITERION_COLORS[tab.criterionKey] : null;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveSubTab(tab.id)}
                  className={`${styles.sidebarNavItem} ${isSelected ? styles.sidebarNavItemActive : ''} ${isCompleted ? styles.sidebarNavItemCompleted : ''}`}
                >
                  <span className={styles.sidebarNavNumber}>
                    {isCompleted && !isSelected ? (
                      <CheckCircle2 size={15} style={{ color: isSelected ? '#fff' : '#10b981' }} />
                    ) : (
                      (tab.id + 1).toString().padStart(2, '0')
                    )}
                  </span>
                  <div className={styles.sidebarNavContent}>
                    <span className={styles.sidebarNavLabel}>{tab.label}</span>
                    {criterionGpa !== null && criterionGpa !== undefined && (
                      <span
                        className={styles.sidebarScorePill}
                        style={{
                          backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : `${criterionColor}12`,
                          color: isSelected ? '#fff' : criterionColor,
                          borderColor: isSelected ? 'rgba(255,255,255,0.3)' : `${criterionColor}25`,
                        }}
                      >
                        {criterionGpa.toFixed(1)} / 4
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Rendered sub-tab content */}
        <div className={styles.sectionContentArea}>
          {renderActiveTabContent()}
        </div>
      </div>
    </div>
  );
};

export default FormSectionRenderer;
