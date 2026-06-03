import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiMap, FiMapPin, FiArrowRight, FiInfo } from 'react-icons/fi';
import styles from './HaryanaMap.module.css';

const DistrictPanel = ({ district, districtStats, statewideStats, loading }) => {
  const [displayedDistrict, setDisplayedDistrict] = useState(district);
  const [displayedStats, setDisplayedStats] = useState(districtStats);
  const [fadeState, setFadeState] = useState('fadeEntered'); // 'fadeEntered' | 'fadeEntering'

  // Handle smooth crossfade
  useEffect(() => {
    if (district !== displayedDistrict) {
      setFadeState('fadeEntering');
      const timer = setTimeout(() => {
        setDisplayedDistrict(district);
        setDisplayedStats(districtStats);
        setFadeState('fadeEntered');
      }, 200); // 200ms matching CSS
      return () => clearTimeout(timer);
    } else {
      setDisplayedStats(districtStats);
    }
  }, [district, displayedDistrict, districtStats]);

  if (loading) {
    return (
      <div className={styles.rightPanel}>
        <div className={styles.loadingContainer}>
          <div className={styles.spinner}></div>
          <p className={styles.loadingText}>Loading statistics...</p>
        </div>
      </div>
    );
  }

  const fallbackStats = {
    id: displayedDistrict,
    name: displayedDistrict || '',
    total: 0,
    govt: 0,
    private: 0,
    aided: 0,
    naac: 0,
    colleges: []
  };

  const statsToShow = displayedStats || fallbackStats;
  const hasData = statsToShow.total > 0;

  return (
    <div className={`${styles.rightPanel} ${styles[fadeState]}`}>
      {!displayedDistrict ? (
        // Default State
        <div className={styles.defaultState}>
          <FiMap className={styles.mapIcon} />
          <h3 className={styles.defaultTitle}>Select a District</h3>
          <p className={styles.defaultSubtitle}>
            Click on any district in the map or use the search dropdown to explore its registered colleges and key metrics.
          </p>
          
          <div className={styles.stateStatsGrid}>
            <div className={styles.statCard}>
              <div className={styles.statCardValue}>{statewideStats.total}</div>
              <div className={styles.statCardLabel}>Total Colleges</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statCardValue}>{statewideStats.govt}</div>
              <div className={styles.statCardLabel}>Government</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statCardValue}>{statewideStats.aided}</div>
              <div className={styles.statCardLabel}>Govt-Aided</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statCardValue}>{statewideStats.naac}</div>
              <div className={styles.statCardLabel}>NAAC Accredited</div>
            </div>
          </div>
        </div>
      ) : (
        // Active District State with actual data
        <div className={styles.activeState}>
          {/* Header */}
          <div className={styles.distHeader}>
            <FiMapPin className={styles.distPin} />
            <div>
              <h2 className={styles.distName}>{statsToShow.name}</h2>
              <p className={styles.distSub}>{statsToShow.total} {statsToShow.total === 1 ? 'College' : 'Colleges'}</p>
            </div>
          </div>
 
          {/* 4-Card Grid */}
          <div className={styles.distStatsGrid}>
            <div className={`${styles.dStatCard} ${styles.blue}`}>
              <div className={styles.dStatVal}>{statsToShow.govt}</div>
              <div className={styles.dStatLbl}>Government</div>
            </div>
            <div className={`${styles.dStatCard} ${styles.orange}`}>
              <div className={styles.dStatVal}>{statsToShow.private}</div>
              <div className={styles.dStatLbl}>Private</div>
            </div>
            <div className={`${styles.dStatCard} ${styles.green}`}>
              <div className={styles.dStatVal}>{statsToShow.aided}</div>
              <div className={styles.dStatLbl}>Govt-Aided</div>
            </div>
            <div className={`${styles.dStatCard} ${styles.teal}`}>
              <div className={styles.dStatVal}>{statsToShow.naac}</div>
              <div className={styles.dStatLbl}>NAAC Accr.</div>
            </div>
          </div>
 
          {/* Bar Chart (Only if colleges exist) */}
          {statsToShow.total > 0 && (
            <div className={styles.distBarChart}>
              <div className={styles.barWrapper}>
                <div className={`${styles.barSegment} ${styles.barGovt}`} style={{ width: `${(statsToShow.govt / statsToShow.total) * 100}%` }}>
                  {statsToShow.govt > 0 && `${Math.round((statsToShow.govt / statsToShow.total) * 100)}%`}
                </div>
                <div className={`${styles.barSegment} ${styles.barPvt}`} style={{ width: `${(statsToShow.private / statsToShow.total) * 100}%` }}>
                  {statsToShow.private > 0 && `${Math.round((statsToShow.private / statsToShow.total) * 100)}%`}
                </div>
                <div className={`${styles.barSegment} ${styles.barAided}`} style={{ width: `${(statsToShow.aided / statsToShow.total) * 100}%` }}>
                  {statsToShow.aided > 0 && `${Math.round((statsToShow.aided / statsToShow.total) * 100)}%`}
                </div>
              </div>
              <div className={styles.barLegend}>
                <span><span className={`${styles.legendDot} ${styles.barGovt}`}></span>Govt</span>
                <span><span className={`${styles.legendDot} ${styles.barPvt}`}></span>Private</span>
                <span><span className={`${styles.legendDot} ${styles.barAided}`}></span>Aided</span>
              </div>
            </div>
          )}
 
          {/* Top Colleges List */}
          <div className={styles.topCollegesList}>
            <h4 className={styles.listHeader}>Affiliated Institutions</h4>
            {statsToShow.colleges && statsToShow.colleges.length > 0 ? (
              statsToShow.colleges.slice(0, 3).map((c, i) => (
                <Link to="/colleges" key={i} className={styles.collegeItem}>
                  <div className={styles.cAvatar}>{c.name.substring(0, 2).toUpperCase()}</div>
                  <div className={styles.cInfo}>
                    <div className={styles.cName}>{c.name}</div>
                    <div className={styles.cType}>{c.college_type.toUpperCase()} COLLEGE</div>
                  </div>
                  {c.naac_grade && (
                    <div className={styles.cBadge} style={{ backgroundColor: '#0d9488' }}>
                      {c.naac_grade}
                    </div>
                  )}
                </Link>
              ))
            ) : (
              <div style={{ color: '#94a3b8', fontSize: '13px', textAlign: 'center', padding: '24px 0', fontStyle: 'italic' }}>
                No active institutions registered in this district.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DistrictPanel;
