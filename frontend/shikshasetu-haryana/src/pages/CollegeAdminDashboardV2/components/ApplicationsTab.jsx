import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Eye, Clock, CheckCircle2, AlertCircle, X,
  FileText, Calendar, Building2, ExternalLink, RefreshCw,
  SlidersHorizontal, ChevronRight, AlertTriangle, XCircle, Info
} from 'lucide-react';
import { fetchApplicationStatus, updateApplicationStatus } from '../../../services/api';
import styles from './ApplicationsTab.module.css';

// Technical section key to human-readable label mapping
const SECTION_LABELS = {
  basicInfo: "Basic Profile Information",
  communication: "Communication Address",
  institutionalDetails: "Institutional Category Details",
  statutoryRecognitions: "Statutory Approvals & UGC Compliance",
  locationArea: "Campus Location & Land Details",
  programmesOffered: "Academic Programmes & Degrees",
  departments: "Academic Departments & Units",
  staffPositions: "Sanctioned Teaching & Non-Teaching Staff",
  staffQualifications: "Faculty Credentials & Qualifications",
  studentAdmissions: "Student Intake & Admissions Data",
  studentEnrollment: "Active Student Enrollment Statistics",
  selfAssessmentCriterion1: "NAAC Criteria 1 — Curricular Aspects",
  selfAssessmentCriterion2: "NAAC Criteria 2 — Teaching-Learning & Eval",
  selfAssessmentCriterion3: "NAAC Criteria 3 — Research, Innovation & Ext",
  selfAssessmentCriterion4: "NAAC Criteria 4 — Infrastructure & Learning Res",
  selfAssessmentCriterion5: "NAAC Criteria 5 — Student Support & Progression",
  selfAssessmentCriterion6: "NAAC Criteria 6 — Governance, Leadership & Mgmt",
  selfAssessmentCriterion7: "NAAC Criteria 7 — Institutional Values & Best Practices",
  documents: "Mandatory Document Submissions",
};

// Styling for status badges in the main table
const STATUS_BADGE_CLASSES = {
  'Submitted': styles.statusSubmitted,
  'Under Review': styles.statusReview,
  'Shortlisted': styles.statusShortlisted,
  'Approved': styles.statusApproved,
  'Rejected': styles.statusRejected,
};

const ApplicationsTab = ({
  applications = [],
  institutions = [],
  kpiStats = [],
  onRefresh = () => {},
  triggerToast = () => {},
}) => {
  const navigate = useNavigate();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  // Sidebar Slide-Over State
  const [selectedApp, setSelectedApp] = useState(null);
  const [isSlideOpen, setIsSlideOpen] = useState(false);
  const [activeSlideTab, setActiveSlideTab] = useState('progress'); // 'progress' | 'timeline'
  const [appDetails, setAppDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Update Status Form State
  const [newStatus, setNewStatus] = useState('');
  const [remarks, setRemarks] = useState('');
  const [isSubmittingStatus, setIsSubmittingStatus] = useState(false);

  // Dynamic lists for filter dropdowns
  const districtsList = useMemo(() => {
    const districts = new Set(applications.map(app => app.district).filter(Boolean));
    return ['All', ...Array.from(districts).sort()];
  }, [applications]);

  const statusesList = useMemo(() => {
    const statuses = new Set(applications.map(app => app.status).filter(Boolean));
    return ['All', ...Array.from(statuses).sort()];
  }, [applications]);

  // Derived KPI Stats calculated in real-time from the database records
  const calculatedKPIs = useMemo(() => {
    const total = applications.length;
    const underReview = applications.filter(app => app.status === 'Under Review').length;
    const shortlisted = applications.filter(app => app.status === 'Shortlisted').length;
    const approved = applications.filter(app => app.status === 'Approved').length;
    const rejected = applications.filter(app => app.status === 'Rejected').length;

    return { total, underReview, shortlisted, approved, rejected };
  }, [applications]);

  // Filtered Applications for the table
  const filteredApps = useMemo(() => {
    return applications.filter(app => {
      const matchesSearch =
        (app.collegeName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (app.district || '').toLowerCase().includes(searchQuery.toLowerCase());

      const matchesDistrict = selectedDistrict === 'All' || app.district === selectedDistrict;
      const matchesStatus = selectedStatus === 'All' || app.status === selectedStatus;

      return matchesSearch && matchesDistrict && matchesStatus;
    });
  }, [applications, searchQuery, selectedDistrict, selectedStatus]);

  // Fetch full details when slide-over opens
  useEffect(() => {
    if (!selectedApp) {
      setAppDetails(null);
      return;
    }

    const loadDetails = async () => {
      setLoadingDetails(true);
      try {
        const details = await fetchApplicationStatus(selectedApp.collegeUserId);
        setAppDetails(details);
        setNewStatus(details.status);
        setRemarks('');
      } catch (err) {
        console.error('Error fetching application details', err);
        triggerToast('Failed to load application details.', 'error');
        setIsSlideOpen(false);
      } finally {
        setLoadingDetails(false);
      }
    };

    loadDetails();
  }, [selectedApp, triggerToast]);

  const handleOpenSlideOver = (app) => {
    setSelectedApp(app);
    setIsSlideOpen(true);
    setActiveSlideTab('progress');
  };

  const handleCloseSlideOver = () => {
    setIsSlideOpen(false);
    setTimeout(() => {
      setSelectedApp(null);
      setAppDetails(null);
    }, 300);
  };

  // Submit status update
  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!selectedApp || !newStatus) return;

    setIsSubmittingStatus(true);
    try {
      await updateApplicationStatus(selectedApp.collegeUserId, newStatus, remarks);
      triggerToast('Application status updated successfully!', 'success');
      
      // Refresh parent dashboard data to sync statuses
      onRefresh();
      
      // Re-fetch slide details to update the timeline
      const updatedDetails = await fetchApplicationStatus(selectedApp.collegeUserId);
      setAppDetails(updatedDetails);
      setRemarks('');
    } catch (err) {
      console.error('Error updating status', err);
      triggerToast('Failed to update application status.', 'error');
    } finally {
      setIsSubmittingStatus(false);
    }
  };

  // Helper for progress bar color
  const getProgressColor = (pct) => {
    if (pct < 50) return '#ef4444'; // Red
    if (pct < 85) return '#f59e0b'; // Amber
    return '#10b981'; // Green
  };

  return (
    <div className={styles.container}>
      
      {/* ── Summary Stats Row ── */}
      <div className={styles.statsRow}>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconSubmitted}`}>
            <FileText size={20} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Total Submitted</span>
            <span className={styles.statValue}>{calculatedKPIs.total}</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconReview}`}>
            <Clock size={20} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Under Review</span>
            <span className={styles.statValue}>{calculatedKPIs.underReview}</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconShortlist}`}>
            <CheckCircle2 size={20} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Shortlisted</span>
            <span className={styles.statValue}>{calculatedKPIs.shortlisted}</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconShortlist}`} style={{ backgroundColor: '#ecfdf5', color: '#047857' }}>
            <Building2 size={20} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Approved</span>
            <span className={styles.statValue}>{calculatedKPIs.approved}</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconRejected}`}>
            <XCircle size={20} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Rejected</span>
            <span className={styles.statValue}>{calculatedKPIs.rejected}</span>
          </div>
        </div>
      </div>

      {/* ── Filter Controls Card ── */}
      <div className={styles.filterCard}>
        <div className={styles.filterHeader}>
          <div className={styles.filterTitleGroup}>
            <h3>Application Registry</h3>
            <p>Search, filter, and review action plan applications from Sanskriti Model Colleges.</p>
          </div>
          <button 
            className={styles.actionBtn} 
            onClick={() => {
              onRefresh();
              triggerToast("Syncing application data...", "success");
            }}
            style={{ gap: '8px' }}
          >
            <RefreshCw size={14} /> Refresh Data
          </button>
        </div>

        <div className={styles.controlsRow}>
          {/* Search bar */}
          <div className={`${styles.controlGroup} ${styles.controlGroupFill}`}>
            <span className={styles.controlLabel}>Search Institutions</span>
            <div className={styles.searchInputWrapper}>
              <Search className={styles.searchIcon} size={16} />
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Search by college name or district..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* District Dropdown */}
          <div className={styles.controlGroup}>
            <span className={styles.controlLabel}>District Filter</span>
            <select
              className={styles.selectInput}
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
            >
              {districtsList.map(dist => (
                <option key={dist} value={dist}>{dist}</option>
              ))}
            </select>
          </div>

          {/* Status Dropdown */}
          <div className={styles.controlGroup}>
            <span className={styles.controlLabel}>Status Filter</span>
            <select
              className={styles.selectInput}
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              {statusesList.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* ── Table Card ── */}
      <div className={styles.tableCard}>
        <div className={styles.tableWrapper}>
          {filteredApps.length > 0 ? (
            <table className={styles.appsTable}>
              <thead>
                <tr>
                  <th>Institution Details</th>
                  <th>District</th>
                  <th>Submission Date</th>
                  <th>Progress</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApps.map((app, index) => {
                  const statusLabel = app.status || 'Submitted';
                  const badgeClass = STATUS_BADGE_CLASSES[statusLabel] || styles.statusSubmitted;
                  
                  // Safe mapping: try to match college code if we find it in institutions list
                  const matchingInst = institutions.find(inst => inst.name === app.collegeName);
                  const collegeCode = matchingInst?.code || `CLG-${1000 + index}`;
                  
                  // Fetch section completion percentage if pre-calculated
                  const overallPct = app.overall_completion || 100;

                  return (
                    <tr key={app.collegeUserId || index} className={styles.appsRow}>
                      <td>
                        <div className={styles.collegeCell}>
                          <span className={styles.collegeName}>{app.collegeName}</span>
                          <span className={styles.collegeSub}>Code: {collegeCode}</span>
                        </div>
                      </td>
                      <td style={{ fontWeight: 500 }}>{app.district || 'Not Specified'}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#475569' }}>
                          <Calendar size={14} style={{ opacity: 0.7 }} />
                          <span>{app.submittedOn || 'N/A'}</span>
                        </div>
                      </td>
                      <td>
                        <div className={styles.progressWrapper}>
                          <div className={styles.progressBarBg}>
                            <div 
                              className={styles.progressBarFill} 
                              style={{ 
                                width: `${overallPct}%`, 
                                backgroundColor: getProgressColor(overallPct) 
                              }} 
                            />
                          </div>
                          <span className={styles.progressText}>{overallPct}%</span>
                        </div>
                      </td>
                      <td>
                        <span className={`${styles.statusBadge} ${badgeClass}`}>
                          {statusLabel}
                        </span>
                      </td>
                      <td>
                        <button 
                          className={styles.actionBtn}
                          onClick={() => handleOpenSlideOver(app)}
                        >
                          <Eye size={13} />
                          <span>Review</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div style={{ padding: '64px 24px', textAlign: 'center', color: '#64748b' }}>
              <AlertTriangle size={32} style={{ margin: '0 auto 12px', color: '#94a3b8' }} />
              <h4 style={{ margin: '0 0 4px 0', fontSize: '15px', fontWeight: 600, color: '#334155' }}>
                No Applications Found
              </h4>
              <p style={{ margin: 0, fontSize: '13px' }}>
                Try adjusting your search query or dropdown filters to find records.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── Slide-Over Detail Sidebar ── */}
      {isSlideOpen && selectedApp && (
        <>
          <div className={styles.backdrop} onClick={handleCloseSlideOver} />
          <div className={styles.slideOver}>
            
            {/* Header */}
            <div className={styles.slideHeader}>
              <div>
                <h3 className={styles.slideTitle}>{selectedApp.collegeName}</h3>
                <span className={styles.slideSub}>District: {selectedApp.district || 'Not Specified'}</span>
              </div>
              <button className={styles.closeBtn} onClick={handleCloseSlideOver}>
                <X size={18} />
              </button>
            </div>

            {/* Sidebar Tabs */}
            <div className={styles.detailTabs}>
              <button 
                className={`${styles.detailTabBtn} ${activeSlideTab === 'progress' ? styles.detailTabBtnActive : ''}`}
                onClick={() => setActiveSlideTab('progress')}
              >
                Section Progress
              </button>
              <button 
                className={`${styles.detailTabBtn} ${activeSlideTab === 'timeline' ? styles.detailTabBtnActive : ''}`}
                onClick={() => setActiveSlideTab('timeline')}
              >
                Timeline & Decision
              </button>
            </div>

            {/* Slide Body */}
            <div className={styles.slideBody}>
              {loadingDetails ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '200px', gap: '12px' }}>
                  <RefreshCw size={24} className="animate-spin" style={{ color: '#ea580c' }} />
                  <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500 }}>Fetching application data...</span>
                </div>
              ) : appDetails ? (
                <>
                  {/* TAB 1: SECTION PROGRESS */}
                  {activeSlideTab === 'progress' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      
                      {/* Overall Progress Block */}
                      <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                          <span style={{ fontSize: '13px', fontWeight: 700, color: '#334155' }}>Overall Form Completion</span>
                          <span style={{ fontSize: '15px', fontWeight: 800, color: getProgressColor(appDetails.overall_completion) }}>
                            {appDetails.overall_completion}%
                          </span>
                        </div>
                        <div className={styles.progressBarBg} style={{ height: '8px' }}>
                          <div 
                            className={styles.progressBarFill} 
                            style={{ 
                              width: `${appDetails.overall_completion}%`, 
                              backgroundColor: getProgressColor(appDetails.overall_completion) 
                            }} 
                          />
                        </div>
                      </div>

                      {/* Original Submissions Links */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '4px' }}>
                        <h4 style={{ margin: '0 0 4px', fontSize: '12.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                          Original Form Submissions
                        </h4>
                        
                        {/* College Profile Form Link */}
                        {appDetails.college_profile_id ? (
                          <a 
                            href={`/admin/forms/college-profile/${appDetails.college_profile_id}/${selectedApp.collegeUserId}`}
                            target="_blank" 
                            rel="noopener noreferrer"
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '11px 14px',
                              background: '#ffffff',
                              border: '1px solid #e2e8f0',
                              borderRadius: '8px',
                              textDecoration: 'none',
                              color: '#1e293b',
                              fontSize: '13px',
                              fontWeight: 600,
                              boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
                              transition: 'all 0.15s ease',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.borderColor = '#ea580c';
                              e.currentTarget.style.color = '#ea580c';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.borderColor = '#e2e8f0';
                              e.currentTarget.style.color = '#1e293b';
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <Building2 size={16} style={{ color: '#ea580c' }} />
                              <span>1. College Profile Details</span>
                            </div>
                            <ExternalLink size={14} style={{ opacity: 0.6 }} />
                          </a>
                        ) : (
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '11px 14px',
                            background: '#f8fafc',
                            border: '1px solid #e2e8f0',
                            borderRadius: '8px',
                            color: '#94a3b8',
                            fontSize: '13px',
                          }}>
                            <span>1. College Profile Details (Not Started)</span>
                            <Info size={14} style={{ opacity: 0.5 }} />
                          </div>
                        )}

                        {/* Self Assessment Form Link */}
                        {appDetails.self_assessment_id ? (
                          <a 
                            href={`/admin/forms/self-assessment/${appDetails.self_assessment_id}/${selectedApp.collegeUserId}`}
                            target="_blank" 
                            rel="noopener noreferrer"
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '11px 14px',
                              background: '#ffffff',
                              border: '1px solid #e2e8f0',
                              borderRadius: '8px',
                              textDecoration: 'none',
                              color: '#1e293b',
                              fontSize: '13px',
                              fontWeight: 600,
                              boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
                              transition: 'all 0.15s ease',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.borderColor = '#ea580c';
                              e.currentTarget.style.color = '#ea580c';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.borderColor = '#e2e8f0';
                              e.currentTarget.style.color = '#1e293b';
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <FileText size={16} style={{ color: '#3b82f6' }} />
                              <span>2. Self-Assessment Form</span>
                            </div>
                            <ExternalLink size={14} style={{ opacity: 0.6 }} />
                          </a>
                        ) : (
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '11px 14px',
                            background: '#f8fafc',
                            border: '1px solid #e2e8f0',
                            borderRadius: '8px',
                            color: '#94a3b8',
                            fontSize: '13px',
                          }}>
                            <span>2. Self-Assessment Form (Not Started)</span>
                            <Info size={14} style={{ opacity: 0.5 }} />
                          </div>
                        )}

                        {/* Annual Action Plan Form Link */}
                        {appDetails.annual_action_plan_id ? (
                          <a 
                            href={`/admin/forms/action-plan/${appDetails.annual_action_plan_id}/${selectedApp.collegeUserId}`}
                            target="_blank" 
                            rel="noopener noreferrer"
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '11px 14px',
                              background: '#ffffff',
                              border: '1px solid #e2e8f0',
                              borderRadius: '8px',
                              textDecoration: 'none',
                              color: '#1e293b',
                              fontSize: '13px',
                              fontWeight: 600,
                              boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
                              transition: 'all 0.15s ease',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.borderColor = '#ea580c';
                              e.currentTarget.style.color = '#ea580c';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.borderColor = '#e2e8f0';
                              e.currentTarget.style.color = '#1e293b';
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <SlidersHorizontal size={16} style={{ color: '#10b981' }} />
                              <span>3. Annual Action Plan Grid</span>
                            </div>
                            <ExternalLink size={14} style={{ opacity: 0.6 }} />
                          </a>
                        ) : (
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '11px 14px',
                            background: '#f8fafc',
                            border: '1px solid #e2e8f0',
                            borderRadius: '8px',
                            color: '#94a3b8',
                            fontSize: '13px',
                          }}>
                            <span>3. Annual Action Plan Grid (Not Started)</span>
                            <Info size={14} style={{ opacity: 0.5 }} />
                          </div>
                        )}
                      </div>

                      {/* Detailed Section Wise Progress */}
                      <div className={styles.sectionsList}>
                        <h4 style={{ margin: '8px 0 0', fontSize: '12.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                          Section-wise Completion Breakdowns
                        </h4>
                        {Object.entries(appDetails.section_completion || {}).map(([key, val]) => (
                          <div key={key} className={styles.sectionItem}>
                            <span className={styles.sectionLabel}>{SECTION_LABELS[key] || key}</span>
                            <div className={styles.sectionProgress}>
                              <div className={styles.progressBarBg} style={{ width: '60px', height: '4px' }}>
                                <div 
                                  className={styles.progressBarFill} 
                                  style={{ 
                                    width: `${val}%`, 
                                    backgroundColor: getProgressColor(val) 
                                  }} 
                                />
                              </div>
                              <span className={styles.sectionPercent}>{val}%</span>
                            </div>
                          </div>
                        ))}
                      </div>

                    </div>
                  )}

                  {/* TAB 2: TIMELINE & DECISION */}
                  {activeSlideTab === 'timeline' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                      
                      {/* Timeline */}
                      <div>
                        <h4 style={{ margin: '0 0 16px', fontSize: '13px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                          Application Review Log
                        </h4>
                        
                        {appDetails.status_history && appDetails.status_history.length > 0 ? (
                          <div className={styles.timeline}>
                            {appDetails.status_history.map((hist, i) => {
                              const isLast = i === appDetails.status_history.length - 1;
                              const dateObj = new Date(hist.changed_at);
                              const formattedDate = dateObj.toLocaleDateString('en-IN', {
                                day: 'numeric', month: 'short', year: 'numeric',
                                hour: '2-digit', minute: '2-digit'
                              });

                              return (
                                <div key={i} className={styles.timelineNode}>
                                  <div className={`${styles.timelineDot} ${isLast ? styles.timelineDotActive : ''}`} />
                                  <div className={styles.timelineHeader}>
                                    <span className={styles.timelineStatus}>
                                      {hist.status}
                                    </span>
                                    <span className={styles.timelineDate}>{formattedDate}</span>
                                  </div>
                                  <div className={styles.timelineRemarks}>
                                    {hist.remarks || 'No remarks provided.'}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div style={{ padding: '20px', border: '1px dashed #cbd5e1', borderRadius: '8px', textAlign: 'center', color: '#64748b' }}>
                            No history events recorded yet.
                          </div>
                        )}
                      </div>

                      {/* Decision Panel Form */}
                      <form className={styles.decisionPanel} onSubmit={handleStatusUpdate}>
                        <h4 className={styles.decisionTitle}>Modify Application Status</h4>
                        
                        <div className={styles.formGroup}>
                          <label className={styles.formLabel}>Target Status</label>
                          <select
                            className={styles.formSelect}
                            value={newStatus}
                            onChange={(e) => setNewStatus(e.target.value)}
                            required
                          >
                            <option value="submitted">Submitted</option>
                            <option value="under_review">Under Review</option>
                            <option value="shortlisted">Shortlisted</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        </div>

                        <div className={styles.formGroup}>
                          <label className={styles.formLabel}>Review Remarks & Notes</label>
                          <textarea
                            className={styles.formTextarea}
                            placeholder="Enter notes on the quality check, gaps, deficiencies, or reasoning for shortlisting/rejecting..."
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                            required
                          />
                        </div>

                        <button 
                          type="submit" 
                          className={styles.submitBtn}
                          disabled={isSubmittingStatus}
                        >
                          {isSubmittingStatus ? 'Updating State...' : 'Save Decision'}
                        </button>
                      </form>

                    </div>
                  )}
                </>
              ) : (
                <div style={{ padding: '40px 0', textAlign: 'center', color: '#94a3b8' }}>
                  Failed to fetch details.
                </div>
              )}
            </div>

          </div>
        </>
      )}

    </div>
  );
};

export default ApplicationsTab;
