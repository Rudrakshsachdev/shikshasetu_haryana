import React, { useState, useMemo } from 'react';
import { SlidersHorizontal, Download, RotateCcw, AlertCircle } from 'lucide-react';
import styles from '../CollegeAdminDashboardV2.module.css';

// Complete mock dataset corresponding to the Haryana Statewide Directory
const COLLEGES_DATA = [
  { code: 'HR001', name: 'Government College Gurugram', district: 'Gurugram', type: 'Government', students: 3240, naac: 'A++', score: 92 },
  { code: 'HR002', name: 'DAV College Karnal', district: 'Karnal', type: 'Private', students: 2890, naac: 'A+', score: 88 },
  { code: 'HR003', name: 'Maharshi Dayanand University Affiliate, Rohtak', district: 'Rohtak', type: 'Government', students: 4120, naac: 'A+', score: 86 },
  { code: 'HR004', name: 'Hindu College Sonipat', district: 'Sonipat', type: 'Private', students: 2110, naac: 'A', score: 84 },
  { code: 'HR005', name: 'Government PG College Hisar', district: 'Hisar', type: 'Government', students: 3680, naac: 'A', score: 82 },
  { code: 'HR006', name: 'S.D. College Ambala Cantt', district: 'Ambala', type: 'Private', students: 1980, naac: 'A', score: 79 },
  { code: 'HR012', name: 'Arya College Panipat', district: 'Panipat', type: 'Private', students: 2230, naac: 'A', score: 81 },
  { code: 'HR007', name: 'Kurukshetra Government College', district: 'Kurukshetra', type: 'Government', students: 2540, naac: 'B++', score: 77 },
  { code: 'HR008', name: 'Vaish College Bhiwani', district: 'Bhiwani', type: 'Private', students: 1640, naac: 'B++', score: 74 },
  { code: 'HR009', name: 'Govt. College Ambala City', district: 'Ambala', type: 'Government', students: 1450, naac: 'B', score: 68 },
  { code: 'HR010', name: 'Faridabad Commerce College', district: 'Faridabad', type: 'Private', students: 950, naac: 'B', score: 62 },
  { code: 'HR011', name: 'Panipat College of Arts', district: 'Panipat', type: 'Private', students: 820, naac: 'C', score: 55 }
];

const ShortlistingTab = ({ triggerToast = () => {} }) => {
  // State for Filters matching the screenshot
  const [minStudents, setMinStudents] = useState(1000);
  const [minScore, setMinScore] = useState(70);
  const [selectedGrades, setSelectedGrades] = useState(['A++', 'A+', 'A']);
  const [collegeType, setCollegeType] = useState('All'); // 'All', 'Government', 'Private'

  // Dynamic state filtering logic
  const filteredColleges = useMemo(() => {
    return COLLEGES_DATA.filter((col) => {
      // 1. Min Students Filter
      if (col.students < minStudents) return false;

      // 2. Min Score Filter
      if (col.score < minScore) return false;

      // 3. Accreditation Grade Checkboxes Filter
      if (selectedGrades.length > 0 && !selectedGrades.includes(col.naac)) return false;
      if (selectedGrades.length === 0) return false;

      // 4. College Type Radio Filter
      if (collegeType !== 'All' && col.type !== collegeType) return false;

      return true;
    });
  }, [minStudents, minScore, selectedGrades, collegeType]);

  // Handle grade checkbox toggle
  const handleGradeToggle = (grade) => {
    if (selectedGrades.includes(grade)) {
      setSelectedGrades(selectedGrades.filter(g => g !== grade));
    } else {
      setSelectedGrades([...selectedGrades, grade]);
    }
  };

  // Reset Filters to default state shown in the mockup
  const handleResetFilters = () => {
    setMinStudents(1000);
    setMinScore(70);
    setSelectedGrades(['A++', 'A+', 'A']);
    setCollegeType('All');
    triggerToast('Filters reset to default view', 'success');
  };

  // Simulate CSV Export
  const handleExportCSV = () => {
    if (filteredColleges.length === 0) {
      triggerToast('No cohort to export', 'warning');
      return;
    }
    const cohortNames = filteredColleges.map(c => c.name).join(', ');
    console.log('Exporting Cohort:', filteredColleges);
    triggerToast(`Exporting cohort of ${filteredColleges.length} institutions to CSV...`, 'success');
  };

  return (
    <div className={styles.tabContentContainer}>
      {/* Upper Title Block */}
      <div className={styles.statsOverviewHeader} style={{ marginBottom: '24px' }}>
        <div className={styles.filterLeft}>
          <span className={styles.greetingKicker} style={{ color: '#64748b' }}>COMPLIANCE TOOL</span>
          <h3 className={styles.greetingTitle} style={{ fontSize: '24px', margin: '4px 0' }}>Shortlist Institutions</h3>
          <p className={styles.greetingSub} style={{ fontSize: '14px', color: '#64748b' }}>
            Build a custom cohort for grants, audits or policy reviews.
          </p>
        </div>
      </div>

      {/* Two-Column Sidebar Split Layout */}
      <div className={styles.shortlistSplitGrid}>
        {/* Left Column: Sidebar Filters */}
        <div className={styles.filterPanelCard}>
          <div className={styles.filterPanelHeader}>
            <SlidersHorizontal size={16} color="#f97316" />
            <span>Filters</span>
          </div>

          <div className={styles.filterDivider} />

          {/* 1. Min Students Filter */}
          <div className={styles.filterSection}>
            <div className={styles.filterSectionHeader}>
              <span className={styles.filterSectionLabel}>MIN. STUDENTS</span>
              <span className={styles.filterSectionValue}>{minStudents.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="0"
              max="5000"
              step="100"
              className={styles.customRangeSlider}
              value={minStudents}
              onChange={(e) => setMinStudents(Number(e.target.value))}
            />
            <div className={styles.sliderLimitsRow}>
              <span>0</span>
              <span>5,000</span>
            </div>
          </div>

          {/* 2. Min Score Filter */}
          <div className={styles.filterSection}>
            <div className={styles.filterSectionHeader}>
              <span className={styles.filterSectionLabel}>MIN. SCORE</span>
              <span className={styles.filterSectionValue}>{minScore}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              className={styles.customRangeSlider}
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
            />
            <div className={styles.sliderLimitsRow}>
              <span>0%</span>
              <span>100%</span>
            </div>
          </div>

          {/* 3. Accreditation Grade Checkboxes */}
          <div className={styles.filterSection}>
            <span className={styles.filterSectionLabel} style={{ marginBottom: '12px', display: 'block' }}>
              ACCREDITATION GRADE
            </span>
            <div className={styles.checkboxGroup}>
              {['Grade A++', 'Grade A+', 'Grade A', 'Grade B++', 'Grade B'].map((gradeLabel) => {
                const gradeCode = gradeLabel.replace('Grade ', '');
                const isChecked = selectedGrades.includes(gradeCode);
                return (
                  <label key={gradeLabel} className={styles.customCheckboxLabel}>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleGradeToggle(gradeCode)}
                      className={styles.realCheckbox}
                    />
                    <span className={`${styles.visualCheckbox} ${isChecked ? styles.checkedVisual : ''}`} />
                    <span className={styles.checkboxText}>{gradeLabel}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* 4. College Type Radios */}
          <div className={styles.filterSection} style={{ marginBottom: 0 }}>
            <span className={styles.filterSectionLabel} style={{ marginBottom: '12px', display: 'block' }}>
              INSTITUTION TYPE
            </span>
            <div className={styles.radioGroup}>
              {[
                { label: 'All Types', value: 'All' },
                { label: 'Government', value: 'Government' },
                { label: 'Private', value: 'Private' }
              ].map((opt) => {
                const isSelected = collegeType === opt.value;
                return (
                  <label key={opt.value} className={styles.customRadioLabel}>
                    <input
                      type="radio"
                      name="collegeType"
                      checked={isSelected}
                      onChange={() => setCollegeType(opt.value)}
                      className={styles.realRadio}
                    />
                    <span className={`${styles.visualRadio} ${isSelected ? styles.selectedVisual : ''}`} />
                    <span className={styles.radioText}>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic Results List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Matches Header Controls Bar */}
          <div className={styles.matchHeaderRow}>
            <span className={styles.matchCountPill}>
              {filteredColleges.length} {filteredColleges.length === 1 ? 'institution' : 'institutions'} match
            </span>
            
            <button className={styles.exportCsvBtn} onClick={handleExportCSV}>
              <Download size={14} />
              <span>Export CSV</span>
            </button>
          </div>

          {/* Table Container Card */}
          <div className={styles.directoryTableCard} style={{ margin: 0, padding: 0 }}>
            {filteredColleges.length > 0 ? (
              <table className={styles.shortlistDirectoryTable}>
                <thead>
                  <tr>
                    <th>INSTITUTION</th>
                    <th>DISTRICT</th>
                    <th>STUDENTS</th>
                    <th style={{ textAlign: 'center' }}>GRADE</th>
                    <th style={{ textAlign: 'center', width: '130px' }}>SCORE</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredColleges.map((col) => {
                    const isHigh = col.score >= 80;
                    return (
                      <tr key={col.code} className={styles.shortlistDirectoryRow}>
                        <td style={{ padding: '16px 20px' }}>
                          <div className={styles.collegeCell}>
                            <span className={styles.collegeNameText} style={{ fontWeight: '700', fontSize: '14.5px', color: '#1e293b' }}>
                              {col.name}
                            </span>
                            <span className={styles.collegeCodeText} style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
                              {col.code} · {col.type}
                            </span>
                          </div>
                        </td>
                        <td style={{ color: '#475569', fontWeight: '500' }}>{col.district}</td>
                        <td style={{ color: '#475569', fontWeight: '500' }}>{col.students.toLocaleString()}</td>
                        <td style={{ textAlign: 'center' }}>
                          <span className={`${styles.shortlistGradeBadge} ${styles[`gradeBadge${col.naac.replace('+', 'Plus')}`]}`}>
                            {col.naac}
                          </span>
                        </td>
                        <td>
                          <div className={styles.shortlistScoreCell}>
                            <span className={`${styles.shortlistScoreBadge} ${isHigh ? styles.scoreGreen : styles.scoreYellow}`}>
                              {col.score}%
                            </span>
                            <div className={styles.shortlistProgressBg}>
                              <div
                                className={`${styles.shortlistProgressFill} ${isHigh ? styles.fillGreen : styles.fillYellow}`}
                                style={{ width: `${col.score}%` }}
                              />
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div className={styles.noResults} style={{ padding: '60px 20px', textAlign: 'center' }}>
                <AlertCircle size={40} color="#94a3b8" style={{ marginBottom: '16px' }} />
                <h4 style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b', margin: '0 0 8px' }}>
                  No Institutions Match Criteria
                </h4>
                <p style={{ color: '#64748b', fontSize: '13.5px', margin: '0 0 20px', maxWidth: '340px', marginLeft: 'auto', marginRight: 'auto' }}>
                  Adjust the range sliders, select additional accreditation grades, or clear type constraints to find institutions.
                </p>
                <button className={styles.resetFiltersBtn} onClick={handleResetFilters}>
                  <RotateCcw size={14} />
                  <span>Reset Filters</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShortlistingTab;
