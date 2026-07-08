import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Eye, Clock, CheckCircle2, AlertCircle, X,
  FileText, Calendar, Building2, ExternalLink, RefreshCw,
  SlidersHorizontal, ChevronRight, AlertTriangle, XCircle, Info,
  ArrowUpDown, ChevronUp, ChevronDown, Trash2
} from 'lucide-react';
import { fetchApplicationStatus, updateApplicationStatus } from '../../../services/api';
import { formatToIST } from '../../../utils/date';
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
  'Draft': styles.statusReview,
  'Submitted': styles.statusSubmitted,
  'Under Review': styles.statusReview,
  'Shortlisted': styles.statusShortlisted,
  'Approved': styles.statusApproved,
  'Rejected': styles.statusRejected,
  'Resubmitted': styles.statusResubmitted,
  'resubmitted': styles.statusResubmitted,
};

const ApplicationsTab = ({
  applications = [],
  institutions = [],
  kpiStats = [],
  onRefresh = () => {},
  triggerToast = () => {},
  searchQuery: externalSearchQuery,
  setSearchQuery: externalSetSearchQuery,
}) => {
  const navigate = useNavigate();

  // Search, Filter & Sort State
  const [localSearchQuery, setLocalSearchQuery] = useState('');
  const searchQuery = externalSearchQuery !== undefined ? externalSearchQuery : localSearchQuery;
  const setSearchQuery = externalSetSearchQuery !== undefined ? externalSetSearchQuery : setLocalSearchQuery;
  const [selectedDistrict, setSelectedDistrict] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [sortConfig, setSortConfig] = useState({ key: 'collegeName', direction: 'asc' });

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

  // Sort handler
  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Filtered and Sorted Applications
  const filteredAndSortedApps = useMemo(() => {
    // 1. Filter
    const filtered = applications.filter(app => {
      const matchesSearch =
        (app.collegeName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (app.district || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (app.collegeCode || '').toLowerCase().includes(searchQuery.toLowerCase());

      const matchesDistrict = selectedDistrict === 'All' || app.district === selectedDistrict;
      const matchesStatus = selectedStatus === 'All' || app.status === selectedStatus;

      return matchesSearch && matchesDistrict && matchesStatus;
    });

    // 2. Sort
    if (sortConfig.key) {
      filtered.sort((a, b) => {
        let aVal = a[sortConfig.key] || '';
        let bVal = b[sortConfig.key] || '';

        // Clean values for specialized keys
        if (sortConfig.key === 'submittedOn') {
          const parseDate = (dStr) => {
            if (!dStr || dStr === 'N/A') return new Date(0);
            // Expected date format: "22 May 2026"
            return new Date(dStr);
          };
          aVal = parseDate(a.submittedOn).getTime();
          bVal = parseDate(b.submittedOn).getTime();
        } else if (sortConfig.key === 'overall_completion') {
          aVal = a.overall_completion ?? 0;
          bVal = b.overall_completion ?? 0;
        }

        if (typeof aVal === 'string' && typeof bVal === 'string') {
          return sortConfig.direction === 'asc' 
            ? aVal.localeCompare(bVal) 
            : bVal.localeCompare(aVal);
        }

        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  }, [applications, searchQuery, selectedDistrict, selectedStatus, sortConfig]);

  // Check if any filters are active
  const isFilterActive = useMemo(() => {
    return searchQuery !== '' || selectedDistrict !== 'All' || selectedStatus !== 'All';
  }, [searchQuery, selectedDistrict, selectedStatus]);

  // Reset all filters to default
  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedDistrict('All');
    setSelectedStatus('All');
    setSortConfig({ key: 'collegeName', direction: 'asc' });
    triggerToast("Filters cleared.", "success");
  };

  // Helper for progress bar color
  const getProgressColor = (pct) => {
    if (pct < 50) return 'var(--error-color)'; // Red
    if (pct < 85) return '#f59e0b'; // Amber
    return 'var(--success-color)'; // Green
  };

  // Sort arrow renderer
  const renderSortIndicator = (key) => {
    if (sortConfig.key !== key) {
      return <ArrowUpDown size={12} className={styles.sortIconInactive} />;
    }
    return sortConfig.direction === 'asc' 
      ? <ChevronUp size={12} className={styles.sortIconActive} /> 
      : <ChevronDown size={12} className={styles.sortIconActive} />;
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
          <div className={`${styles.statIcon} ${styles.iconApproved}`}>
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
            <div className={styles.titleWithIcon}>
              <SlidersHorizontal size={18} className={styles.titleIcon} />
              <h3>Application Registry</h3>
            </div>
            <p>Search, filter, and review action plan applications from Sanskriti Model Colleges.</p>
          </div>
          
          <div className={styles.headerActions}>
            {isFilterActive && (
              <button 
                className={styles.clearBtn} 
                onClick={handleResetFilters}
                title="Clear all active filters"
              >
                <Trash2 size={13} />
                <span>Clear Filters</span>
              </button>
            )}
            <button 
              className={styles.refreshBtn} 
              onClick={() => {
                onRefresh();
                triggerToast("Syncing application data...", "success");
              }}
            >
              <RefreshCw size={13} />
              <span>Refresh Registry</span>
            </button>
          </div>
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
                placeholder="Search by college name, code, or district..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button className={styles.searchClear} onClick={() => setSearchQuery('')}>
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* District Dropdown */}
          <div className={styles.controlGroup}>
            <span className={styles.controlLabel}>District Filter</span>
            <div className={styles.selectWrapper}>
              <select
                className={styles.selectInput}
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
              >
                {districtsList.map(dist => (
                  <option key={dist} value={dist}>{dist === 'All' ? 'All Districts' : dist}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Status Dropdown */}
          <div className={styles.controlGroup}>
            <span className={styles.controlLabel}>Status Filter</span>
            <div className={styles.selectWrapper}>
              <select
                className={styles.selectInput}
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                {statusesList.map(status => (
                  <option key={status} value={status}>{status === 'All' ? 'All Statuses' : status}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* ── Table Card ── */}
      <div className={styles.tableCard}>
        <div className={styles.tableWrapper}>
          {filteredAndSortedApps.length > 0 ? (
            <table className={styles.appsTable}>
              <thead>
                <tr>
                  <th onClick={() => requestSort('collegeName')} className={styles.sortableHeader}>
                    <div className={styles.headerLabelGroup}>
                      <span>Institution Details</span>
                      {renderSortIndicator('collegeName')}
                    </div>
                  </th>
                  <th onClick={() => requestSort('district')} className={styles.sortableHeader}>
                    <div className={styles.headerLabelGroup}>
                      <span>District</span>
                      {renderSortIndicator('district')}
                    </div>
                  </th>
                  <th onClick={() => requestSort('submittedOn')} className={styles.sortableHeader}>
                    <div className={styles.headerLabelGroup}>
                      <span>Submission Date</span>
                      {renderSortIndicator('submittedOn')}
                    </div>
                  </th>
                  <th onClick={() => requestSort('overall_completion')} className={styles.sortableHeader}>
                    <div className={styles.headerLabelGroup}>
                      <span>Review Progress</span>
                      {renderSortIndicator('overall_completion')}
                    </div>
                  </th>
                  <th onClick={() => requestSort('status')} className={styles.sortableHeader}>
                    <div className={styles.headerLabelGroup}>
                      <span>Status</span>
                      {renderSortIndicator('status')}
                    </div>
                  </th>
                  <th>
                    <span className={styles.nonSortableHeader}>Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSortedApps.map((app, index) => {
                  const statusLabel = app.status || 'Submitted';
                  const badgeClass = STATUS_BADGE_CLASSES[statusLabel] || styles.statusSubmitted;
                  
                  // Safe mapping: try to match college code if we find it in institutions list
                  const matchingInst = institutions.find(inst => inst.name === app.collegeName);
                  const collegeCode = app.collegeCode || matchingInst?.code || `CLG-${1000 + index}`;
                  
                  // Fetch section completion percentage if pre-calculated
                  const overallPct = app.overall_completion ?? 0;

                  return (
                    <tr key={app.collegeUserId || index} className={styles.appsRow}>
                      <td>
                        <div className={styles.collegeCell}>
                          <span className={styles.collegeName}>{app.collegeName}</span>
                          <span className={styles.collegeSub}>Code: {collegeCode}</span>
                        </div>
                      </td>
                      <td>
                        <span className={styles.districtBadge}>{app.district || 'Not Specified'}</span>
                      </td>
                      <td>
                        <div className={styles.dateDisplay}>
                          <Calendar size={14} className={styles.dateIcon} />
                          <span>{formatToIST(app.submittedOn)}</span>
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
                          <span className={styles.statusDot} />
                          {statusLabel}
                        </span>
                      </td>
                      <td>
                        <button 
                          className={styles.actionBtn}
                          onClick={() => {
                            if (!app.collegeUserId || (app.collegeId && app.collegeId.startsWith('NEW-'))) {
                              alert('This institution has not started their application yet.');
                              return;
                            }
                            navigate(`/admin/dashboard/applications/${app.collegeId}`);
                          }}
                          title="Open detailed institutional portfolio view"
                          disabled={!app.collegeUserId || (app.collegeId && app.collegeId.startsWith('NEW-'))}
                        >
                          <Eye size={13} />
                          <span>View Application</span>
                          <ChevronRight size={12} className={styles.btnChevron} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className={styles.emptyState}>
              <AlertTriangle size={40} className={styles.emptyStateIcon} />
              <h4>No matching applications found</h4>
              <p>
                We couldn't find any results matching your search terms. Try clearing filters or revising your query.
              </p>
              {isFilterActive && (
                <button className={styles.emptyStateResetBtn} onClick={handleResetFilters}>
                  Clear Search Filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplicationsTab;
