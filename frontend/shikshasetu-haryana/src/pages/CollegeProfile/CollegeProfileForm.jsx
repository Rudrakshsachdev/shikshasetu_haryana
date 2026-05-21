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

  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const autoSaveTimerRef = useRef(null);

  // Evaluate which tabs have actual required data filled
  const evaluateCompletedTabs = (profileData) => {
    const completed = new Set();
    if (!profileData) return completed;

    // 0: Basic Info
    if (
      profileData.college_name &&
      profileData.address &&
      profileData.city &&
      profileData.pin
    ) {
      completed.add(0);
    }

    // 1: Communication
    const p = profileData.communication?.principal;
    if (p?.name && p?.mobile && p?.email) {
      completed.add(1);
    }

    // 2: Institutional
    if (
      profileData.established_date ||
      profileData.affiliated_university ||
      profileData.statutory_recognitions?.length > 0
    ) {
      completed.add(2);
    }

    // 3: Location
    if (
      profileData.location_type ||
      profileData.campus_area ||
      profileData.built_up_area
    ) {
      completed.add(3);
    }

    // 4: Programmes
    if (profileData.programmes_offered?.length > 0) {
      completed.add(4);
    }

    // 5: Departments
    if (profileData.departments?.length > 0) {
      completed.add(5);
    }

    // 6: Staff Positions
    if (
      profileData.staff_positions &&
      Object.keys(profileData.staff_positions).length > 0
    ) {
      completed.add(6);
    }

    // 7: Staff Qualifications
    if (
      profileData.staff_qualifications &&
      Object.keys(profileData.staff_qualifications).length > 0
    ) {
      completed.add(7);
    }

    // 8: Student Admissions
    if (
      profileData.student_admissions?.some(
        (a) => a.year && Object.keys(a).length > 1,
      )
    ) {
      completed.add(8);
    }

    // 9: Student Enrollment
    if (
      profileData.student_enrollment &&
      Object.keys(profileData.student_enrollment).length > 0
    ) {
      completed.add(9);
    }

    // 10: Documents
    // Document validation is handled at the overall application submission level.
    // Marking it complete here so users who uploaded docs in a previous session aren't stuck at 91%.
    completed.add(10);

    return completed;
  };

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
    const required = ["college_name", "address", "city", "pin", "state"];
    const missing = required.filter(
      (field) => !data[field] || data[field].trim() === "",
    );
    if (missing.length > 0) {
      showToast("Please fill all required fields in Basic Info", "error");
      return false;
    }
    return true;
  };

  const validateCommunication = () => {
    if (activeTab !== 1) return true;
    const p = data?.communication?.principal;
    if (!p?.name || !p?.mobile || !p?.email) {
      showToast("Principal Name, Mobile, and Email are required", "error");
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

      let res;
      if (profileId) {
        res = await updateCollegeProfile(profileId, data);
      } else {
        res = await saveCollegeProfile(data);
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

  const completedTabs = evaluateCompletedTabs(data);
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
