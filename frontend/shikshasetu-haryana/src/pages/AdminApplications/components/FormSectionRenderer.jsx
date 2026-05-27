import React, { useState, useEffect } from 'react';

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
import { calculateRealtimeScores } from "../../SelfAssessment/utils/scoring";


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
  { id: 0, label: "Criterion 1: Curricular & NEP" },
  { id: 1, label: "Criterion 2: Teaching-Learning" },
  { id: 2, label: "Criterion 3: Research Innovation" },
  { id: 3, label: "Criterion 4: Infrastructure" },
  { id: 4, label: "Criterion 5: Student Support" },
  { id: 5, label: "Criterion 6: Governance" },
  { id: 6, label: "Criterion 7: Institutional Values" },
  { id: 7, label: "Supporting Documents" },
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

const FormSectionRenderer = ({
  formName,
  formData = {},
  benchmarks = [],
  collegeUserId,
}) => {
  const [activeSubTab, setActiveSubTab] = useState(0);

  // Reset active sub tab index when formName changes
  useEffect(() => {
    setActiveSubTab(0);
  }, [formName]);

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

  const handleOnChange = () => {
    // Read-only view, no updates allowed
  };

  const renderActiveTabContent = () => {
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
      const scores = calculateRealtimeScores(formData.criteria_data || {});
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

  return (
    <div className={styles.sectionRendererRoot}>
      {/* Sub-tab sidebar navigator */}
      <div className={styles.subTabSidebar}>
        <div className={styles.sidebarTitle}>Form Sections</div>
        <div className={styles.sidebarNavList}>
          {subTabs.map((tab) => {
            const isSelected = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id)}
                className={`${styles.sidebarNavItem} ${isSelected ? styles.sidebarNavItemActive : ''}`}
              >
                <span className={styles.sidebarNavNumber}>
                  {(tab.id + 1).toString().padStart(2, '0')}
                </span>
                <span className={styles.sidebarNavLabel}>{tab.label}</span>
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
  );
};

export default FormSectionRenderer;
