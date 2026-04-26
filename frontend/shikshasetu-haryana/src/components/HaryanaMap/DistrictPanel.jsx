import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiMap, FiMapPin, FiArrowRight } from 'react-icons/fi';
import styles from './HaryanaMap.module.css';
import { STATE_STATS, getTopColleges } from '../../data/haryanaMapData';

const DistrictPanel = ({ district, data }) => {
  const [displayedDistrict, setDisplayedDistrict] = useState(district);
  const [fadeState, setFadeState] = useState('fadeEntered'); // 'fadeEntered' | 'fadeEntering'

  // Handle smooth crossfade
  useEffect(() => {
    if (district !== displayedDistrict) {
      setFadeState('fadeEntering');
      const timer = setTimeout(() => {
        setDisplayedDistrict(district);
        setFadeState('fadeEntered');
      }, 200); // 200ms matching CSS
      return () => clearTimeout(timer);
    }
  }, [district, displayedDistrict]);

  const currentData = displayedDistrict ? data[displayedDistrict] : null;

  return (
    <div className={`${styles.rightPanel} ${styles[fadeState]}`}>
      {!currentData ? (
        // Default State
        <div className={styles.defaultState}>
          <FiMap className={styles.mapIcon} />
          <h3 className={styles.defaultTitle}>Select a District</h3>
          <p className={styles.defaultSubtitle}>
            Click on any district in the map to explore its colleges, statistics, and key education metrics.
          </p>
          
          <div className={styles.stateStatsGrid}>
            <div className={styles.statCard}>
              <div className={styles.statCardValue}>{STATE_STATS.totalColleges}</div>
              <div className={styles.statCardLabel}>Total Colleges</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statCardValue}>{STATE_STATS.govtColleges}</div>
              <div className={styles.statCardLabel}>Government</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statCardValue}>{STATE_STATS.naacColleges}</div>
              <div className={styles.statCardLabel}>NAAC Accredited</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statCardValue}>{STATE_STATS.totalStudents}</div>
              <div className={styles.statCardLabel}>Students</div>
            </div>
          </div>
        </div>
      ) : (
        // Active District State
        <div className={styles.activeState}>
          {/* Header */}
          <div className={styles.distHeader}>
            <FiMapPin className={styles.distPin} />
            <div>
              <h2 className={styles.distName}>{currentData.name}</h2>
              <p className={styles.distSub}>{currentData.total} Colleges</p>
            </div>
          </div>

          {/* 4-Card Grid */}
          <div className={styles.distStatsGrid}>
            <div className={`${styles.dStatCard} ${styles.blue}`}>
              <div className={styles.dStatVal}>{currentData.govt}</div>
              <div className={styles.dStatLbl}>Government</div>
            </div>
            <div className={`${styles.dStatCard} ${styles.orange}`}>
              <div className={styles.dStatVal}>{currentData.private}</div>
              <div className={styles.dStatLbl}>Private</div>
            </div>
            <div className={`${styles.dStatCard} ${styles.green}`}>
              <div className={styles.dStatVal}>{currentData.naac}</div>
              <div className={styles.dStatLbl}>NAAC Accr.</div>
            </div>
            <div className={`${styles.dStatCard} ${styles.teal}`}>
              <div className={styles.dStatVal}>{currentData.students}</div>
              <div className={styles.dStatLbl}>Enrollment</div>
            </div>
          </div>

          {/* Bar Chart */}
          <div className={styles.distBarChart}>
            <div className={styles.barWrapper}>
              <div className={`${styles.barSegment} ${styles.barGovt}`} style={{ width: `${(currentData.govt / currentData.total) * 100}%` }}>
                {Math.round((currentData.govt / currentData.total) * 100)}%
              </div>
              <div className={`${styles.barSegment} ${styles.barPvt}`} style={{ width: `${(currentData.private / currentData.total) * 100}%` }}>
                {Math.round((currentData.private / currentData.total) * 100)}%
              </div>
              <div className={`${styles.barSegment} ${styles.barAided}`} style={{ width: `${(currentData.aided / currentData.total) * 100}%` }}>
                {Math.round((currentData.aided / currentData.total) * 100)}%
              </div>
            </div>
            <div className={styles.barLegend}>
              <span><span className={`${styles.legendDot} ${styles.barGovt}`}></span>Govt</span>
              <span><span className={`${styles.legendDot} ${styles.barPvt}`}></span>Private</span>
              <span><span className={`${styles.legendDot} ${styles.barAided}`}></span>Aided</span>
            </div>
          </div>

          {/* Top Colleges List */}
          <div className={styles.topCollegesList}>
            <h4 className={styles.listHeader}>Top Institutions</h4>
            {getTopColleges(currentData.name).map((c, i) => (
              <Link to="/colleges" key={i} className={styles.collegeItem}>
                <div className={styles.cAvatar}>{c.name.substring(0, 2).toUpperCase()}</div>
                <div className={styles.cInfo}>
                  <div className={styles.cName}>{c.name}</div>
                  <div className={styles.cType}>{c.type}</div>
                </div>
                <div className={styles.cBadge} style={{ backgroundColor: c.naacColor }}>
                  {c.naac}
                </div>
              </Link>
            ))}
          </div>

          {/* Explore CTA */}
          <Link to="/colleges" className={styles.exploreBtn}>
            Explore All {currentData.name} Colleges <FiArrowRight style={{ verticalAlign: 'middle', marginLeft: '4px' }} />
          </Link>
        </div>
      )}
    </div>
  );
};

export default DistrictPanel;
