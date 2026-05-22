import React, { useState, useEffect, useRef } from "react";
import {
  ChevronRight,
  ArrowLeft,
  Save,
  Send,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  HelpCircle,
} from "lucide-react";

/* --- Institution Profile Sub-Tabs Imports --- */
import BasicInfoTab from "../CollegeProfile/tabs/BasicInfoTab";
import CommunicationTab from "../CollegeProfile/tabs/CommunicationTab";
import InstitutionalDetailsTab from "../CollegeProfile/tabs/InstitutionalDetailsTab";
import LocationAreaTab from "../CollegeProfile/tabs/LocationAreaTab";
import ProgrammesTab from "../CollegeProfile/tabs/ProgrammesTab";
import DepartmentsTab from "../CollegeProfile/tabs/DepartmentsTab";
import StaffPositionsTab from "../CollegeProfile/tabs/StaffPositionsTab";
import StaffQualificationsTab from "../CollegeProfile/tabs/StaffQualificationsTab";
import StudentAdmissionsTab from "../CollegeProfile/tabs/StudentAdmissionsTab";
import StudentEnrollmentTab from "../CollegeProfile/tabs/StudentEnrollmentTab";
import DocumentsTab from "../CollegeProfile/tabs/DocumentsTab";

/* --- Self Assessment Sub-Tabs Imports --- */
import CriterionTab1 from "../SelfAssessment/tabs/CriterionTab1";
import CriterionTab2 from "../SelfAssessment/tabs/CriterionTab2";
import CriterionTab3 from "../SelfAssessment/tabs/CriterionTab3";
import CriterionTab4 from "../SelfAssessment/tabs/CriterionTab4";
import CriterionTab5 from "../SelfAssessment/tabs/CriterionTab5";
import CriterionTab6 from "../SelfAssessment/tabs/CriterionTab6";
import CriterionTab7 from "../SelfAssessment/tabs/CriterionTab7";
import SupportingDocumentsTab from "../SelfAssessment/tabs/SupportingDocumentsTab";

/* --- Annual Action Plan Sub-Tabs Imports --- */
import ActionPlanTab1 from "../AnnualActionPlan/tabs/ActionPlanTab1";
import ActionPlanTab2 from "../AnnualActionPlan/tabs/ActionPlanTab2";
import ActionPlanTab3 from "../AnnualActionPlan/tabs/ActionPlanTab3";
import ActionPlanTab4 from "../AnnualActionPlan/tabs/ActionPlanTab4";
import ActionPlanTab5 from "../AnnualActionPlan/tabs/ActionPlanTab5";
import ActionPlanTab6 from "../AnnualActionPlan/tabs/ActionPlanTab6";
import ActionPlanTab7 from "../AnnualActionPlan/tabs/ActionPlanTab7";

import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import DashboardLayout from "../../layouts/DashboardLayout";
import styles from "./CollegeFormViewer.module.css";

import {
  getCollegeProfile,
  saveCollegeProfile,
  updateCollegeProfile,
  submitCollegeProfile,
  getSelfAssessment,
  saveSelfAssessment,
  updateSelfAssessment,
  submitSelfAssessment,
  getActionPlan,
  saveActionPlan,
  updateActionPlan,
  submitActionPlan,
  fetchActionPlanBenchmarks,
} from "../../services/api";

const HELP_TEXTS = {
  "college-profile": {
    0: {
      title: "Basic Information",
      guidelines:
        "Ensure the institution's official name matches the legal affiliation records exactly. The AISHE code, address, city, and pin must be fully completed to proceed with saving.",
      requiredDocs:
        "Institution Registration Certificate, University Affiliation Letter.",
      proTip: "Check that the pin code has exactly 6 digits.",
    },
    1: {
      title: "Communication Details",
      guidelines:
        "Provide active contact details of the Principal and the designated Nodal Officer. Official email addresses and mobile numbers are utilized for all future state-level communication.",
      proTip:
        "Principal contact information is synchronized with login profile settings.",
    },
    2: {
      title: "Institutional Details",
      guidelines:
        "Specify the institution type, establishment details, and state statutory recognitions. Indicate clearly if the institution has UGC 2(f) and 12(B) status.",
      requiredDocs: "UGC 2(f) and 12(B) recognition certificates.",
      proTip:
        "Specify all active accreditation grades (NAAC, NIRF) if applicable.",
    },
    3: {
      title: "Location & Area",
      guidelines:
        "Provide geographic location coordinates and detailed campus land metrics in acres, including the built-up area in square meters.",
      requiredDocs: "Approved Land Deed and Building Plan Safety Certificates.",
      proTip: "Ensure built-up area matches physical inspection logs.",
    },
    4: {
      title: "Programmes Offered",
      guidelines:
        "List all active academic programmes (UG, PG, Diploma) offered during the current session, along with affiliation statuses.",
      proTip:
        "Student intake capacities must align with official university affiliation letters.",
    },
    5: {
      title: "Departments",
      guidelines:
        "Detail the active departments operating under Science, Humanities, Commerce, Law, or Computer applications.",
      proTip:
        "Double-check that department counts match your staff distribution grid.",
    },
    6: {
      title: "Staff Positions",
      guidelines:
        "Fill out the grids detailing sanctioned, filled, and vacant positions across Teaching, Non-Teaching, and Technical positions.",
      requiredDocs:
        "Government Staff Sanction orders / university roster records.",
      proTip:
        "Verify that all temporary / guest faculty figures are grouped correctly.",
    },
    7: {
      title: "Staff Qualifications",
      guidelines:
        "Provide a detailed qualification matrix (PhD, M.Phil, NET/SLET, Post-Doc) of all currently recruited teaching staff.",
      requiredDocs: "Nodal officer verified staff qualification credentials.",
      proTip:
        "Ensure that each faculty member is counted only in their highest qualification bracket.",
    },
    8: {
      title: "Student Admissions",
      guidelines:
        "Report the intake quotas, cutoffs, and admissions distributions by category (General, SC, ST, OBC, EWS) over the last 3 academic years.",
      proTip:
        "Check that total admitted students do not exceed approved seat intakes.",
    },
    9: {
      title: "Student Enrollment",
      guidelines:
        "Provide details of currently active students enrolled across all semesters, categorized by gender and state domicile.",
      proTip:
        "Enrollment metrics are cross-audited against terminal examination registrations.",
    },
    10: {
      title: "Supporting Documents",
      guidelines:
        "Upload high-quality, scanned PDF documents of all required certificates. Files must be clear and under 10MB.",
      proTip:
        "Combine multiple pages of affiliation letters into a single PDF before uploading.",
    },
  },
  "self-assessment": {
    0: {
      title: "Criterion 1: Curricular & NEP",
      guidelines:
        "Report active academic planning, execution of curriculum feedback, elective choices, and integrations with the National Education Policy (NEP 2020).",
      proTip:
        "Focus on certificate courses, skill credits, and academic flexibilities.",
    },
    1: {
      title: "Criterion 2: Teaching-Learning & Evaluation",
      guidelines:
        "Provide details on student-teacher ratios, ICT-enabled classrooms, slow-fast learner categorization, internal evaluation criteria, and graduate outcome mappings.",
      proTip:
        "Include records of experiential learning projects and student mentoring sessions.",
    },
    2: {
      title: "Criterion 3: Research, Innovations & Extension",
      guidelines:
        "Submit research funding received, faculty publications in indexed/UGC-CARE journals, startup incubator facilities, and local NSS/NCC outreach programs.",
      requiredDocs: "UGC Care list journal links and camp participation lists.",
      proTip:
        "Ensure research funding numbers exactly match university grant statements.",
    },
    3: {
      title: "Criterion 4: Infrastructure & Learning Resources",
      guidelines:
        "Document smart classroom availability, computing lab facilities, library software automation, internet bandwidth capacities, and sports structures.",
      proTip:
        "Highlight assistive equipment or ramps constructed for differently-abled students.",
    },
    4: {
      title: "Criterion 5: Student Support & Progression",
      guidelines:
        "Provide metrics on government scholarships, career guidance cells, placement counts, competitive exam qualifications, and alumni network registers.",
      proTip:
        "Ensure student scholarship data is synchronized with State Scholarship portal rosters.",
    },
    5: {
      title: "Criterion 6: Governance, Leadership & Management",
      guidelines:
        "Explain institutional vision statements, IQAC audits, professional development trainings, e-governance modules, and performance appraisal systems.",
      proTip:
        "Mention all active strategic plan milestones achieved by IQAC committees.",
    },
    6: {
      title: "Criterion 7: Institutional Values & Best Practices",
      guidelines:
        "Highlight campus green initiatives (solar grids, water harvesting), gender safety audits, inclusive environments, and unique flagship best practices.",
      proTip:
        "Outline up to two flagship institutional initiatives matching state development goals.",
    },
    7: {
      title: "Supporting Documents",
      guidelines:
        "Upload self-assessment sheets, criteria validations, and accreditation records. File uploads must be under 10MB.",
      proTip:
        "Ensure uploaded documents contain clear index tags matching the criteria numbers.",
    },
  },
  "action-plan": {
    0: {
      title: "Enrolment & Academic Structure",
      guidelines:
        "Set enrolment targets and disciplines for upcoming academic sessions. Monitor seats filled vs total available.",
      proTip:
        "Enrolment percentage must pace above 80% to meet State criteria.",
    },
    1: {
      title: "Add-On Programs & Skill Development",
      guidelines:
        "Plan certificate courses, vocational training, value-added programs and student internships.",
      proTip:
        "Target at least 50% student participation in add-on/MOOC programs.",
    },
    2: {
      title: "Faculty Strength & Credentials",
      guidelines:
        "Track and plan full-time teacher allocations, teacher-student ratios, and staff qualification enhancements.",
      proTip: "Maintain student-to-teacher ratio under 20:1.",
    },
    3: {
      title: "Academic Outcomes & Research",
      guidelines:
        "Project graduation outcomes, research grants, paper publications, and academic workshops/seminars.",
      proTip:
        "Books/chapters/papers published are calculated per full-time teacher over a 5-year cycle.",
    },
    4: {
      title: "Outreach, Linkages & Infrastructure",
      guidelines:
        "Outline collaborations, active MoUs, student outreach activities, and computer ratios.",
      proTip: "Track student-to-computer ratio and aim to keep it under 5:1.",
    },
    5: {
      title: "Student Welfare & Competitive Exams",
      guidelines:
        "Define support structures, career counseling programs, scholarship distributions, and placements.",
      proTip:
        "Target at least 60% placement or progression to higher education.",
    },
    6: {
      title: "Sports, Culture & Faculty Development",
      guidelines:
        "Coordinate participation in sports/cultural activities, FDP trainings, and staff support programs.",
      proTip:
        "Aim for at least 50% staff participation in annual professional development programs.",
    },
  },
};

const PROFILE_TABS = [
  { id: "basic", label: "Basic Information", icon: "Building2" },
  { id: "communication", label: "Communication Details", icon: "Phone" },
  { id: "institutional", label: "Institutional Details", icon: "Calendar" },
  { id: "location", label: "Location & Area", icon: "MapPin" },
  { id: "programmes", label: "Programmes Offered", icon: "BookOpen" },
  { id: "departments", label: "Departments", icon: "Library" },
  { id: "staffPositions", label: "Staff Positions", icon: "Users" },
  {
    id: "staffQualifications",
    label: "Staff Qualifications",
    icon: "UserCheck",
  },
  { id: "admissions", label: "Student Admissions", icon: "Users2" },
  { id: "enrollment", label: "Student Enrollment", icon: "GraduationCap" },
  { id: "documents", label: "Supporting Documents", icon: "FileUp" },
];

const ASSESSMENT_TABS = [
  {
    id: "c1",
    label: "Criterion 1: Curricular & NEP",
    icon: "BookOpen",
    criteria: [1, 2, 3, 4],
  },
  {
    id: "c2",
    label: "Criterion 2: Teaching-Learning",
    icon: "Users",
    criteria: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
  },
  {
    id: "c3",
    label: "Criterion 3: Research Innovation",
    icon: "Lightbulb",
    criteria: [15, 16, 17, 18, 19, 20, 21, 22],
  },
  {
    id: "c4",
    label: "Criterion 4: Infrastructure",
    icon: "Building",
    criteria: [23, 24, 25, 26, 27, 28, 29, 30],
  },
  {
    id: "c5",
    label: "Criterion 5: Student Support",
    icon: "HeartHandshake",
    criteria: [31, 32, 33, 34, 35, 36, 37, 38, 39],
  },
  {
    id: "c6",
    label: "Criterion 6: Governance",
    icon: "Shield",
    criteria: [40, 41, 42, 43, 44, 45, 46, 47],
  },
  {
    id: "c7",
    label: "Criterion 7: Values & Practices",
    icon: "Globe",
    criteria: [48, 49, 50],
  },
  {
    id: "documents",
    label: "Supporting Documents",
    icon: "FileUp",
    criteria: [],
  },
];

const ACTION_PLAN_TABS = [
  {
    id: "c1",
    label: "Criterion 1: Enrolment & Academic",
    icon: "BookOpen",
    criteria: [1, 2, 6, 7],
  },
  {
    id: "c2",
    label: "Criterion 2: Add-On & Skills",
    icon: "Users",
    criteria: [3, 4, 5],
  },
  {
    id: "c3",
    label: "Criterion 3: Faculty",
    icon: "Lightbulb",
    criteria: [8, 9, 10],
  },
  {
    id: "c4",
    label: "Criterion 4: Outcomes & Research",
    icon: "Building",
    criteria: [11, 12, 13, 14, 15],
  },
  {
    id: "c5",
    label: "Criterion 5: Outreach & Infra",
    icon: "HeartHandshake",
    criteria: [16, 17, 18],
  },
  {
    id: "c6",
    label: "Criterion 6: Welfare & Exams",
    icon: "Shield",
    criteria: [19, 20, 21, 22],
  },
  {
    id: "c7",
    label: "Criterion 7: Sports & FDP",
    icon: "Globe",
    criteria: [23, 24, 25, 26],
  },
];

const CollegeFormViewer = ({
  formNameSlug,
  formId,
  collegeCode,
  navigate,
  triggerToast,
  isAdminView = false,
  backPath = null,
  sidebarItems = null,
  sidebarTitle = null,
  topbarMode = "college",
}) => {
  const isProfile = formNameSlug === "college-profile";
  const isActionPlan = formNameSlug === "action-plan";
  const TABS = isProfile
    ? PROFILE_TABS
    : isActionPlan
      ? ACTION_PLAN_TABS
      : ASSESSMENT_TABS;

  const [activeTab, setActiveTab] = useState(0);
  const [data, setData] = useState(isProfile ? {} : { criteria_data: {} });
  const [recordId, setRecordId] = useState(null);
  const [status, setStatus] = useState("draft");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [lastAutosaved, setLastAutosaved] = useState(null);
  const [benchmarks, setBenchmarks] = useState({});
  const [benchmarksLoaded, setBenchmarksLoaded] = useState(false);

  const autoSaveTimerRef = useRef(null);

  // Profile fields validation helper
  const evaluateCompletedProfileTabs = (profileData) => {
    const completed = new Set();
    if (!profileData) return completed;

    if (
      profileData.college_name &&
      profileData.address &&
      profileData.city &&
      profileData.pin
    )
      completed.add(0);

    const p = profileData.communication?.principal;
    const n = profileData.communication?.nodal_officer;
    if (p?.name && p?.mobile && p?.email && n?.name && n?.mobile)
      completed.add(1);

    if (profileData.established_date && profileData.affiliated_university)
      completed.add(2);

    if (
      profileData.location_type &&
      profileData.campus_area &&
      profileData.built_up_area
    )
      completed.add(3);

    if (profileData.programmes_offered?.length > 0) completed.add(4);

    if (profileData.departments?.length > 0) completed.add(5);

    if (
      profileData.staff_positions &&
      Object.keys(profileData.staff_positions).length > 0
    )
      completed.add(6);

    if (
      profileData.staff_qualifications &&
      Object.keys(profileData.staff_qualifications).length > 0
    )
      completed.add(7);

    if (
      profileData.student_admissions?.some(
        (a) => a.year && Object.keys(a).length > 1,
      )
    )
      completed.add(8);

    if (
      profileData.student_enrollment &&
      Object.keys(profileData.student_enrollment).length > 0
    )
      completed.add(9);

    completed.add(10); // Supporting documents default
    return completed;
  };

  // Self assessment validation helper
  const evaluateCompletedAssessmentTabs = (criteriaData) => {
    const completed = new Set();
    if (!criteriaData || Object.keys(criteriaData).length === 0)
      return completed;

    ASSESSMENT_TABS.forEach((tab, index) => {
      let isComplete = true;
      if (tab.criteria && tab.criteria.length > 0) {
        for (const cNum of tab.criteria) {
          const key = `c${cNum}`;
          if (criteriaData[key] === undefined || criteriaData[key] === "") {
            isComplete = false;
            break;
          }
        }
      } else {
        isComplete = false;
      }
      if (isComplete) completed.add(index);
    });

    if (criteriaData._last_doc_update) completed.add(7);
    return completed;
  };

  // Action Plan validation helper
  const evaluateCompletedActionPlanTabs = (criteriaData) => {
    const completed = new Set();
    if (!criteriaData || Object.keys(criteriaData).length === 0)
      return completed;

    ACTION_PLAN_TABS.forEach((tab, index) => {
      let isComplete = true;
      if (tab.criteria && tab.criteria.length > 0) {
        for (const cNum of tab.criteria) {
          const key = `c${cNum}`;
          const cData = criteriaData[key];
          if (
            !cData ||
            cData.baseline === "" ||
            cData.yr1 === "" ||
            cData.yr2 === "" ||
            cData.yr3 === ""
          ) {
            isComplete = false;
            break;
          }
        }
      } else {
        isComplete = false;
      }
      if (isComplete) completed.add(index);
    });

    return completed;
  };

  const getCompletedTabs = () => {
    if (isProfile) return evaluateCompletedProfileTabs(data);
    if (isActionPlan)
      return evaluateCompletedActionPlanTabs(data.criteria_data);
    return evaluateCompletedAssessmentTabs(data.criteria_data);
  };

  const completedTabs = getCompletedTabs();
  const readOnly = isAdminView || status === "submitted";
  const completionPercent = readOnly
    ? 100
    : Math.round((completedTabs.size / TABS.length) * 100);
  const canSubmit = completedTabs.size >= TABS.length; // Action plan has 7 tabs, require all 7 to submit

  // Reset states when form name slug changes
  useEffect(() => {
    setActiveTab(0);
    setData(isProfile ? {} : { criteria_data: {} });
    setRecordId(null);
    setStatus("draft");
    setLastAutosaved(null);
    setIsLoading(true);

    const fetchData = async () => {
      try {
        if (isProfile) {
          const res = await getCollegeProfile(formId || null);
          if (res.data) {
            setData(res.data);
            setRecordId(res.data.id);
            setStatus(res.data.status);
          }
        } else if (isActionPlan) {
          const [res, benchmarksRes] = await Promise.all([
            getActionPlan(formId || null).catch((err) => {
              if (err.status === 404) return { data: null };
              throw err;
            }),
            fetchActionPlanBenchmarks(),
          ]);
          if (res && res.data) {
            setData(res.data);
            setRecordId(res.data.id);
            setStatus(res.data.status);
          }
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
        } else {
          const res = await getSelfAssessment(formId || null);
          if (res.data) {
            setData(res.data);
            setRecordId(res.data.id);
            setStatus(res.data.status);
          }
        }
      } catch (err) {
        if (err.status !== 404) {
          triggerToast(err.message || "Failed to load form details", "error");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [formNameSlug, formId]);

  // Set up Autosave
  useEffect(() => {
    if (readOnly || isLoading || !recordId) return;

    autoSaveTimerRef.current = setInterval(() => {
      handleSave(true);
    }, 60000); // Autosave every 60 seconds

    return () => {
      if (autoSaveTimerRef.current) clearInterval(autoSaveTimerRef.current);
    };
  }, [data, readOnly, recordId, isLoading]);

  // Save changes
  const handleSave = async (isAutoSave = false) => {
    if (readOnly) return recordId;

    // Local validation checks before manual save
    if (!isAutoSave && isProfile) {
      if (activeTab === 0) {
        if (!data.college_name || !data.address || !data.city || !data.pin) {
          triggerToast(
            "Please fill all required fields in Basic Info",
            "error",
          );
          return null;
        }
      } else if (activeTab === 1) {
        const p = data.communication?.principal;
        if (!p?.name || !p?.mobile || !p?.email) {
          triggerToast(
            "Principal Name, Mobile, and Email are required",
            "error",
          );
          return null;
        }
      }
    }

    try {
      if (!isAutoSave) setIsSaving(true);
      const now = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      let currentId = recordId;
      if (isProfile) {
        if (currentId) {
          await updateCollegeProfile(currentId, data);
        } else {
          const res = await saveCollegeProfile(data);
          currentId = res.data.id;
          setRecordId(currentId);
        }
      } else if (isActionPlan) {
        if (currentId) {
          await updateActionPlan(currentId, data);
        } else {
          const res = await saveActionPlan(data);
          currentId = res.data.id;
          setRecordId(currentId);
        }
      } else {
        if (currentId) {
          await updateSelfAssessment(currentId, data);
        } else {
          const res = await saveSelfAssessment(data);
          currentId = res.data.id;
          setRecordId(currentId);
        }
      }

      setLastAutosaved(now);
      if (!isAutoSave) {
        triggerToast("Draft saved successfully", "success");
      }
      return currentId;
    } catch (err) {
      if (!isAutoSave) {
        triggerToast(err.message || "Failed to save draft", "error");
      }
      return null;
    } finally {
      if (!isAutoSave) setIsSaving(false);
    }
  };

  // Submit form
  const handleSubmit = async () => {
    try {
      setIsSaving(true);

      // Save current progress before final submission
      const activeId = await handleSave(true);
      if (!activeId && !readOnly) {
        // If saving failed, abort submission
        return;
      }

      if (isProfile) {
        await submitCollegeProfile(activeId);
        setStatus("submitted");
        triggerToast("Institution Profile submitted successfully!", "success");
      } else if (isActionPlan) {
        await submitActionPlan(activeId);
        setStatus("submitted");
        triggerToast("Annual Action Plan submitted successfully!", "success");
      } else {
        await submitSelfAssessment(activeId);
        setStatus("submitted");
        triggerToast(
          "Self-Assessment criteria sheet submitted successfully!",
          "success",
        );
      }
      setShowConfirmModal(false);
    } catch (err) {
      triggerToast(err.message || "Failed to finalize submission", "error");
      setShowConfirmModal(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCriteriaChange = (updatedCriteria) => {
    setData((prev) => ({ ...prev, criteria_data: updatedCriteria }));
  };

  const renderActiveTabContent = () => {
    if (isProfile) {
      const props = { data, onChange: setData, readOnly };
      const collegeUserId = data.college_user || null;

      switch (activeTab) {
        case 0:
          return <BasicInfoTab {...props} />;
        case 1:
          return <CommunicationTab {...props} />;
        case 2:
          return <InstitutionalDetailsTab {...props} />;
        case 3:
          return <LocationAreaTab {...props} />;
        case 4:
          return <ProgrammesTab {...props} />;
        case 5:
          return <DepartmentsTab {...props} />;
        case 6:
          return <StaffPositionsTab {...props} />;
        case 7:
          return <StaffQualificationsTab {...props} />;
        case 8:
          return <StudentAdmissionsTab {...props} />;
        case 9:
          return <StudentEnrollmentTab {...props} />;
        case 10:
          return <DocumentsTab {...props} collegeUserId={collegeUserId} />;
        default:
          return null;
      }
    } else if (isActionPlan) {
      const props = {
        data: data.criteria_data || {},
        onChange: handleCriteriaChange,
        readOnly,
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
    } else {
      const props = {
        data: data.criteria_data || {},
        onChange: handleCriteriaChange,
        readOnly,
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
    }
  };

  if (isLoading) {
    return (
      <div className={styles.loadingWrapper}>
        <div className={styles.spinner} />
        <p>Loading application details secure connection...</p>
      </div>
    );
  }

  const base = window.location.pathname.includes("/institution/")
    ? "institution"
    : "institutions";

  const content = (
    <div className={styles.viewerRoot}>
      {/* 1. High-Fidelity Breadcrumb Navigation */}
      <div className={styles.breadcrumbHeader}>
        <div className={styles.breadcrumbs}>
          <span
            className={styles.crumbLink}
            onClick={() => {
              if (isAdminView) {
                navigate(backPath || "/admin/dashboard/applications");
              } else {
                navigate(`/${base}/${collegeCode}/dashboard`);
              }
            }}
          >
            Dashboard
          </span>
          <ChevronRight size={14} className={styles.crumbSeparator} />
          <span
            className={styles.crumbLink}
            onClick={() => {
              if (isAdminView) {
                navigate(backPath || "/admin/dashboard/applications");
              } else {
                navigate(`/${base}/${collegeCode}/dashboard/forms`);
              }
            }}
          >
            {isAdminView ? (backPath?.includes("committee") ? "Assignments" : "Applications") : "Forms"}
          </span>
          <ChevronRight size={14} className={styles.crumbSeparator} />
          <span className={styles.crumbActive}>
            {isProfile
              ? "Institution Profile"
              : isActionPlan
                ? "Annual Action Plan"
                : "Self-Assessment"}
          </span>
        </div>

        <button
          className={styles.backBtn}
          onClick={() => {
            if (isAdminView) {
              navigate(backPath || "/admin/dashboard/applications");
            } else {
              navigate(`/${base}/${collegeCode}/dashboard/forms`);
            }
          }}
        >
          <ArrowLeft size={16} />
          <span>{isAdminView ? (backPath?.includes("committee") ? "Back to Assignments" : "Back to Applications") : "Back to Forms"}</span>
        </button>
      </div>

      {/* 2. Form Title & Progress Status Bar */}
      <div className={styles.formMetaPanel}>
        <div className={styles.formMetaInfo}>
          <div className={styles.formHeaderRow}>
            <h2>
              {isProfile
                ? "Annexure I · Institution Profile Form"
                : isActionPlan
                  ? "Annexure III · Annual Action Plan"
                  : "Annexure II · Self-Assessment Sheet"}
            </h2>
            <span className={styles.formIdCode}>{formId}</span>
          </div>
          <p>
            {isProfile
              ? "Provide comprehensive structural data, land records, department strength, and student capacity details."
              : isActionPlan
                ? "Detail baseline values and set targets for the next 3 academic sessions."
                : "Complete and self-score academic standards, NAAC indicator records, and institutional values."}
          </p>
        </div>

        <div className={styles.formProgressWrapper}>
          <div className={styles.progressBarInfo}>
            <span>Form Progress Status</span>
            <span className={styles.progressPercentText}>
              {completionPercent}% Completed
            </span>
          </div>
          <div className={styles.progressBarTrack}>
            <div
              className={styles.progressBarFill}
              style={{
                width: `${completionPercent}%`,
                background: isProfile
                  ? "#3b82f6"
                  : isActionPlan
                    ? "#10b981"
                    : "#f97316",
              }}
            />
          </div>
        </div>
      </div>

      {/* Read-Only Alert Banner */}
      {readOnly && (
        <div className={styles.readOnlyBanner}>
          <AlertCircle size={18} />
          <span>
            This application form has been finalized and submitted in official
            databases. Editing is locked.
          </span>
        </div>
      )}

      {/* 3. Main Desktop Split Panel Layout (Left Stepper + Right Inputs Card) */}
      <div className={styles.splitLayoutContainer}>
        {/* Left Stepper Column */}
        <aside className={styles.stepperSidebar}>
          {TABS.map((tab, idx) => {
            const isCompleted = readOnly || completedTabs.has(idx);
            const isActive = activeTab === idx;
            return (
              <button
                key={tab.id}
                className={`${styles.stepButton} ${isActive ? styles.stepActive : ""} ${isCompleted ? styles.stepCompleted : ""}`}
                onClick={async () => {
                  if (activeTab === idx) return;
                  if (!readOnly && recordId) {
                    await handleSave(true); // Autosave current tab before switching
                  }
                  window.scrollTo({ top: 0, behavior: "smooth" });
                  setActiveTab(idx);
                }}
              >
                <div className={styles.stepNumIcon}>
                  {isCompleted ? (
                    <CheckCircle2 size={16} className={styles.stepDoneCheck} />
                  ) : (
                    <span>{idx + 1}</span>
                  )}
                </div>
                <span className={styles.stepLabelText}>{tab.label}</span>
                {isActive && (
                  <div
                    className={styles.activeStepBar}
                    style={{
                      background: isProfile
                        ? "#3b82f6"
                        : isActionPlan
                          ? "#10b981"
                          : "#f97316",
                    }}
                  />
                )}
              </button>
            );
          })}
        </aside>

        {/* Right Content Column */}
        <main className={styles.formPanelContent}>
          {/* Dynamic Interactive Help Guidance Card */}
          {HELP_TEXTS[formNameSlug]?.[activeTab] && (
            <div
              className={`${styles.helpCard} ${isProfile ? styles.helpProfile : isActionPlan ? styles.helpActionPlan : styles.helpAssessment}`}
            >
              <div className={styles.helpHeader}>
                <div className={styles.helpIcon}>
                  <HelpCircle size={18} />
                </div>
                <h4>
                  Section Guidelines:{" "}
                  {HELP_TEXTS[formNameSlug][activeTab].title}
                </h4>
              </div>
              <div className={styles.helpBody}>
                <p className={styles.helpDesc}>
                  {HELP_TEXTS[formNameSlug][activeTab].guidelines}
                </p>

                {(HELP_TEXTS[formNameSlug][activeTab].requiredDocs ||
                  HELP_TEXTS[formNameSlug][activeTab].proTip) && (
                  <div className={styles.helpDetailsGrid}>
                    {HELP_TEXTS[formNameSlug][activeTab].requiredDocs && (
                      <div className={styles.helpDetailItem}>
                        <span className={styles.helpDetailLabel}>
                          Required Attachments:
                        </span>
                        <span className={styles.helpDetailValue}>
                          {HELP_TEXTS[formNameSlug][activeTab].requiredDocs}
                        </span>
                      </div>
                    )}
                    {HELP_TEXTS[formNameSlug][activeTab].proTip && (
                      <div className={styles.helpDetailItem}>
                        <span className={styles.helpDetailLabel}>
                          Compliance Pro-Tip:
                        </span>
                        <span className={styles.helpDetailValue}>
                          {HELP_TEXTS[formNameSlug][activeTab].proTip}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {renderActiveTabContent()}

          {/* Action Buttons Row */}
          {!readOnly && (
            <div className={styles.actionsPanelFooter}>
              {/* Save Draft */}
              <button
                type="button"
                className={styles.actionButtonSave}
                onClick={() => handleSave(false)}
                disabled={isSaving}
              >
                <Save size={16} />
                <span>{isSaving ? "Saving..." : "Save Draft"}</span>
              </button>

              {/* Save & Next or Submit */}
              {activeTab < TABS.length - 1 ? (
                <button
                  type="button"
                  className={styles.actionButtonNext}
                  style={{
                    background: isProfile
                      ? "#3b82f6"
                      : isActionPlan
                        ? "#10b981"
                        : "#f97316",
                  }}
                  onClick={async () => {
                    const success = await handleSave(false);
                    if (success) {
                      window.scrollTo({ top: 0, behavior: "smooth" });
                      setActiveTab((prev) => prev + 1);
                    }
                  }}
                  disabled={isSaving}
                >
                  <span>Save & Next</span>
                  <ChevronRight size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  className={styles.actionButtonSubmit}
                  onClick={() => setShowConfirmModal(true)}
                  disabled={!canSubmit || isSaving}
                >
                  <Send size={16} />
                  <span>Final Submission</span>
                </button>
              )}

              {/* Autosave Indicators */}
              {lastAutosaved && (
                <div className={styles.autosaveText}>
                  <Sparkles size={12} />
                  <span>Draft autosaved at {lastAutosaved}</span>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleSubmit}
        title={
          isProfile
            ? "Submit Institution Profile Form"
            : isActionPlan
              ? "Submit Annual Action Plan"
              : "Submit Self-Assessment"
        }
        message={
          isActionPlan
            ? "Are you sure you want to finalize and submit this action plan? You will not be able to modify the records post-submission."
            : "Are you sure you want to finalize and submit this form? You will not be able to modify the records post-submission."
        }
        isLoading={isSaving}
      />
    </div>
  );

  if (isAdminView) {
    const topbarTitle = isProfile
      ? "Institution Profile (Annexure I)"
      : isActionPlan
        ? "Annual Action Plan (Annexure III)"
        : "Self-Assessment (Annexure II)";

    return (
      <DashboardLayout
        sidebarItems={sidebarItems}
        sidebarTitle={sidebarTitle || "Admin Portal"}
        topbarTitle={topbarTitle}
        topbarMode={topbarMode}
      >
        {content}
      </DashboardLayout>
    );
  }

  return content;
};

export default CollegeFormViewer;
