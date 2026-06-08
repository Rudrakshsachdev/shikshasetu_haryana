import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { RefreshCw, AlertTriangle, Star, CheckSquare, Save, Info, AlertCircle } from 'lucide-react';
import MetadataHeader from '../../AdminApplications/components/MetadataHeader';
import FormSectionRenderer from '../../AdminApplications/components/FormSectionRenderer';
import DocumentViewer from '../../AdminApplications/components/DocumentViewer';
import ActivityTimeline from '../../AdminApplications/components/ActivityTimeline';
import PremiumLoader from '../../../components/PremiumLoader/PremiumLoader';
import { useAuth } from '../../../context/AuthContext';
import {
  getCollegeProfile,
  getSelfAssessment,
  getActionPlan,
  fetchApplicationStatus,
  updateApplicationStatus,
  fetchActionPlanBenchmarks,
  getMentorReview,
  saveMentorReview,
} from '../../../services/api';
import styles from '../../AdminApplications/ApplicationDetail.module.css';

const MentorApplicationDetail = () => {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const backPath = '/mentor/dashboard';
  const backText = 'Back to Dashboard';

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

  // Review status submission state
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Mentor Review Fields
  const [reviewDecision, setReviewDecision] = useState('shortlisted'); // 'shortlisted' maps to Recommend, 'rejected' to Not Recommend
  const [observations, setObservations] = useState('');
  const [recommendations, setRecommendations] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(null);
  const [validationError, setValidationError] = useState('');

  const loadData = async (targetTab = activeFormTab) => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch application status tracking
      let trackerData;
      try {
        trackerData = await fetchApplicationStatus(applicationId);
      } catch (trackerErr) {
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

      // 2. Fetch existing mentor review if any
      try {
        const reviewRes = await getMentorReview(collegeUserId);
        if (reviewRes && reviewRes.exists) {
          setReviewDecision(reviewRes.status === 'completed' || reviewRes.status === 'shortlisted' ? 'shortlisted' : 'rejected');
          setObservations(reviewRes.overall_observations || '');
          setRecommendations(reviewRes.recommendations || '');
          if (reviewRes.overall_rating) {
            setRating(reviewRes.overall_rating);
          }
        }
      } catch (rErr) {
        console.warn('Could not load existing mentor review:', rErr);
      }

      // 3. Fetch the active form payload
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
        formPayload = {
          status: 'not_started',
          college_user: collegeUserId,
        };
      }

      if (!formPayload) {
        throw new Error(`Could not find submissions for ${targetTab} under ID ${applicationId}`);
      }

      setFormData(formPayload);

      // 4. Fetch benchmarks if Action Plan tab is active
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

  useEffect(() => {
    loadData(activeFormTab);
    setVirtualTab(null);
  }, [applicationId, activeFormTab]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!observations.trim()) {
      setValidationError('Observations are mandatory. Please provide comments before submitting.');
      return;
    }

    if (!appStatus?.college_user) return;
    setIsSubmittingReview(true);

    try {
      const reviewStatus = reviewDecision === 'shortlisted' ? 'completed' : 'revision_requested';
      
      // 1. Save detailed Mentor Review
      await saveMentorReview(appStatus.college_user, {
        status: reviewStatus,
        overall_observations: observations,
        recommendations: recommendations,
        overall_rating: rating,
      });

      // 2. Update overall Application Status
      const updatedTracker = await updateApplicationStatus(
        appStatus.college_user,
        reviewDecision,
        observations
      );

      setAppStatus(updatedTracker);
      alert('Your review decision and recommendation have been saved successfully.');
      loadData(activeFormTab);
    } catch (err) {
      console.error('Failed to submit mentor review:', err);
      alert(err.message || 'Could not save mentor review recommendation.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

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

  if (loading) {
    return <PremiumLoader type="submissions" />;
  }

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
      <MetadataHeader
        collegeName={appStatus?.college_name || formData?.college_name || 'College Details'}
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

      <div className={activeHeaderTab === 'timeline' ? styles.pageLayoutFullWidth : styles.pageLayout}>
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

        {activeHeaderTab !== 'timeline' && (
          <div className={styles.sidePanel}>
            {/* Mentor Recommendation Form */}
            <div className={styles.decisionPanelCard}>
              <div className={styles.panelHeader}>
                <CheckSquare size={18} className={styles.panelHeaderIcon} />
                <h3 className={styles.panelTitle}>Mentor Recommendation</h3>
              </div>

              <form onSubmit={handleSubmitReview} className={styles.decisionForm}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Your Recommendation</label>
                  <select
                    className={styles.statusDropdownSelect}
                    value={reviewDecision}
                    onChange={(e) => setReviewDecision(e.target.value)}
                    disabled={isSubmittingReview}
                  >
                    <option value="shortlisted">Recommend</option>
                    <option value="rejected">Not Recommend</option>
                  </select>
                </div>

                {/* Star Rating Section */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Overall Rating</label>
                  <div style={{ display: 'flex', gap: '6px', margin: '4px 0' }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(null)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          padding: 0,
                        }}
                      >
                        <Star
                          size={24}
                          fill={(hoverRating !== null ? star <= hoverRating : star <= rating) ? '#f59e0b' : 'none'}
                          stroke={(hoverRating !== null ? star <= hoverRating : star <= rating) ? '#f59e0b' : '#cbd5e1'}
                          style={{ transition: 'all 0.15s ease' }}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Observations & Remarks *</label>
                  <textarea
                    className={styles.remarksTextarea}
                    placeholder="Provide detailed observations and justification for your decision..."
                    value={observations}
                    onChange={(e) => {
                      setObservations(e.target.value);
                      if (e.target.value.trim()) setValidationError('');
                    }}
                    disabled={isSubmittingReview}
                    rows={4}
                    required
                  />
                  {validationError && (
                    <div className={styles.fieldErrorMsg} style={{ color: 'var(--error-color)', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', marginTop: '4px' }}>
                      <AlertCircle size={12} />
                      <span>{validationError}</span>
                    </div>
                  )}
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Specific Recommendations (Optional)</label>
                  <textarea
                    className={styles.remarksTextarea}
                    placeholder="List specific actions or improvement areas for the college..."
                    value={recommendations}
                    onChange={(e) => setRecommendations(e.target.value)}
                    disabled={isSubmittingReview}
                    rows={3}
                  />
                </div>

                <div className={styles.infoTipBox}>
                  <Info size={14} className={styles.infoTipIcon} />
                  <p className={styles.infoTipText}>
                    Recommendations and comments will be logged in the system audit registry and are visible to the principal and other evaluation authorities.
                  </p>
                </div>

                <button
                  type="submit"
                  className={styles.saveStatusBtn}
                  disabled={isSubmittingReview}
                >
                  {isSubmittingReview ? (
                    <>
                      <Save size={16} className={styles.spin} />
                      <span>Saving Recommendation...</span>
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      <span>Submit Review & Rating</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            <ActivityTimeline history={appStatus?.status_history?.slice().reverse().slice(0, 3)} />
          </div>
        )}
      </div>
    </div>
  );
};

export default MentorApplicationDetail;
