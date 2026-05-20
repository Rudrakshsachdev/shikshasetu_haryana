import React, { useState, useMemo } from 'react';
import { Search, Award, BookOpen, AlertCircle, XCircle, RotateCcw, AlertTriangle } from 'lucide-react';
import styles from '../CollegeAdminDashboardV2.module.css';

// 9 detailed college accreditation records from Haryana Statewide Directory
const ACCREDITATION_RECORDS = [
  { code: 'AC001', name: 'Govt. College Ambala City', district: 'Ambala', type: 'Govt', grade: 'A+', validUntil: '2026-27', nextVisit: 'Mar 2027', status: 'Active' },
  { code: 'AC002', name: 'MDU Rohtak Arts', district: 'Rohtak', type: 'Govt', grade: 'A', validUntil: '2026-27', nextVisit: 'Jan 2027', status: 'Active' },
  { code: 'AC003', name: 'Faridabad Commerce College', district: 'Faridabad', type: 'Private', grade: 'A', validUntil: '2025-26', nextVisit: 'Nov 2025', status: 'Expired' },
  { code: 'AC004', name: 'Sonipat Tech College', district: 'Sonipat', type: 'Private', grade: 'B+', validUntil: '2026-27', nextVisit: 'Apr 2027', status: 'Active' },
  { code: 'AC005', name: 'Kurukshetra Pvt. College', district: 'Kurukshetra', type: 'Private', grade: 'B+', validUntil: '2025-26', nextVisit: 'Dec 2025', status: 'Expired' },
  { code: 'AC006', name: 'Panipat College of Arts', district: 'Panipat', type: 'Private', grade: 'C', validUntil: '2024-25', nextVisit: 'Overdue', status: 'Expired' },
  { code: 'AC007', name: 'Gurugram Govt Science College', district: 'Gurugram', type: 'Govt', grade: 'A+', validUntil: '2027-28', nextVisit: 'Oct 2027', status: 'Active' },
  { code: 'AC008', name: 'Karnal Women\'s College', district: 'Karnal', type: 'Govt', grade: 'B', validUntil: '2026-27', nextVisit: 'Sep 2027', status: 'Active' },
  { code: 'AC009', name: 'Hisar Technical Institute', district: 'Hisar', type: 'Private', grade: 'N/A', validUntil: 'Pending', nextVisit: 'Pending Visit', status: 'Pending' }
];

// Grade distribution data based on 342 colleges statewide
const GRADE_DISTRIBUTION = [
  { grade: 'A+', count: 18, color: '#0f4b32', textColor: '#ffffff' },
  { grade: 'A', count: 44, color: '#16a34a', textColor: '#ffffff' },
  { grade: 'B+', count: 82, color: '#2563eb', textColor: '#ffffff' },
  { grade: 'B', count: 72, color: '#0ea5e9', textColor: '#ffffff' },
  { grade: 'C', count: 75, color: '#ea580c', textColor: '#ffffff' },
  { grade: 'N/A', count: 51, color: '#dc2626', textColor: '#ffffff' }
];

const AccreditationTab = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [gradeFilter, setGradeFilter] = useState('All');

  // Filtered colleges for the list
  const filteredRecords = useMemo(() => {
    return ACCREDITATION_RECORDS.filter(rec => {
      const matchesSearch = rec.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            rec.district.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesType = typeFilter === 'All' || rec.type === typeFilter;
      
      let matchesGrade = true;
      if (gradeFilter !== 'All') {
        if (gradeFilter === 'A') {
          matchesGrade = rec.grade === 'A+' || rec.grade === 'A';
        } else if (gradeFilter === 'B') {
          matchesGrade = rec.grade === 'B+' || rec.grade === 'B';
        } else {
          matchesGrade = rec.grade === gradeFilter;
        }
      }
      return matchesSearch && matchesType && matchesGrade;
    });
  }, [searchQuery, typeFilter, gradeFilter]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setTypeFilter('All');
    setGradeFilter('All');
  };

  return (
    <div className={styles.tabContentContainer}>
      {/* Title Header Section */}
      <div className={styles.statsOverviewHeader} style={{ marginBottom: '24px' }}>
        <div className={styles.filterLeft}>
          <span className={styles.greetingKicker} style={{ color: '#64748b' }}>COMPLIANCE</span>
          <h3 className={styles.greetingTitle} style={{ fontSize: '24px', margin: '4px 0' }}>Accreditation Status</h3>
          <p className={styles.greetingSub} style={{ fontSize: '14px', color: '#64748b' }}>
            NAAC accreditation grades and renewal timeline across affiliated colleges.
          </p>
        </div>
      </div>

      {/* 4 Premium HSL KPI Cards */}
      <div className={styles.kpiRow} style={{ marginBottom: '24px' }}>
        {/* Card 1: A+ / A GRADE */}
        <div className={styles.kpiCard}>
          <div className={styles.kpiCardLabel} style={{ fontSize: '11px', color: '#94a3b8' }}>A+ / A GRADE</div>
          <div className={styles.kpiCardValue} style={{ fontSize: '36px', margin: '6px 0 2px' }}>62</div>
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>colleges</span>
          <div className={`${styles.accredKpiIcon} ${styles.accredIconGreen}`}>
            <Award size={18} color="#16a34a" />
          </div>
          <div className={styles.kpiCardAccent} style={{ background: '#16a34a' }} />
        </div>

        {/* Card 2: B+ / B GRADE */}
        <div className={styles.kpiCard}>
          <div className={styles.kpiCardLabel} style={{ fontSize: '11px', color: '#94a3b8' }}>B+ / B GRADE</div>
          <div className={styles.kpiCardValue} style={{ fontSize: '36px', margin: '6px 0 2px' }}>154</div>
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>colleges</span>
          <div className={`${styles.accredKpiIcon} ${styles.accredIconBlue}`}>
            <BookOpen size={18} color="#2563eb" />
          </div>
          <div className={styles.kpiCardAccent} style={{ background: '#2563eb' }} />
        </div>

        {/* Card 3: C GRADE */}
        <div className={styles.kpiCard}>
          <div className={styles.kpiCardLabel} style={{ fontSize: '11px', color: '#94a3b8' }}>C GRADE</div>
          <div className={styles.kpiCardValue} style={{ fontSize: '36px', margin: '6px 0 2px' }}>75</div>
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>colleges</span>
          <div className={`${styles.accredKpiIcon} ${styles.accredIconOrange}`}>
            <AlertTriangle size={18} color="#ea580c" />
          </div>
          <div className={styles.kpiCardAccent} style={{ background: '#ea580c' }} />
        </div>

        {/* Card 4: NOT ACCREDITED */}
        <div className={styles.kpiCard}>
          <div className={styles.kpiCardLabel} style={{ fontSize: '11px', color: '#94a3b8' }}>NOT ACCREDITED</div>
          <div className={styles.kpiCardValue} style={{ fontSize: '36px', margin: '6px 0 2px' }}>51</div>
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>colleges</span>
          <div className={`${styles.accredKpiIcon} ${styles.accredIconRed}`}>
            <XCircle size={18} color="#dc2626" />
          </div>
          <div className={styles.kpiCardAccent} style={{ background: '#dc2626' }} />
        </div>
      </div>

      {/* Two-Column Split Layout */}
      <div className={styles.splitGridTwoColumn}>
        {/* Left Column: NAAC Records Table */}
        <div className={styles.leaderboardCard} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <span className={styles.leaderboardLabel} style={{ color: '#94a3b8' }}>NAAC RECORDS</span>
            <h4 className={styles.leaderboardTitle} style={{ fontSize: '18px', margin: '4px 0 0' }}>Accreditation records</h4>
          </div>

          {/* Interactive Search and Quick Filter Bar */}
          <div className={styles.searchFilterCardFaculty} style={{ padding: '0 0 12px 0', borderBottom: '1px solid #f1f5f9' }}>
            <div style={{ display: 'flex', gap: '12px', width: '100%', flexWrap: 'wrap' }}>
              {/* Search */}
              <div className={styles.searchBox} style={{ border: 'none', background: '#f8fafc', flex: 1, minWidth: '200px' }}>
                <Search size={16} className={styles.searchIcon} style={{ color: '#94a3b8' }} />
                <input
                  type="text"
                  className={styles.searchInput}
                  placeholder="Search colleges by name or district..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Type selector */}
              <div className={styles.filterTabs} style={{ gap: '4px' }}>
                {['All', 'Govt', 'Private'].map((t) => (
                  <button
                    key={t}
                    className={`${styles.filterTab} ${typeFilter === t ? styles.filterTabActive : ''}`}
                    onClick={() => setTypeFilter(t)}
                    style={{ padding: '6px 12px', fontSize: '12px' }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Table Container */}
          <div style={{ overflowX: 'auto' }}>
            {filteredRecords.length > 0 ? (
              <table className={styles.leaderboardTable}>
                <thead>
                  <tr>
                    <th style={{ paddingLeft: '12px' }}>COLLEGE</th>
                    <th>DISTRICT</th>
                    <th>TYPE</th>
                    <th style={{ textAlign: 'center' }}>GRADE</th>
                    <th>VALID UNTIL</th>
                    <th>NEXT VISIT</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.map((rec) => {
                    // Check if it is expired/overdue to apply highlighting
                    const isExpired = rec.status === 'Expired' || rec.nextVisit === 'Overdue';
                    const rowClass = isExpired 
                      ? rec.grade === 'C' ? styles.accredRowCritical : styles.accredRowWarning
                      : styles.directoryRow;

                    return (
                      <tr 
                        key={rec.code} 
                        className={rowClass} 
                        style={{ cursor: 'default' }}
                      >
                        <td style={{ padding: '14px 12px', fontWeight: '600', color: '#1e293b' }}>
                          {rec.name}
                        </td>
                        <td style={{ color: '#64748b' }}>{rec.district}</td>
                        <td>
                          <span className={`${styles.typePill} ${rec.type === 'Govt' ? styles.typeGovernment : styles.typePrivate}`}>
                            {rec.type === 'Govt' ? 'Govt' : 'Private'}
                          </span>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <span className={`${styles.accredGradeCircle} ${styles[`gradeCircle${rec.grade.replace('+', 'Plus').replace('/', '')}`]}`}>
                            {rec.grade}
                          </span>
                        </td>
                        <td style={{ color: '#475569', fontWeight: '500' }}>{rec.validUntil}</td>
                        <td>
                          <span 
                            style={{ 
                              fontWeight: '600',
                              color: rec.nextVisit === 'Overdue' 
                                ? '#dc2626' 
                                : isExpired 
                                  ? '#d97706' 
                                  : '#16a34a' 
                            }}
                          >
                            {rec.nextVisit}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div className={styles.noResults} style={{ padding: '40px 0', textAlign: 'center' }}>
                <AlertCircle size={32} color="#94a3b8" style={{ marginBottom: '12px' }} />
                <p style={{ color: '#64748b', margin: '0 0 12px' }}>No records match your criteria.</p>
                <button
                  className={styles.generateBtn}
                  onClick={handleResetFilters}
                  style={{ padding: '8px 16px', fontSize: '13px', margin: '0 auto' }}
                >
                  <RotateCcw size={14} /> Reset Filters
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Sub-Metrics Panel (Distribution and Alerts) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Card A: Grade Distribution */}
          <div className={styles.leaderboardCard} style={{ padding: '24px' }}>
            <span className={styles.leaderboardLabel} style={{ color: '#94a3b8' }}>DISTRIBUTION</span>
            <h4 className={styles.leaderboardTitle} style={{ fontSize: '16px', margin: '4px 0 2px' }}>Grade distribution</h4>
            <span style={{ fontSize: '13px', color: '#64748b' }}>342 colleges in state</span>

            {/* Segmented Horizontal Progress Bar */}
            <div className={styles.segmentedProgressBar} style={{ margin: '24px 0 12px' }}>
              {GRADE_DISTRIBUTION.map((item) => {
                const widthPercent = (item.count / 342) * 100;
                return (
                  <div
                    key={item.grade}
                    className={styles.progressBarSegment}
                    style={{
                      width: `${widthPercent}%`,
                      background: item.color,
                      color: item.textColor
                    }}
                    title={`${item.grade}: ${item.count} colleges (${widthPercent.toFixed(1)}%)`}
                  >
                    {item.count}
                  </div>
                );
              })}
            </div>

            {/* Segment Vertical Separator Labels */}
            <div className={styles.segmentedLabelContainer} style={{ marginBottom: '24px' }}>
              {GRADE_DISTRIBUTION.map((item) => {
                const widthPercent = (item.count / 342) * 100;
                return (
                  <div 
                    key={item.grade} 
                    className={styles.segmentedLabelItem}
                    style={{ width: `${widthPercent}%` }}
                  >
                    <div className={styles.segmentedDivider} style={{ borderLeft: `2px dotted ${item.color}` }} />
                    <span className={styles.segmentedLabelText}>{item.grade}</span>
                    <span className={styles.segmentedCountText}>{item.count}</span>
                  </div>
                );
              })}
            </div>

            {/* Color Bullet Legend */}
            <div className={styles.segmentedLegendRow}>
              {GRADE_DISTRIBUTION.map((item) => (
                <div key={item.grade} className={styles.segmentedLegendItem}>
                  <span className={styles.legendDot} style={{ background: item.color }} />
                  <span className={styles.legendLabel}>{item.grade}</span>
                  <span className={styles.legendCount}>{item.count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Card B: Upcoming Renewals Alerts */}
          <div className={styles.leaderboardCard} style={{ padding: '24px' }}>
            <span className={styles.leaderboardLabel} style={{ color: '#f97316' }}>ALERTS</span>
            <h4 className={styles.leaderboardTitle} style={{ fontSize: '16px', margin: '4px 0 2px' }}>Upcoming renewals</h4>
            <span style={{ fontSize: '13px', color: '#64748b' }}>Sorted by urgency</span>

            {/* Alerts List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
              {/* Alert 1: Overdue - Critical */}
              <div className={`${styles.renewalAlertCard} ${styles.renewalCritical}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className={`${styles.accredGradeCircle} ${styles.gradeCircleC}`} style={{ width: '22px', height: '22px', fontSize: '11px' }}>C</span>
                    <span style={{ fontWeight: '700', fontSize: '13.5px', color: '#991b1b' }}>Panipat College of Arts</span>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                  <span style={{ fontSize: '12px', color: '#7f1d1d', fontWeight: '500' }}>Deadline: Overdue</span>
                  <span className={styles.alertPillCritical}>OVERDUE</span>
                </div>
              </div>

              {/* Alert 2: Expired - Urgent */}
              <div className={`${styles.renewalAlertCard} ${styles.renewalWarning}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className={`${styles.accredGradeCircle} ${styles.gradeCircleA}`} style={{ width: '22px', height: '22px', fontSize: '11px' }}>A</span>
                    <span style={{ fontWeight: '700', fontSize: '13.5px', color: '#854d0e' }}>Faridabad Commerce College</span>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                  <span style={{ fontSize: '12px', color: '#713f12', fontWeight: '500' }}>Deadline: Overdue</span>
                  <span className={styles.alertPillWarning}>OVERDUE</span>
                </div>
              </div>

              {/* Alert 3: Expired - Urgent */}
              <div className={`${styles.renewalAlertCard} ${styles.renewalWarning}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className={`${styles.accredGradeCircle} ${styles.gradeCircleBPlus}`} style={{ width: '22px', height: '22px', fontSize: '11px' }}>B+</span>
                    <span style={{ fontWeight: '700', fontSize: '13.5px', color: '#854d0e' }}>Kurukshetra Pvt. College</span>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                  <span style={{ fontSize: '12px', color: '#713f12', fontWeight: '500' }}>Deadline: Overdue</span>
                  <span className={styles.alertPillWarning}>OVERDUE</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccreditationTab;
