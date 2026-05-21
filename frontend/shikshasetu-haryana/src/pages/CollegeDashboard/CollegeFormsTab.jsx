import React from 'react';
import { 
  Building2, FileSpreadsheet, ArrowRight, CheckCircle2, 
  AlertCircle, MinusCircle, FileText, Sparkles, HelpCircle 
} from 'lucide-react';
import styles from './CollegeDashboard.module.css';

const CollegeFormsTab = ({ backendData, collegeCode, navigate, triggerToast }) => {

  // Dynamic calculation of Profile Form (Annexure I) average completion percentage
  const getProfileCompletion = () => {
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

  // Status mapping and badge renderers
  const getStatusBadge = (status) => {
    if (status === 'submitted') {
      return (
        <span className={`${styles.statusBadge} ${styles.statusSubmitted}`}>
          <CheckCircle2 size={13} />
          Submitted
        </span>
      );
    } else if (status === 'draft') {
      return (
        <span className={`${styles.statusBadge} ${styles.statusDraft}`}>
          <AlertCircle size={13} />
          In Progress
        </span>
      );
    } else {
      return (
        <span className={`${styles.statusBadge} ${styles.statusNotStarted}`}>
          <MinusCircle size={13} />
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
        <h3>Model Sanskriti Scheme Application Forms</h3>
        <p>Complete both Annexure I and Annexure II forms to qualify and submit your institution's application to HSHEC.</p>
      </div>

      {/* Cards Grid */}
      <div className={styles.formsGrid}>
        
        {/* Form 1: College Profile */}
        <div className={styles.formCard}>
          <div className={styles.formCardHeader}>
            <div className={styles.formIconWrapper} style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
              <Building2 size={24} />
            </div>
            <div className={styles.formHeaderMeta}>
              <span className={styles.formIdBadge}>Annexure I · ADM-REG-2026-015</span>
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
              <div className={styles.sectionHeading}>Included Sections:</div>
              <ul className={styles.bulletList}>
                <li>Basic Information & statutory recognitions</li>
                <li>Campus location, land and built-up area</li>
                <li>Academic departments & programs offered</li>
                <li>Sanctioned, recruited and vacant staff positions</li>
                <li>Student enrollment & admissions metrics</li>
              </ul>
            </div>

            {/* Progress Bar */}
            <div className={styles.formProgressSection}>
              <div className={styles.progressText}>
                <span>Form Progress</span>
                <span className={styles.percentText}>{profilePct}%</span>
              </div>
              <div className={styles.formProgressBar}>
                <div 
                  className={styles.formProgressFill} 
                  style={{ width: `${profilePct}%`, background: '#3b82f6' }} 
                />
              </div>
            </div>
          </div>

          <div className={styles.formCardFooter}>
            <button
              type="button"
              className={styles.formActionBtn}
              onClick={() => {
                const base = window.location.pathname.includes('/institution/') ? 'institution' : 'institutions';
                triggerToast("Opening Institutional Profile...", "info");
                navigate(`/${base}/${collegeCode}/dashboard/forms/college-profile/ADM-REG-2026-015`);
              }}
            >
              {profileStatus === 'submitted' ? 'View Profile' : profileStatus === 'draft' ? 'Continue Form' : 'Start Filling'}
              <ArrowRight size={15} />
            </button>
          </div>
        </div>

        {/* Form 2: Self-Assessment */}
        <div className={styles.formCard}>
          <div className={styles.formCardHeader}>
            <div className={styles.formIconWrapper} style={{ background: 'rgba(249, 115, 22, 0.1)', color: '#f97316' }}>
              <FileSpreadsheet size={24} />
            </div>
            <div className={styles.formHeaderMeta}>
              <span className={styles.formIdBadge}>Annexure II · STU-FORM-0001</span>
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
              <div className={styles.sectionHeading}>Included Sections:</div>
              <ul className={styles.bulletList}>
                <li>Criterion 1: Curricular Aspects & Electives</li>
                <li>Criterion 2: Teaching, Learning & Evaluation</li>
                <li>Criterion 3: Research, Innovations & Extension</li>
                <li>Criterion 4: Infrastructure & Learning Resources</li>
                <li>Criterion 5: Student Support & Progression</li>
                <li>Criterion 6: Governance, Leadership & Management</li>
                <li>Criterion 7: Institutional Values & Best Practices</li>
              </ul>
            </div>

            {/* Progress Bar */}
            <div className={styles.formProgressSection}>
              <div className={styles.progressText}>
                <span>Form Progress</span>
                <span className={styles.percentText}>{assessmentPct}%</span>
              </div>
              <div className={styles.formProgressBar}>
                <div 
                  className={styles.formProgressFill} 
                  style={{ width: `${assessmentPct}%`, background: '#f97316' }} 
                />
              </div>
            </div>
          </div>

          <div className={styles.formCardFooter}>
            <button
              type="button"
              className={styles.formActionBtn}
              style={{ background: '#f97316' }}
              onClick={() => {
                const base = window.location.pathname.includes('/institution/') ? 'institution' : 'institutions';
                triggerToast("Opening Self-Assessment criteria sheet...", "info");
                navigate(`/${base}/${collegeCode}/dashboard/forms/self-assessment/STU-FORM-0001`);
              }}
            >
              {assessmentStatus === 'submitted' ? 'View Assessment' : assessmentStatus === 'draft' ? 'Continue Form' : 'Start Assessment'}
              <ArrowRight size={15} />
            </button>
          </div>
        </div>

        {/* Form 3: Annual Action Plan */}
        <div className={styles.formCard}>
          <div className={styles.formCardHeader}>
            <div className={styles.formIconWrapper} style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
              <FileText size={24} />
            </div>
            <div className={styles.formHeaderMeta}>
              <span className={styles.formIdBadge}>Annexure III · STU-FORM-0002</span>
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
              <div className={styles.sectionHeading}>Included Sections:</div>
              <ul className={styles.bulletList}>
                <li>Criterion 1: Enrolment & Academic Structure</li>
                <li>Criterion 2: Add-On Programs & Skill Development</li>
                <li>Criterion 3: Faculty strength & credentials</li>
                <li>Criterion 4: Academic Outcomes & Research grants</li>
                <li>Criterion 5: Outreach, MoUs & computer-student ratios</li>
                <li>Criterion 6: Scholarship support & progression rates</li>
                <li>Criterion 7: Sports, cultural and FDP activities</li>
              </ul>
            </div>

            {/* Progress Bar */}
            <div className={styles.formProgressSection}>
              <div className={styles.progressText}>
                <span>Form Progress</span>
                <span className={styles.percentText}>{actionPlanPct}%</span>
              </div>
              <div className={styles.formProgressBar}>
                <div 
                  className={styles.formProgressFill} 
                  style={{ width: `${actionPlanPct}%`, background: '#10b981' }} 
                />
              </div>
            </div>
          </div>

          <div className={styles.formCardFooter}>
            <button
              type="button"
              className={styles.formActionBtn}
              style={{ background: '#10b981' }}
              onClick={() => {
                const base = window.location.pathname.includes('/institution/') ? 'institution' : 'institutions';
                triggerToast("Opening Annual Action Plan form...", "info");
                navigate(`/${base}/${collegeCode}/dashboard/forms/action-plan/STU-FORM-0002`);
              }}
            >
              {actionPlanStatus === 'submitted' ? 'View Action Plan' : actionPlanStatus === 'draft' ? 'Continue Form' : 'Start Form'}
              <ArrowRight size={15} />
            </button>
          </div>
        </div>

      </div>

      {/* Unified Submission Banner */}
      <div className={styles.overallSubmissionBanner}>
        <div className={styles.bannerInfo}>
          <div className={styles.bannerKicker}>Unified Scheme Application</div>
          <h4 className={styles.bannerTitle}>
            Overall Application Progress · {backendData?.overall_completion || 0}% Complete
          </h4>
          <p className={styles.bannerDesc}>
            Both forms must be 100% completed and submitted in draft form before the overall institution application can be submitted for review.
          </p>
        </div>
        <div className={styles.bannerProgressWrapper}>
          <div className={styles.bannerStatusLabel}>
            Status: <span className={styles.highlightText}>{backendData?.status?.replace('_', ' ').toUpperCase() || 'DRAFT'}</span>
          </div>
          <div className={styles.bannerProgressBar}>
            <div 
              className={styles.bannerProgressFill} 
              style={{ width: `${backendData?.overall_completion || 0}%` }} 
            />
          </div>
          {backendData?.can_submit ? (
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
