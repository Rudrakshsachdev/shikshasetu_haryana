import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import MetadataHeader from './components/MetadataHeader';
import FormSectionRenderer from './components/FormSectionRenderer';
import DocumentViewer from './components/DocumentViewer';
import StatusAction from './components/StatusAction';
import ActivityTimeline from './components/ActivityTimeline';
import PremiumLoader from '../../components/PremiumLoader/PremiumLoader';
import { useAuth } from '../../context/AuthContext';
import { getRoleRoutePrefix } from '../../utils/auth';
import {
  getCollegeProfile,
  getSelfAssessment,
  getActionPlan,
  fetchApplicationStatus,
  updateApplicationStatus,
  fetchActionPlanBenchmarks,
} from '../../services/api';
import styles from './ApplicationDetail.module.css';

const ApplicationDetail = () => {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const isMentor = user?.role === 'mentor';
  const backPath = isMentor ? '/mentor/dashboard' : '/admin/dashboard/applications';
  const backText = isMentor ? 'Back to Dashboard' : 'Back to Registry';

  // Page States
  const [formData, setFormData] = useState({});
  const [appStatus, setAppStatus] = useState(null);
  const [benchmarks, setBenchmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Active form tab state
  const [activeFormTab, setActiveFormTab] = useState('college-profile');

  // Virtual active tab state (for local non-form views: 'documents', 'timeline')
  const [virtualTab, setVirtualTab] = useState(null);

  // Review Status submission state
  const [isSubmittingStatus, setIsSubmittingStatus] = useState(false);

  const loadData = async (targetTab = activeFormTab) => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch the application tracking state first using the overall applicationId!
      let trackerData;
      try {
        trackerData = await fetchApplicationStatus(applicationId);
      } catch (trackerErr) {
        // If the application tracker itself doesn't exist, this college hasn't started yet
        const msg = trackerErr?.message || '';
        if (msg.includes('not found') || msg.includes('404')) {
          throw new Error(
            'This institution has not submitted an application yet. ' +
            'No application tracker record was found for this identifier. ' +
            'The college principal needs to begin filling their forms before a review can be initiated.'
          );
        }
        throw trackerErr;
      }
      setAppStatus(trackerData);

      const collegeUserId = trackerData.college_user;
      if (!collegeUserId) {
        throw new Error('This submission does not reference a valid College User ID.');
      }

      // 2. Fetch the active form payload using the resolved sub-form ID from trackerData
      let formPayload = null;
      const normalizedFormName = targetTab.toLowerCase();
      
      let activeFormCode = null;
      if (normalizedFormName === 'college-profile') {
        activeFormCode = trackerData.college_profile_id;
      } else if (normalizedFormName === 'self-assessment') {
        activeFormCode = trackerData.self_assessment_id;
      } else if (normalizedFormName === 'annual-action-plan' || normalizedFormName === 'action-plan') {
        activeFormCode = trackerData.annual_action_plan_id;
      }

      if (activeFormCode && activeFormCode !== "null") {
        if (normalizedFormName === 'college-profile') {
          const res = await getCollegeProfile(activeFormCode);
          formPayload = res.data || res;
        } else if (normalizedFormName === 'self-assessment') {
          const res = await getSelfAssessment(activeFormCode);
          formPayload = res.data || res;
        } else if (normalizedFormName === 'annual-action-plan' || normalizedFormName === 'action-plan') {
          const res = await getActionPlan(activeFormCode);
          formPayload = res.data || res;
        }
      } else {
        // Form has not been initiated yet! Set graceful default empty payload
        formPayload = {
          status: 'not_started',
          college_user: collegeUserId,
        };
      }

      if (!formPayload) {
        throw new Error(`Could not find submissions for ${targetTab} under ID ${applicationId}`);
      }

      setFormData(formPayload);

      // 3. Fetch compliance benchmarks if rendering Action Plan
      if (normalizedFormName === 'annual-action-plan' || normalizedFormName === 'action-plan') {
        try {
          const benchData = await fetchActionPlanBenchmarks();
          setBenchmarks(benchData || []);
        } catch (bErr) {
          console.warn('Failed to load benchmarks. Form will still render.', bErr);
        }
      }

    } catch (err) {
      console.error('Error fetching application detail page:', err);
      setError(err.message || 'An error occurred while loading the application detailed review page.');
    } finally {
      setLoading(false);
    }
  };

  // Trigger load when route parameters or active tab shifts
  useEffect(() => {
    loadData(activeFormTab);
    // Clear virtual tab override on route parameter change
    setVirtualTab(null);
  }, [applicationId, activeFormTab]);

  // Handle status update submission
  const handleUpdateStatus = async (statusValue, remarksText) => {
    if (!appStatus?.college_user) return;
    setIsSubmittingStatus(true);
    try {
      const activeFormId = activeFormTab === 'college-profile'
        ? tabIds.profileId
        : activeFormTab === 'self-assessment'
          ? tabIds.selfAssessmentId
          : tabIds.actionPlanId;

      const updatedTracker = await updateApplicationStatus(
        activeFormId || appStatus.college_user,
        statusValue,
        remarksText
      );
      setAppStatus(updatedTracker);
      // Refresh local page form details to pick up individual form status changes!
      loadData(activeFormTab);
    } catch (err) {
      console.error('Failed to update application status:', err);
      alert(err.message || 'Could not save application review decision.');
    } finally {
      setIsSubmittingStatus(false);
    }
  };

  // Tab mapping config for navigation header
  const tabIds = {
    profileId: appStatus?.college_profile_id || null,
    selfAssessmentId: appStatus?.self_assessment_id || null,
    actionPlanId: appStatus?.annual_action_plan_id || null,
  };

  const handleTabChange = (tabId) => {
    if (['college-profile', 'self-assessment', 'annual-action-plan'].includes(tabId)) {
      setVirtualTab(null);
      const targetCode = tabId === 'college-profile'
        ? tabIds.profileId
        : tabId === 'self-assessment'
          ? tabIds.selfAssessmentId
          : tabIds.actionPlanId;

      if (!targetCode) {
        alert('This sub-form has not been initiated by the institution yet.');
        return;
      }
      setActiveFormTab(tabId);
    } else {
      setVirtualTab(tabId);
    }
  };

  // Loader UI
  if (loading) {
    return <PremiumLoader type="submissions" />;
  }

  // Error UI
  if (error) {
    return (
      <div className={styles.errorContainer}>
        <AlertTriangle size={48} style={{ color: 'var(--error-color)' }} />
        <h3 className={styles.errorTitle}>Detail Loading Failed</h3>
        <p className={styles.errorMessage}>{error}</p>
        <button className={styles.retryBtn} onClick={() => loadData(activeFormTab)}>
          <RefreshCw size={14} />
          <span>Retry Loading</span>
        </button>
      </div>
    );
  }

  const activeHeaderTab = virtualTab || activeFormTab;
  const isFormTab = !virtualTab;

  return (
    <div className={styles.container}>
      {/* 1. Header Metadata & Form Navigator */}
      <MetadataHeader
        collegeName={appStatus?.college_name || formData?.college_name || 'Model Sanskriti College'}
        collegeCode={appStatus?.college_code || formData?.application_id || 'N/A'}
        district={appStatus?.district || formData?.city || formData?.communication?.district || 'Not Specified'}
        status={formData?.status || appStatus?.status}
        applicationId={appStatus?.application_id}
        submittedAt={appStatus?.submitted_at}
        activeTab={activeHeaderTab}
        onTabChange={handleTabChange}
        tabIds={tabIds}
        onBack={() => navigate(backPath)}
        backText={backText}
      />

      {/* 2. Main Page Grid Section */}
      <div className={pageLayoutSelector(activeHeaderTab)}>
        {/* Left main area (either forms or files or full timeline) */}
        <div className={styles.mainContent}>
          {isFormTab && (
            <FormSectionRenderer
              formName={activeFormTab}
              formData={formData}
              benchmarks={benchmarks}
              collegeUserId={appStatus?.college_user}
            />
          )}

          {virtualTab === 'documents' && (
            <DocumentViewer collegeUserId={appStatus?.college_user} />
          )}

          {virtualTab === 'timeline' && (
            <ActivityTimeline history={appStatus?.status_history} />
          )}
        </div>

        {/* Right Sticky Sidebar Panel (Only shown on form/documents view for decision tracking) */}
        {activeHeaderTab !== 'timeline' && (
          <div className={styles.sidePanel}>
            <StatusAction
              currentStatus={formData?.status || appStatus?.status}
              onUpdateStatus={handleUpdateStatus}
              isSubmitting={isSubmittingStatus}
              isMentor={isMentor}
            />
            {/* Quick history timeline component shown on form panels */}
            <ActivityTimeline history={appStatus?.status_history?.slice().reverse().slice(0, 3)} />
          </div>
        )}
      </div>
    </div>
  );
};

// Helper function to dynamically adjust layout columns when timeline has full page layout width
const pageLayoutSelector = (activeTab) => {
  return activeTab === 'timeline' ? styles.pageLayoutFullWidth : styles.pageLayout;
};

export default ApplicationDetail;
