import React, { useState, useMemo } from 'react';
import { Users, GraduationCap, UserCheck, Clock, Search, AlertCircle } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import styles from '../CollegeAdminDashboardV2.module.css';

// Faculty roster from Screenshot
const FACULTY_ROSTER = [
  { id: 'F001', name: 'Dr. Priya Sharma', initials: 'PS', college: 'Govt. College Gurugram', department: 'Physics', qual: 'PHD', type: 'Regular' },
  { id: 'F002', name: 'Dr. Rajesh Kumar', initials: 'RK', college: 'DAV College Karnal', department: 'Mathematics', qual: 'PHD', type: 'Regular' },
  { id: 'F003', name: 'Prof. Sunita Verma', initials: 'SV', college: 'MDU Affiliate Rohtak', department: 'English', qual: 'MPHIL', type: 'Regular' },
  { id: 'F004', name: 'Dr. Anil Gupta', initials: 'AG', college: 'Hindu College Sonipat', department: 'Commerce', qual: 'PHD', type: 'Guest' },
  { id: 'F005', name: 'Ms. Pooja Rani', initials: 'PR', college: 'Govt. PG College Hisar', department: 'History', qual: 'PG', type: 'Regular' },
  { id: 'F006', name: 'Dr. Manoj Singh', initials: 'MS', college: 'S.D. College Ambala', department: 'Computer Science', qual: 'PHD', type: 'Guest' },
];

const QUAL_CHART_DATA = [
  { name: 'PhD', value: 44, color: '#22c55e' },
  { name: 'MPhil', value: 18, color: '#3b82f6' },
  { name: 'PG', value: 31, color: '#64748b' },
  { name: 'Other', value: 7, color: '#eab308' },
];

const DEPT_DISTRIBUTION = [
  { dept: 'Arts & Humanities', staff: 1590, pct: 33, color: '#f97316' },
  { dept: 'Science & Research', staff: 1494, pct: 31, color: '#3b82f6' },
  { dept: 'Commerce & Management', staff: 1156, pct: 24, color: '#22c55e' },
  { dept: 'Computer Science & Tech', staff: 580, pct: 12, color: '#a855f7' }
];

const FacultyTab = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All'); // 'All', 'Regular', 'Guest', 'PhD Holders'

  const filteredRoster = useMemo(() => {
    return FACULTY_ROSTER.filter((f) => {
      const matchesSearch =
        f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.college.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.department.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (activeFilter === 'Regular') return f.type === 'Regular';
      if (activeFilter === 'Guest') return f.type === 'Guest';
      if (activeFilter === 'PhD Holders') return f.qual === 'PHD';
      return true;
    });
  }, [searchQuery, activeFilter]);

  return (
    <div className={styles.tabContentContainer}>
      {/* Header */}
      <div className={styles.statsOverviewHeader}>
        <div className={styles.filterLeft}>
          <span className={styles.sectionKicker}>HUMAN RESOURCES</span>
          <h3 className={styles.sectionMainTitle}>Faculty Directory</h3>
          <p className={styles.sectionSubtitle}>Academic staff across all affiliated Haryana government colleges.</p>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className={styles.kpiRow}>
        {/* KPI 1 */}
        <div className={styles.kpiCard}>
          <div className={styles.kpiCardAccent} style={{ background: '#f97316' }} />
          <div className={styles.kpiCardIcon} style={{ background: 'rgba(249,115,22,0.1)' }}>
            <Users size={18} style={{ color: '#f97316' }} />
          </div>
          <div className={styles.kpiCardLabel}>TOTAL FACULTY</div>
          <div className={styles.kpiCardValue}>4,820</div>
          <div className={styles.kpiCardDelta}>
            <span style={{ color: '#94a3b8', fontWeight: 400 }}>State Academic Core</span>
          </div>
        </div>

        {/* KPI 2 */}
        <div className={styles.kpiCard}>
          <div className={styles.kpiCardAccent} style={{ background: '#22c55e' }} />
          <div className={styles.kpiCardIcon} style={{ background: 'rgba(34,197,94,0.1)' }}>
            <GraduationCap size={18} style={{ color: '#22c55e' }} />
          </div>
          <div className={styles.kpiCardLabel}>PHD HOLDERS</div>
          <div className={styles.kpiCardValue}>2,140</div>
          <div className={styles.kpiCardDelta} style={{ color: '#64748b' }}>
            <span style={{ color: '#94a3b8', fontWeight: 400 }}>44.4% of total faculty</span>
          </div>
        </div>

        {/* KPI 3 */}
        <div className={styles.kpiCard}>
          <div className={styles.kpiCardAccent} style={{ background: '#3b82f6' }} />
          <div className={styles.kpiCardIcon} style={{ background: 'rgba(59,130,246,0.1)' }}>
            <UserCheck size={18} style={{ color: '#3b82f6' }} />
          </div>
          <div className={styles.kpiCardLabel}>GUEST FACULTY</div>
          <div className={styles.kpiCardValue}>980</div>
          <div className={styles.kpiCardDelta}>
            <span style={{ color: '#94a3b8', fontWeight: 400 }}>Contractual resources</span>
          </div>
        </div>

        {/* KPI 4 */}
        <div className={styles.kpiCard}>
          <div className={styles.kpiCardAccent} style={{ background: '#a855f7' }} />
          <div className={styles.kpiCardIcon} style={{ background: 'rgba(168,85,247,0.1)' }}>
            <Clock size={18} style={{ color: '#a855f7' }} />
          </div>
          <div className={styles.kpiCardLabel}>AVG. EXPERIENCE</div>
          <div className={styles.kpiCardValue}>11.2 yrs</div>
          <div className={styles.kpiCardDelta}>
            <span style={{ color: '#94a3b8', fontWeight: 400 }}>Robust tenure pool</span>
          </div>
        </div>
      </div>

      {/* Grid Content */}
      <div className={styles.splitGridTwoColumn}>
        {/* Left Column: Roster Directory */}
        <div className={styles.directoryRosterCard}>
          <div className={styles.searchFilterCardFaculty}>
            <div className={styles.searchBox} style={{ border: 'none', background: '#f8fafc', width: '100%' }}>
              <Search size={16} className={styles.searchIcon} style={{ color: '#94a3b8' }} />
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Search by name, college or department..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className={styles.filterTabsFaculty}>
              {['All', 'Regular', 'Guest', 'PhD Holders'].map((tab) => (
                <button
                  key={tab}
                  className={`${styles.filterTab} ${activeFilter === tab ? styles.filterTabActive : ''}`}
                  onClick={() => setActiveFilter(tab)}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.rosterTableWrapper}>
            {filteredRoster.length > 0 ? (
              <table className={styles.rosterTable}>
                <thead>
                  <tr>
                    <th>NAME</th>
                    <th>COLLEGE</th>
                    <th>DEPARTMENT</th>
                    <th>QUAL.</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRoster.map((fac) => (
                    <tr key={fac.id} className={styles.rosterRow}>
                      <td>
                        <div className={styles.facultyProfileCell}>
                          <div className={styles.facAvatarCircle}>
                            {fac.initials}
                          </div>
                          <span className={styles.facNameText}>{fac.name}</span>
                        </div>
                      </td>
                      <td>
                        <span className={styles.facCollegeText}>{fac.college}</span>
                      </td>
                      <td>
                        <span className={styles.facDeptText}>{fac.department}</span>
                      </td>
                      <td>
                        <span className={`${styles.qualPill} ${styles[`qual${fac.qual}`]}`}>
                          {fac.qual}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className={styles.noResults} style={{ padding: '40px' }}>
                <AlertCircle size={32} />
                <p>No faculty members match your filters.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Analytics & Charts */}
        <div className={styles.facultyAnalyticsColumn}>
          {/* Donut Qualification Card */}
          <div className={styles.chartCardSelf}>
            <div className={styles.chartCardHeader}>
              <div>
                <span className={styles.chartLabel}>QUALIFICATION</span>
                <h4 className={styles.chartTitle}>Breakdown by degree</h4>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', margin: '10px 0' }}>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie
                    data={QUAL_CHART_DATA}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                  >
                    {QUAL_CHART_DATA.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            {/* Donut Legend */}
            <div className={styles.facultyDonutLegend}>
              {QUAL_CHART_DATA.map((item) => (
                <div key={item.name} className={styles.facLegendItem}>
                  <div className={styles.facLegendLeft}>
                    <span className={styles.facLegendDot} style={{ background: item.color }} />
                    <span className={styles.facLegendLabel}>{item.name}</span>
                  </div>
                  <span className={styles.facLegendValue}>{item.value}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Department Faculty Count Card */}
          <div className={styles.chartCardSelf} style={{ marginTop: '20px' }}>
            <div className={styles.chartCardHeader}>
              <div>
                <span className={styles.chartLabel}>DEPARTMENTS</span>
                <h4 className={styles.chartTitle}>Faculty by department</h4>
              </div>
            </div>
            <div className={styles.facultyDeptList} style={{ marginTop: '16px' }}>
              {DEPT_DISTRIBUTION.map((item) => (
                <div key={item.dept} className={styles.deptProgressRow}>
                  <div className={styles.deptProgressLabel}>
                    <span className={styles.deptName}>{item.dept}</span>
                    <span className={styles.deptCount}>
                      <strong>{item.staff.toLocaleString()}</strong> ({item.pct}%)
                    </span>
                  </div>
                  <div className={styles.deptProgressBarBg}>
                    <div
                      className={styles.deptProgressBarFill}
                      style={{ width: `${item.pct}%`, background: item.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FacultyTab;
