import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Building2,
  Phone,
  Calendar,
  MapPin,
  BookOpen,
  Users,
  UserCheck,
  GraduationCap,
  Users2,
  Library,
  CheckCircle2,
  AlertCircle,
  Save,
  Send,
  ChevronRight,
  FileUp,
} from "lucide-react";

import BasicInfoTab from "./tabs/BasicInfoTab";
import CommunicationTab from "./tabs/CommunicationTab";
import InstitutionalDetailsTab from "./tabs/InstitutionalDetailsTab";
import LocationAreaTab from "./tabs/LocationAreaTab";
import ProgrammesTab from "./tabs/ProgrammesTab";
import DepartmentsTab from "./tabs/DepartmentsTab";
import StaffPositionsTab from "./tabs/StaffPositionsTab";
import StaffQualificationsTab from "./tabs/StaffQualificationsTab";
import StudentAdmissionsTab from "./tabs/StudentAdmissionsTab";
import StudentEnrollmentTab from "./tabs/StudentEnrollmentTab";
import DocumentsTab from "./tabs/DocumentsTab";

import DashboardLayout from "../../layouts/DashboardLayout";
import Toast from "../../components/Toast/Toast";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import styles from "./CollegeProfileForm.module.css";
import { useAuth } from "../../context/AuthContext";

import {
  getCollegeProfile,
  saveCollegeProfile,
  updateCollegeProfile,
  submitCollegeProfile,
  fetchMyDocuments,
  fetchCollegeDocuments,
} from "../../services/api";

const TABS = [
  { id: "basic", label: "Basic Information", icon: Building2 },
  { id: "communication", label: "Communication Details", icon: Phone },
  { id: "institutional", label: "Institutional Details", icon: Calendar },
  { id: "location", label: "Location & Area", icon: MapPin },
  { id: "programmes", label: "Programmes Offered", icon: BookOpen },
  { id: "departments", label: "Departments", icon: Library },
  { id: "staffPositions", label: "Staff Positions", icon: Users },
  { id: "staffQualifications", label: "Staff Qualifications", icon: UserCheck },
  { id: "admissions", label: "Student Admissions", icon: Users2 },
  { id: "enrollment", label: "Student Enrollment", icon: GraduationCap },
  { id: "documents", label: "Supporting Documents", icon: FileUp },
];

const CollegeProfileForm = ({ readOnly: defaultReadOnly = false }) => {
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
        `/${base}/${code}/dashboard/forms/college-profile/ADM-REG-2026-015`,
        { replace: true },
      );
    }
  }, [user, navigate, institutionCode]);

  const [activeTab, setActiveTab] = useState(0);
  const [data, setData] = useState({});
  const [profileId, setProfileId] = useState(null);
  const [status, setStatus] = useState("draft");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [readOnly, setReadOnly] = useState(defaultReadOnly);
  const [uploadedDocs, setUploadedDocs] = useState([]);

  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const autoSaveTimerRef = useRef(null);

  // Evaluate which tabs have actual required data filled
  const evaluateCompletedTabs = (profileData, docsList = []) => {
    const completed = new Set();
    if (!profileData) return completed;

    // 0: Basic Info
    const stateVal = profileData.state || "Haryana";
    if (
      profileData.college_name &&
      profileData.address &&
      profileData.city &&
      profileData.pin &&
      stateVal &&
      profileData.website
    ) {
      completed.add(0);
    }

    // 1: Communication
    const p = profileData.communication?.principal;
    const vp = profileData.communication?.vicePrincipal;
    if (
      p?.name && p?.telephone && p?.mobile && p?.email &&
      vp?.name && vp?.telephone && vp?.mobile && vp?.email
    ) {
      completed.add(1);
    }

    // 2: Institutional
    const hasStatutory = (profileData.statutory_recognitions || []).length > 0 &&
      profileData.statutory_recognitions.every(rec => 
        rec.authority && rec.recognition_details && rec.institution && 
        rec.programme && rec.date && rec.validity && rec.remarks
      );
    if (
      profileData.established_date &&
      profileData.affiliated_university &&
      hasStatutory
    ) {
      completed.add(2);
    }

    // 3: Location
    if (
      profileData.location_type &&
      profileData.campus_area &&
      profileData.built_up_area
    ) {
      completed.add(3);
    }

    // 4: Programmes
    const hasProgrammes = (profileData.programmes_offered || []).length > 0 &&
      profileData.programmes_offered.every(prog => 
        prog.programme_level && prog.programme_name && prog.duration && 
        prog.entry_qualification && prog.medium_of_instruction && 
        prog.sanctioned_strength !== undefined && prog.sanctioned_strength !== "" && 
        prog.students_admitted !== undefined && prog.students_admitted !== ""
      );
    if (hasProgrammes) {
      completed.add(4);
    }

    // 5: Departments
    const hasDepts = (profileData.departments || []).length > 0 &&
      profileData.departments.every(dept => dept.faculty && dept.department_name);
    if (hasDepts) {
      completed.add(5);
    }

    // 6: Staff Positions
    let staffPositionsFilled = true;
    const categories = ['sanctioned', 'recruited'];
    const types = ['professor', 'associateProfessor', 'assistantProfessor', 'nonTeaching', 'technical'];
    const genders = ['male', 'female'];
    
    if (profileData.staff_positions?.vacant === undefined || profileData.staff_positions?.vacant === "") {
      staffPositionsFilled = false;
    } else {
      for (const cat of categories) {
        for (const type of types) {
          for (const gen of genders) {
            let val;
            if (['professor', 'associateProfessor', 'assistantProfessor'].includes(type)) {
              val = profileData.staff_positions?.[cat]?.teaching?.[type]?.[gen];
            } else {
              val = profileData.staff_positions?.[cat]?.[type]?.[gen];
            }
            if (val === undefined || val === null || val === "") {
              staffPositionsFilled = false;
              break;
            }
          }
          if (!staffPositionsFilled) break;
        }
        if (!staffPositionsFilled) break;
      }
    }
    if (staffPositionsFilled) {
      completed.add(6);
    }

    // 7: Staff Qualifications
    let qualificationsFilled = true;
    const employmentTypes = ['permanent', 'temporary'];
    const qualifications = ['dsclitt', 'phd', 'mphil', 'pgNet'];
    const sqRoles = ['professor', 'associate', 'assistant'];
    const sqGenders = ['m', 'f'];
    
    for (const emp of employmentTypes) {
      for (const qual of qualifications) {
        for (const role of sqRoles) {
          for (const gen of sqGenders) {
            const val = profileData.staff_qualifications?.[emp]?.[qual]?.[role]?.[gen];
            if (val === undefined || val === null || val === "") {
              qualificationsFilled = false;
              break;
            }
          }
          if (!qualificationsFilled) break;
        }
        if (!qualificationsFilled) break;
      }
      if (!qualificationsFilled) break;
    }
    if (qualificationsFilled) {
      completed.add(7);
    }

    // 8: Student Admissions
    const hasAdmissions = (profileData.student_admissions || []).length === 3 &&
      profileData.student_admissions.every(adm => {
        if (!adm.year) return false;
        const categories = ['sc', 'st', 'obc', 'general', 'others'];
        const genders = ['male', 'female'];
        for (const cat of categories) {
          for (const gen of genders) {
            const val = adm[cat]?.[gen];
            if (val === undefined || val === null || val === "") {
              return false;
            }
          }
        }
        return true;
      });
    if (hasAdmissions) {
      completed.add(8);
    }

    // 9: Student Enrollment
    let enrollmentFilled = true;
    const origins = ['sameState', 'otherStates', 'nri', 'foreign'];
    const levels = ['diploma', 'ug', 'pg', 'phd'];
    for (const origin of origins) {
      for (const lvl of levels) {
        const val = profileData.student_enrollment?.[lvl]?.[origin];
        if (val === undefined || val === null || val === "") {
          enrollmentFilled = false;
          break;
        }
      }
      if (!enrollmentFilled) break;
    }
    if (enrollmentFilled) {
      completed.add(9);
    }

    // 10: Supporting Documents
    const requiredTypes = ["affiliation_letter", "naac_certificate"];
    const hasAllDocs = requiredTypes.every((type) =>
      docsList.some((doc) => doc.document_type === type && doc.is_active !== false)
    );
    if (hasAllDocs) {
      completed.add(10);
    }

    return completed;
  };

  const collegeUserId = data.college_user || null;

  // Fetch documents list to evaluate Supporting Documents tab completeness
  useEffect(() => {
    const loadDocs = async () => {
      try {
        let docs;
        if (readOnly && collegeUserId) {
          docs = await fetchCollegeDocuments(collegeUserId);
        } else if (user) {
          docs = await fetchMyDocuments();
        }
        setUploadedDocs(docs || []);
      } catch (err) {
        console.error("Failed to load documents for completeness check:", err);
      }
    };

    if (user) {
      loadDocs();
    }
  }, [collegeUserId, readOnly, data._last_doc_update, user]);

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        // Prevent fetching if id is literally the string "null" or "undefined" due to bad routing
        const validId = id === "null" || id === "undefined" ? null : id;

        const res = await getCollegeProfile(validId);

        if (res.data) {
          setData(res.data);
          setProfileId(res.data.id);
          setStatus(res.data.status);

          if (res.data.status === "submitted") {
            setReadOnly(true);
          }
        }
      } catch (err) {
        if (err.status !== 404) {
          showToast(err.message || "Failed to load profile", "error");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id]);

  // Auto-save
  useEffect(() => {
    if (readOnly) return;

    autoSaveTimerRef.current = setInterval(() => {
      handleSave(true);
    }, 60000); // Auto-save every 60s

    return () => clearInterval(autoSaveTimerRef.current);
  }, [data, readOnly, profileId]);

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
  };

  const validateBasicInfo = () => {
    if (activeTab !== 0) return true;
    const required = ["college_name", "address", "city", "pin", "website"];
    const missing = required.filter(
      (field) => !data[field] || String(data[field]).trim() === "",
    );
    const stateVal = data.state || "Haryana";
    if (missing.length > 0 || !String(stateVal).trim()) {
      showToast("Please fill all required fields in Basic Info", "error");
      return false;
    }
    return true;
  };

  const validateCommunication = () => {
    if (activeTab !== 1) return true;
    const p = data?.communication?.principal;
    const vp = data?.communication?.vicePrincipal;
    if (
      !p?.name || !p?.telephone || !p?.mobile || !p?.email ||
      !vp?.name || !vp?.telephone || !vp?.mobile || !vp?.email
    ) {
      showToast("All fields for Principal and Vice Principal are required", "error");
      return false;
    }
    return true;
  };

  const handleSave = async (isAutoSave = false) => {
    if (readOnly) return;
    if (!isAutoSave) {
      if (!validateBasicInfo() || !validateCommunication()) return;
    }

    try {
      if (!isAutoSave) setIsSaving(true);
      const payload = {
        ...data,
        state: data.state || "Haryana"
      };

      let res;
      if (profileId) {
        res = await updateCollegeProfile(profileId, payload);
      } else {
        res = await saveCollegeProfile(payload);
        setProfileId(res.data.id);
      }

      // No need to set state for completion, it's computed dynamically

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
      await submitCollegeProfile(profileId);
      setStatus("submitted");
      setReadOnly(true);
      setShowConfirmModal(false);
      showToast("Profile submitted successfully!");
    } catch (err) {
      showToast(err.message || "Failed to submit profile", "error");
      setShowConfirmModal(false);
    } finally {
      setIsSaving(false);
    }
  };

  const renderTabContent = () => {
    const props = { data, onChange: setData, readOnly };
    // For admin read-only view, we need the college owner's user ID to fetch their documents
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
  };

  const completedTabs = evaluateCompletedTabs(data, uploadedDocs);
  const completionPercent = readOnly
    ? 100
    : Math.round((completedTabs.size / TABS.length) * 100);
  const canSubmit =
    completedTabs.size === TABS.length && activeTab === TABS.length - 1;

  if (isLoading) {
    return <div className={styles.loader}>Loading...</div>;
  }

  // Define sidebar items based on role (mock)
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
    {
      id: "profile",
      label: "Institution Profile",
      path: "#",
      icon: "Building2",
    },
  ];

  return (
    <DashboardLayout
      sidebarItems={sidebarItems}
      sidebarTitle={
        user?.role === "principal" ? "Institution Portal" : "Admin Portal"
      }
      topbarTitle="Institution Profile (Annexure I)"
      topbarMode={user?.role === "principal" ? "college" : "admin"}
    >
      <div className={styles.pageContainer}>
        {readOnly && (
          <div className={styles.readOnlyBanner}>
            <AlertCircle size={20} />
            <span>
              {status === "submitted"
                ? "This profile has been submitted and is currently in Read-Only mode."
                : "You are viewing this profile in Read-Only mode."}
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

        <div className={styles.layout}>
          <aside className={styles.sidebar}>
            {TABS.map((tab, idx) => {
              const Icon = tab.icon;
              const isSaved = readOnly || completedTabs.has(idx);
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
        title="Submit Institution Profile"
        message="Are you sure you want to submit the Institution Profile? Once submitted, you will not be able to edit this information."
        isLoading={isSaving}
      />
    </DashboardLayout>
  );
};

export default CollegeProfileForm;
