import React from 'react';
import { 
  Building2, FileSpreadsheet, ArrowRight, CheckCircle2, 
  AlertCircle, MinusCircle, FileText, Sparkles, HelpCircle,
  Check, Clock, Circle, Lock
} from 'lucide-react';
import styles from './CollegeDashboard.module.css';

const CollegeFormsTab = ({ backendData, collegeCode, navigate, triggerToast }) => {

  // Dynamic calculation of Profile Form (Annexure I) average completion percentage
  const getProfileCompletion = () => {
    const status = backendData?.profile_status;
    if (status && status !== 'draft' && status !== 'not_started') {
      return 100;
    }
    if (backendData?.status && backendData?.status !== 'draft' && backendData?.status !== 'not_started') {
      return 100;
    }
    if (!backendData || !backendData.section_completion) return 0;
    const sections = [
      'basicInfo', 'communication', 'institutionalDetails',
      'statutoryRecognitions', 'locationArea', 'programmesOffered',
      'departments', 'staffPositions', 'staffQualifications',
      'studentAdmissions', 'studentEnrollment'
    ];
    let total = 0;
    sections.forEach(s => {
      total += backendData.section_completion[s]?.completionPercent || 0;
    });
    return Math.round(total / sections.length);
  };

  // Dynamic calculation of Self-Assessment (Annexure II) average completion percentage
  const getAssessmentCompletion = () => {
    const status = backendData?.assessment_status;
    if (status && status !== 'draft' && status !== 'not_started') {
      return 100;
    }
    if (backendData?.status && backendData?.status !== 'draft' && backendData?.status !== 'not_started') {
      return 100;
    }
    if (!backendData || !backendData.section_completion) return 0;
    const sections = [
      'selfAssessmentCriterion1', 'selfAssessmentCriterion2',
      'selfAssessmentCriterion3', 'selfAssessmentCriterion4',
      'selfAssessmentCriterion5', 'selfAssessmentCriterion6',
      'selfAssessmentCriterion7'
    ];
    let total = 0;
    sections.forEach(s => {
      total += backendData.section_completion[s]?.completionPercent || 0;
    });
    return Math.round(total / sections.length);
  };

  const profilePct = getProfileCompletion();
  const assessmentPct = getAssessmentCompletion();
  const actionPlanPct = backendData?.action_plan_completion || 0;
  const actionPlanStatus = backendData?.action_plan_status || (actionPlanPct > 0 ? 'draft' : 'not_started');

  // Helper to dynamically calculate completion status for a group of keys
  const getSectionGroupStatus = (keys) => {
    if (!backendData) return 'not_started';
    
    // If the overall application is submitted, everything is complete
    if (backendData.status && backendData.status !== 'draft' && backendData.status !== 'not_started') {
      return 'complete';
    }

    // Determine if these are profile keys or assessment keys
    const isProfileGroup = keys.some(k => !k.startsWith('selfAssessmentCriterion'));
    if (isProfileGroup) {
      const pStatus = backendData.profile_status;
      if (pStatus && pStatus !== 'draft' && pStatus !== 'not_started') {
        return 'complete';
      }
    } else {
      const aStatus = backendData.assessment_status;
      if (aStatus && aStatus !== 'draft' && aStatus !== 'not_started') {
        return 'complete';
      }
    }

    if (!backendData.section_completion) return 'not_started';
    const completions = keys.map(k => backendData.section_completion[k]);
    const allComplete = completions.every(c => c?.isComplete);
    if (allComplete) return 'complete';
    
    const anyProgress = completions.some(c => (c?.completionPercent || 0) > 0);
    if (anyProgress) return 'in_progress';
    
    return 'not_started';
  };

  // Render a single checklist item with dynamic status icon
  const renderChecklistItem = (label, keys) => {
    const status = getSectionGroupStatus(keys);
    let icon = <Circle size={14} className={styles.checkIconNotStarted} />;
    let itemClass = styles.checkItemNotStarted;

    if (status === 'complete') {
      icon = <Check size={13} className={styles.checkIconComplete} />;
      itemClass = styles.checkItemComplete;
    } else if (status === 'in_progress') {
      icon = <Clock size={13} className={styles.checkIconInProgress} />;
      itemClass = styles.checkItemInProgress;
    }

    return (
      <li className={`${styles.checklistItem} ${itemClass}`}>
        <span className={styles.bulletIconWrapper}>{icon}</span>
        <span className={styles.bulletLabel}>{label}</span>
      </li>
    );
  };

  // Render bullet item for Action Plan
  const renderActionPlanItem = (label) => {
    return (
      <li className={styles.actionPlanBulletItem}>
        <span className={styles.actionPlanBulletIcon}></span>
        <span className={styles.bulletLabel}>{label}</span>
      </li>
    );
  };

  // Status mapping and badge renderers
  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return (
          <span className={`${styles.statusBadge}`} style={{ backgroundColor: '#ecfdf5', color: '#059669', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
            <CheckCircle2 size={12} />
            Approved
          </span>
        );
      case 'resubmitted':
        return (
          <span className={`${styles.statusBadge}`} style={{ backgroundColor: '#f0f9ff', color: '#0284c7', border: '1px solid rgba(14, 165, 233, 0.3)' }}>
            <CheckCircle2 size={12} />
            Resubmitted
          </span>
        );
      case 'submitted':
        return (
          <span className={`${styles.statusBadge} ${styles.statusSubmitted}`}>
            <CheckCircle2 size={12} />
            Submitted
          </span>
        );
      case 'under_review':
        return (
          <span className={`${styles.statusBadge}`} style={{ backgroundColor: '#fffbeb', color: '#d97706', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
            <Clock size={12} />
            Under Review
          </span>
        );
      case 'shortlisted':
        return (
          <span className={`${styles.statusBadge}`} style={{ backgroundColor: '#f5f3ff', color: '#7c3aed', border: '1px solid rgba(139, 92, 246, 0.3)' }}>
            <Sparkles size={12} />
            Shortlisted
          </span>
        );
      case 'rejected':
        return (
          <span className={`${styles.statusBadge}`} style={{ backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
            <AlertCircle size={12} />
            Returned
          </span>
        );
      case 'draft':
        return (
          <span className={`${styles.statusBadge} ${styles.statusDraft}`}>
            <AlertCircle size={12} />
            In Progress
          </span>
        );
      default:
        return (
          <span className={`${styles.statusBadge} ${styles.statusNotStarted}`}>
            <MinusCircle size={12} />
            Not Started
          </span>
        );
    }
  };

  // Profile status fallback
  const profileStatus = backendData?.profile_status || (profilePct > 0 ? 'draft' : 'not_started');
  const assessmentStatus = backendData?.assessment_status || (assessmentPct > 0 ? 'draft' : 'not_started');

  return (
    <div className={styles.formsTabRoot}>
      
      {/* Tab Header */}
      <div className={styles.statsOverviewHeader}>
        <span className={styles.tabKicker}>HSHEC Accreditation Process</span>
        <h3>Model Sanskriti Scheme Application Forms</h3>
        <p>Complete both Annexure I and Annexure II forms to qualify and submit your institution's application to HSHEC.</p>
      </div>

      {/* Cards Grid */}
      <div className={styles.formsGrid}>
        
        {/* Form 1: College Profile */}
        <div className={`${styles.formCard} ${styles.profileCard}`}>
          <div className={styles.formCardAccentBar} style={{ background: 'linear-gradient(90deg, #3b82f6, #60a5fa)' }} />
          <div className={styles.formCardHeader}>
            <div className={styles.formIconWrapper} style={{ background: 'rgba(59, 130, 246, 0.08)', color: '#3b82f6', boxShadow: '0 0 15px rgba(59, 130, 246, 0.15)' }}>
              <Building2 size={22} />
            </div>
            <div className={styles.formHeaderMeta}>
              <span className={styles.formIdBadge}>Annexure I · {backendData?.college_profile_id || "Pending"}</span>
              {getStatusBadge(profileStatus)}
            </div>
          </div>

          <div className={styles.formCardBody}>
            <h4 className={styles.formCardTitle}>Institution Profile Form</h4>
            <p className={styles.formCardDesc}>
              Submit primary details of the institution, campus area, student strength, statutory recognitions, staff recruitment grids, and qualifications.
            </p>

            {/* Included Sections List */}
            <div className={styles.formSectionsList}>
              <div className={styles.sectionHeading}>Included Sections Progress:</div>
              <ul className={styles.bulletList}>
                {renderChecklistItem("Basic Information & statutory recognitions", ['basicInfo', 'communication', 'institutionalDetails', 'statutoryRecognitions'])}
                {renderChecklistItem("Campus location, land and built-up area", ['locationArea'])}
                {renderChecklistItem("Academic departments & programs offered", ['departments', 'programmesOffered'])}
                {renderChecklistItem("Sanctioned, recruited and vacant staff positions", ['staffPositions', 'staffQualifications'])}
                {renderChecklistItem("Student enrollment & admissions metrics", ['studentEnrollment', 'studentAdmissions'])}
              </ul>
            </div>

            {/* Progress Bar */}
            <div className={styles.formProgressSection}>
              <div className={styles.progressText}>
                <span>Form Progress</span>
                <span className={`${styles.percentText} ${styles.percentBlue}`}>{profilePct}%</span>
              </div>
              <div className={styles.formProgressBar}>
                <div 
                  className={`${styles.formProgressFill} ${styles.progressFillBlue}`} 
                  style={{ width: `${profilePct}%`, background: 'linear-gradient(90deg, #3b82f6, #60a5fa)' }} 
                />
              </div>
            </div>
          </div>

          <div className={styles.formCardFooter}>
            <button
              type="button"
              className={`${styles.formActionBtn} ${styles.btnBlue}`}
              onClick={() => {
                const base = window.location.pathname.includes('/institution/') ? 'institution' : 'institutions';
                triggerToast("Opening Institutional Profile...", "info");
                navigate(`/${base}/${collegeCode}/dashboard/forms/college-profile/${backendData?.college_profile_id || 'new'}`);
              }}
            >
              <span>{backendData?.can_edit_profile ? 'Edit Profile (Override Active)' : (profileStatus === 'submitted' || profileStatus === 'resubmitted') ? 'View Profile' : profileStatus === 'draft' ? 'Continue Form' : 'Start Filling'}</span>
              <ArrowRight size={15} className={styles.arrowIcon} />
            </button>
          </div>
        </div>

        {/* Form 2: Self-Assessment */}
        <div className={`${styles.formCard} ${styles.assessmentCard}`}>
          <div className={styles.formCardAccentBar} style={{ background: 'linear-gradient(90deg, #f97316, #fb923c)' }} />
          <div className={styles.formCardHeader}>
            <div className={styles.formIconWrapper} style={{ background: 'rgba(249, 115, 22, 0.08)', color: '#f97316', boxShadow: '0 0 15px rgba(249, 115, 22, 0.15)' }}>
              <FileSpreadsheet size={22} />
            </div>
            <div className={styles.formHeaderMeta}>
              <span className={styles.formIdBadge}>Annexure II · {backendData?.self_assessment_id || "Pending"}</span>
              {getStatusBadge(assessmentStatus)}
            </div>
          </div>

          <div className={styles.formCardBody}>
            <h4 className={styles.formCardTitle}>Self-Assessment Sheet</h4>
            <p className={styles.formCardDesc}>
              Provide comprehensive details for all 50 quality indicators across 7 NAAC criteria including curricular plans, research outputs, and student extensions.
            </p>

            {/* Included Sections List */}
            <div className={styles.formSectionsList}>
              <div className={styles.sectionHeading}>Included Sections Progress:</div>
              <ul className={styles.bulletList}>
                {renderChecklistItem("Criterion 1: Curricular Aspects & Electives", ['selfAssessmentCriterion1'])}
                {renderChecklistItem("Criterion 2: Teaching, Learning & Evaluation", ['selfAssessmentCriterion2'])}
                {renderChecklistItem("Criterion 3: Research, Innovations & Extension", ['selfAssessmentCriterion3'])}
                {renderChecklistItem("Criterion 4: Infrastructure & Learning Resources", ['selfAssessmentCriterion4'])}
                {renderChecklistItem("Criterion 5: Student Support & Progression", ['selfAssessmentCriterion5'])}
                {renderChecklistItem("Criterion 6: Governance, Leadership & Management", ['selfAssessmentCriterion6'])}
                {renderChecklistItem("Criterion 7: Institutional Values & Best Practices", ['selfAssessmentCriterion7'])}
              </ul>
            </div>

            {/* Progress Bar */}
            <div className={styles.formProgressSection}>
              <div className={styles.progressText}>
                <span>Form Progress</span>
                <span className={`${styles.percentText} ${styles.percentOrange}`}>{assessmentPct}%</span>
              </div>
              <div className={styles.formProgressBar}>
                <div 
                  className={`${styles.formProgressFill} ${styles.progressFillOrange}`} 
                  style={{ width: `${assessmentPct}%`, background: 'linear-gradient(90deg, #f97316, #fb923c)' }} 
                />
              </div>
            </div>
          </div>

          <div className={styles.formCardFooter}>
            <button
              type="button"
              className={`${styles.formActionBtn} ${styles.btnOrange}`}
              onClick={() => {
                const base = window.location.pathname.includes('/institution/') ? 'institution' : 'institutions';
                triggerToast("Opening Self-Assessment criteria sheet...", "info");
                navigate(`/${base}/${collegeCode}/dashboard/forms/self-assessment/${backendData?.self_assessment_id || 'new'}`);
              }}
            >
              <span>{backendData?.can_edit_assessment ? 'Edit Assessment (Override Active)' : (assessmentStatus === 'submitted' || assessmentStatus === 'resubmitted') ? 'View Assessment' : assessmentStatus === 'draft' ? 'Continue Form' : 'Start Assessment'}</span>
              <ArrowRight size={15} className={styles.arrowIcon} />
            </button>
          </div>
        </div>

        {/* Form 3: Annual Action Plan */}
        <div className={`${styles.formCard} ${styles.actionPlanCard}`}>
          <div className={styles.formCardAccentBar} style={{ background: 'linear-gradient(90deg, #10b981, #34d399)' }} />
          <div className={styles.formCardHeader}>
            <div className={styles.formIconWrapper} style={{ background: 'rgba(16, 185, 129, 0.08)', color: '#10b981', boxShadow: '0 0 15px rgba(16, 185, 129, 0.15)' }}>
              <FileText size={22} />
            </div>
            <div className={styles.formHeaderMeta}>
              <span className={styles.formIdBadge}>Annexure III · {backendData?.annual_action_plan_id || "Pending"}</span>
              {getStatusBadge(actionPlanStatus)}
            </div>
          </div>

          <div className={styles.formCardBody}>
            <h4 className={styles.formCardTitle}>Annual Action Plan Form</h4>
            <p className={styles.formCardDesc}>
              Detail baseline values and set future academic, infrastructure, research, and outreach targets across 26 institutional key performance indicators.
            </p>

            {/* Included Sections List */}
            <div className={styles.formSectionsList}>
              <div className={styles.sectionHeading}>Included Target Areas:</div>
              <ul className={styles.bulletList}>
                {renderActionPlanItem("Criterion 1: Enrolment & Academic Structure")}
                {renderActionPlanItem("Criterion 2: Add-On Programs & Skill Development")}
                {renderActionPlanItem("Criterion 3: Faculty strength & credentials")}
                {renderActionPlanItem("Criterion 4: Academic Outcomes & Research grants")}
                {renderActionPlanItem("Criterion 5: Outreach, MoUs & computer-student ratios")}
                {renderActionPlanItem("Criterion 6: Scholarship support & progression rates")}
                {renderActionPlanItem("Criterion 7: Sports, cultural and FDP activities")}
              </ul>
            </div>

            {/* Progress Bar */}
            <div className={styles.formProgressSection}>
              <div className={styles.progressText}>
                <span>Form Progress</span>
                <span className={`${styles.percentText} ${styles.percentGreen}`}>{actionPlanPct}%</span>
              </div>
              <div className={styles.formProgressBar}>
                <div 
                  className={`${styles.formProgressFill} ${styles.progressFillGreen}`} 
                  style={{ width: `${actionPlanPct}%`, background: 'linear-gradient(90deg, #10b981, #34d399)' }} 
                />
              </div>
            </div>
          </div>

          <div className={styles.formCardFooter}>
            <button
              type="button"
              className={`${styles.formActionBtn} ${styles.btnGreen}`}
              onClick={() => {
                const base = window.location.pathname.includes('/institution/') ? 'institution' : 'institutions';
                triggerToast("Opening Annual Action Plan form...", "info");
                navigate(`/${base}/${collegeCode}/dashboard/forms/action-plan/${backendData?.annual_action_plan_id || 'new'}`);
              }}
            >
              <span>{backendData?.can_edit_action_plan ? 'Edit Action Plan (Override Active)' : (actionPlanStatus === 'submitted' || actionPlanStatus === 'resubmitted') ? 'View Action Plan' : actionPlanStatus === 'draft' ? 'Continue Form' : 'Start Form'}</span>
              <ArrowRight size={15} className={styles.arrowIcon} />
            </button>
          </div>
        </div>

      </div>

      {/* Unified Submission Banner */}
      <div className={styles.overallSubmissionBanner}>
        <div className={styles.bannerInfo}>
          <div className={styles.bannerKicker}>Unified Scheme Application</div>
          <h4 className={styles.bannerTitle}>
            {backendData?.status === 'approved' 
              ? 'Application Approved & Verified'
              : backendData?.status === 'submitted' || backendData?.status === 'under_review' || backendData?.status === 'shortlisted' || backendData?.status === 'resubmitted'
              ? 'Application Under State Review'
              : backendData?.status === 'rejected'
              ? 'Application Returned for Revision'
              : `Overall Application Progress · ${backendData?.overall_completion || 0}% Complete`}
          </h4>
          <p className={styles.bannerDesc}>
            {backendData?.status === 'approved'
              ? 'Your institution has successfully completed all quality benchmarks and has been officially approved under the Model Sanskriti Scheme.'
              : backendData?.status === 'submitted' || backendData?.status === 'under_review' || backendData?.status === 'shortlisted' || backendData?.status === 'resubmitted'
              ? 'Your completed profile, self-assessment, and annual action plan have been secured and are locked in read-only mode during the review cycle.'
              : backendData?.status === 'rejected'
              ? 'The committee has returned your application with notes. Please update the flagged parameters and resubmit your forms.'
              : 'Both forms must be 100% completed and submitted in draft form before the overall institution application can be submitted for review.'}
          </p>
        </div>
        <div className={styles.bannerProgressWrapper}>
          <div className={styles.bannerStatusLabel}>
            Status: <span className={styles.highlightText} style={{ color: backendData?.status === 'approved' ? '#34d399' : backendData?.status === 'rejected' ? '#f87171' : '#f97316' }}>{backendData?.status?.replace('_', ' ').toUpperCase() || 'DRAFT'}</span>
          </div>
          <div className={styles.bannerProgressBar}>
            <div 
              className={styles.bannerProgressFill} 
              style={{ 
                width: `${backendData?.overall_completion || 0}%`,
                background: backendData?.status === 'approved' 
                  ? 'linear-gradient(90deg, #10b981, #34d399)' 
                  : backendData?.status === 'submitted' || backendData?.status === 'under_review' || backendData?.status === 'shortlisted' || backendData?.status === 'resubmitted'
                  ? 'linear-gradient(90deg, #3b82f6, #60a5fa)'
                  : backendData?.status === 'rejected'
                  ? 'linear-gradient(90deg, #ef4444, #f87171)'
                  : 'linear-gradient(90deg, #f97316, #fb923c)'
              }} 
            />
          </div>
          {backendData?.status === 'approved' ? (
            <div className={styles.bannerAlertSuccess} style={{ backgroundColor: 'rgba(16, 185, 129, 0.12)', borderColor: 'rgba(16, 185, 129, 0.2)', color: '#34d399' }}>
              <CheckCircle2 size={16} />
              <span>Application approved! All criteria have been successfully verified by HSHEC.</span>
            </div>
          ) : backendData?.status === 'submitted' || backendData?.status === 'under_review' || backendData?.status === 'shortlisted' || backendData?.status === 'resubmitted' ? (
            <div className={styles.bannerAlertSuccess} style={{ backgroundColor: 'rgba(59, 130, 246, 0.12)', borderColor: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa' }}>
              <Clock size={16} />
              <span>Application submitted! Currently under active HSHEC administrative review.</span>
            </div>
          ) : backendData?.status === 'rejected' ? (
            <div className={styles.bannerAlertWarning} style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.2)', color: '#f87171' }}>
              <AlertCircle size={16} />
              <span>Returned with remarks. Please review comments in the "My Submissions" tab.</span>
            </div>
          ) : backendData?.can_submit ? (
            <div className={styles.bannerAlertSuccess}>
              <Sparkles size={16} />
              <span>Ready for final submission! Go to the home dashboard overview to finalize.</span>
            </div>
          ) : (
            <div className={styles.bannerAlertWarning}>
              <HelpCircle size={16} />
              <span>Please fill all sections of both forms to enable submission.</span>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default CollegeFormsTab;
