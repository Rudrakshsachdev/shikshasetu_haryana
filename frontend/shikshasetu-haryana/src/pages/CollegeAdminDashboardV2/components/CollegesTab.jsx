import React, { useState, useMemo } from 'react';
import { Search, RotateCcw, AlertCircle } from 'lucide-react';
import styles from '../CollegeAdminDashboardV2.module.css';

// Colleges List from Screenshot
const COLLEGES_DATA = [
  { code: 'HR001', name: 'Government College Gurugram', district: 'Gurugram', type: 'Government', students: 3240, faculty: 112, naac: 'A++', score: 92, established: 1959, principal: 'Dr. Savita Gupta', contact: '+91 98765 43210', status: 'Submitted' },
  { code: 'HR002', name: 'DAV College Karnal', district: 'Karnal', type: 'Private', students: 2890, faculty: 94, naac: 'A+', score: 88, established: 1948, principal: 'Dr. R. K. Sharma', contact: '+91 94160 12345', status: 'Submitted' },
  { code: 'HR003', name: 'Maharshi Dayanand University Affiliate, Rohtak', district: 'Rohtak', type: 'Government', students: 4120, faculty: 145, naac: 'A+', score: 86, established: 1976, principal: 'Prof. Virender Gill', contact: '+91 98120 98765', status: 'Review' },
  { code: 'HR004', name: 'Hindu College Sonipat', district: 'Sonipat', type: 'Private', students: 2110, faculty: 78, naac: 'A', score: 84, established: 1956, principal: 'Dr. Ashwani Khurana', contact: '+91 92542 54321', status: 'Submitted' },
  { code: 'HR005', name: 'Government PG College Hisar', district: 'Hisar', type: 'Government', students: 3680, faculty: 120, naac: 'A', score: 82, established: 1950, principal: 'Dr. P. S. Rohilla', contact: '+91 94661 56789', status: 'Submitted' },
  { code: 'HR006', name: 'S.D. College Ambala Cantt', district: 'Ambala', type: 'Private', students: 1980, faculty: 58, naac: 'A', score: 79, established: 1993, principal: 'Dr. Suresh Kumar', contact: '+91 94164 55667', status: 'Pending' },
  { code: 'HR007', name: 'Kurukshetra Government College', district: 'Kurukshetra', type: 'Government', students: 2540, faculty: 82, naac: 'B++', score: 77, established: 1961, principal: 'Dr. Dharamveer Singh', contact: '+91 94165 44332', status: 'Submitted' },
  { code: 'HR008', name: 'Vaish College Bhiwani', district: 'Bhiwani', type: 'Private', students: 1640, faculty: 65, naac: 'B++', score: 74, established: 1971, principal: 'Dr. Neelam Lamba', contact: '+91 98132 11223', status: 'Submitted' },
];

const CollegesTab = ({ onSelectCollege }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All'); // 'All', 'Government', 'Private'

  const filteredColleges = useMemo(() => {
    return COLLEGES_DATA.filter((col) => {
      const matchesSearch =
        col.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        col.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
        col.code.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesType = typeFilter === 'All' || col.type === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [searchQuery, typeFilter]);

  return (
    <div className={styles.tabContentContainer}>
      <div className={styles.statsOverviewHeader}>
        <div className={styles.filterLeft}>
          <span className={styles.sectionKicker}>DIRECTORY</span>
          <h3 className={styles.sectionMainTitle}>Affiliated Colleges</h3>
          <p className={styles.sectionSubtitle}>14 colleges across 14 districts</p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className={styles.searchFilterCard}>
        <div className={styles.searchBox} style={{ border: 'none', background: '#f8fafc', flex: 1, marginRight: '16px' }}>
          <Search size={16} className={styles.searchIcon} style={{ color: '#94a3b8' }} />
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search by college name or district..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className={styles.filterTabs}>
          {['All', 'Government', 'Private'].map((type) => (
            <button
              key={type}
              className={`${styles.filterTab} ${typeFilter === type ? styles.filterTabActive : ''}`}
              onClick={() => setTypeFilter(type)}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Colleges Table */}
      <div className={styles.directoryTableCard}>
        {filteredColleges.length > 0 ? (
          <table className={styles.directoryTable}>
            <thead>
              <tr>
                <th>COLLEGE</th>
                <th>DISTRICT</th>
                <th>TYPE</th>
                <th>STUDENTS</th>
                <th>GRADE</th>
                <th>SCORE</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {filteredColleges.map((col) => (
                <tr key={col.code} className={styles.directoryRow} onClick={() => onSelectCollege(col)}>
                  <td>
                    <div className={styles.collegeCell}>
                      <span className={styles.collegeNameText}>{col.name}</span>
                      <span className={styles.collegeCodeText}>{col.code}</span>
                    </div>
                  </td>
                  <td>
                    <span className={styles.districtText}>{col.district}</span>
                  </td>
                  <td>
                    <span className={`${styles.typePill} ${styles[`type${col.type}`]}`}>
                      {col.type.toUpperCase()}
                    </span>
                  </td>
                  <td>
                    <span className={styles.studentsCountText}>{col.students.toLocaleString()}</span>
                  </td>
                  <td>
                    <span className={styles.gradeBadgeText}>{col.naac}</span>
                  </td>
                  <td>
                    <div className={styles.scoreCellContainer}>
                      <span className={styles.scorePercentText}>{col.score}%</span>
                      <div className={styles.scoreBarBg}>
                        <div
                          className={styles.scoreBarFillCol}
                          style={{ width: `${col.score}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`${styles.statusPill} ${styles[`status${col.status}`]}`}>
                      {col.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className={styles.noResults}>
            <AlertCircle size={32} />
            <p>No institutions match your search and filter criteria.</p>
            <button
              className={styles.resetBtn}
              onClick={() => {
                setSearchQuery('');
                setTypeFilter('All');
              }}
            >
              <RotateCcw size={14} /> Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CollegesTab;
