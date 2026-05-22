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
                  const collegeCode = app.collegeCode || matchingInst?.code || `CLG-${1000 + index}`;
                  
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
                          onClick={() => navigate(`/admin/dashboard/applications/college-profile/${app.collegeId}/view`)}
                        >
                          <Eye size={13} />
                          <span>View Application</span>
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



    </div>
  );
};

export default ApplicationsTab;
