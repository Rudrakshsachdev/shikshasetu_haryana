import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiZoomIn, FiZoomOut, FiRefreshCcw, FiTrendingUp, FiAward, FiBookOpen, FiHome, FiStar } from 'react-icons/fi';
import styles from './HaryanaMap.module.css';
import HaryanaSVG from './HaryanaSVG';
import DistrictPanel from './DistrictPanel';
import { ALL_DISTRICTS } from '../../data/haryanaMapData';
import { fetchPublicColleges } from '../../services/api';

const HaryanaMapSection = () => {
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Statewide and district stats calculated from actual backend records
  const [districtStats, setDistrictStats] = useState({});
  const [statewideStats, setStatewideStats] = useState({
    total: 0,
    govt: 0,
    private: 0,
    aided: 0,
    naac: 0,
    modelSanskriti: 0,
    verified: 0,
    activeDistricts: 0
  });

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true);
        const data = await fetchPublicColleges();
        const colleges = data?.colleges || [];

        // Initialize district stats object
        const stats = {};
        ALL_DISTRICTS.forEach(d => {
          stats[d] = {
            id: d,
            name: d,
            total: 0,
            govt: 0,
            private: 0,
            aided: 0,
            naac: 0,
            colleges: []
          };
        });

        // Group colleges by district
        colleges.forEach(c => {
          const d = c.district;
          if (stats[d]) {
            stats[d].total += 1;
            if (c.college_type === 'government') stats[d].govt += 1;
            else if (c.college_type === 'private') stats[d].private += 1;
            else if (c.college_type === 'aided') stats[d].aided += 1;
            
            if (c.naac_grade && c.naac_grade.trim() !== '') {
              stats[d].naac += 1;
            }
            stats[d].colleges.push(c);
          }
        });

        setDistrictStats(stats);

        // Compute statewide metrics
        const govt = colleges.filter(c => c.college_type === 'government').length;
        const pvt = colleges.filter(c => c.college_type === 'private').length;
        const aided = colleges.filter(c => c.college_type === 'aided').length;
        const naac = colleges.filter(c => c.naac_grade && c.naac_grade.trim() !== '').length;
        const modelSanskriti = colleges.filter(c => c.is_model_sanskriti).length;
        const verified = colleges.filter(c => c.is_verified).length;
        const activeDistricts = Object.values(stats).filter(s => s.total > 0).length;

        setStatewideStats({
          total: colleges.length,
          govt,
          private: pvt,
          aided,
          naac,
          modelSanskriti,
          verified,
          activeDistricts
        });
      } catch (err) {
        console.error("Failed to load map data:", err);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  const handleDistrictSelect = (districtId) => {
    setSelectedDistrict(districtId);
  };

  return (
    <section className={styles.mapSection} id="education-map">
      {/* Section Header */}
      <div className={styles.sectionHeader}>
        <div className={styles.accentBar}></div>
        <div className={styles.headerRow}>
          <div className={styles.headerText}>
            <h2 className={styles.sectionTitle}>Haryana Education Map</h2>
            <p className={styles.sectionSubtitle}>
              Explore the geographic distribution of higher education institutions across Haryana — click any district or use the dropdown to view detailed college data.
            </p>
          </div>
          <Link to="/colleges" className={styles.viewAllBtn}>
            View Full Directory &rarr;
          </Link>
        </div>
      </div>

      {/* Main Layout */}
      <div className={styles.mainLayout}>
        {/* Left Column: Map */}
        <div className={styles.leftCol}>
          <div className={styles.mapContainer}>
            {/* Map Controls */}
            <div className={styles.mapControlStrip}>
              <span className={styles.mapLabel}>HARYANA DISTRICTS</span>
              
              <div className={styles.dropdownWrapper}>
                <select 
                  className={styles.districtDropdown}
                  value={selectedDistrict || ''}
                  onChange={(e) => handleDistrictSelect(e.target.value || null)}
                >
                  <option value="">Select or Search District...</option>
                  {ALL_DISTRICTS.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div className={styles.mapTools}>
                <button className={styles.toolBtn} title="Zoom In"><FiZoomIn /></button>
                <button className={styles.toolBtn} title="Zoom Out"><FiZoomOut /></button>
                <button className={styles.toolBtn} title="Reset View" onClick={() => handleDistrictSelect(null)}><FiRefreshCcw /></button>
              </div>
            </div>

            {/* SVG Interactive Map */}
            <HaryanaSVG 
              data={districtStats}
              selectedDistrict={selectedDistrict}
              onDistrictSelect={handleDistrictSelect}
            />

            {/* Legend Bar */}
            <div className={styles.legendBar}>
              <span className={styles.legendLabel}>Colleges per District</span>
              <div className={styles.gradientStrip}>
                <div className={styles.gradientColors}></div>
                <div className={styles.gradientTicks}>
                  <span>0-10</span>
                  <span>11-25</span>
                  <span>26-50</span>
                  <span>51-80</span>
                  <span>81+</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic Data Panel */}
        <div className={styles.rightCol}>
          <DistrictPanel 
            district={selectedDistrict} 
            districtStats={selectedDistrict ? districtStats[selectedDistrict] : null}
            statewideStats={statewideStats}
            loading={loading}
          />
        </div>
      </div>

      {/* Insights Strip */}
      <div className={styles.insightsStrip}>
        <div className={styles.insightsInner}>
          <div className={styles.insightCard}>
            <FiHome className={styles.insightIcon} />
            <div className={styles.insightLabel}>Model Sanskriti Status</div>
            <div className={styles.insightSub}>{loading ? '...' : `${statewideStats.modelSanskriti} Institutions`}</div>
          </div>
          <div className={styles.insightCard}>
            <FiAward className={styles.insightIcon} />
            <div className={styles.insightLabel}>Accredited Colleges</div>
            <div className={styles.insightSub}>{loading ? '...' : `${statewideStats.naac} NAAC Grade Listed`}</div>
          </div>
          <div className={styles.insightCard}>
            <FiTrendingUp className={styles.insightIcon} />
            <div className={styles.insightLabel}>Verified Institutions</div>
            <div className={styles.insightSub}>{loading ? '...' : `${statewideStats.verified} HSHEC Verified`}</div>
          </div>
          <div className={styles.insightCard}>
            <FiBookOpen className={styles.insightIcon} />
            <div className={styles.insightLabel}>Government Colleges</div>
            <div className={styles.insightSub}>{loading ? '...' : `${statewideStats.govt} Institutions`}</div>
          </div>
          <div className={styles.insightCard}>
            <FiStar className={styles.insightIcon} />
            <div className={styles.insightLabel}>Statewide Coverage</div>
            <div className={styles.insightSub}>{loading ? '...' : `${statewideStats.activeDistricts} Active Districts`}</div>
          </div>
        </div>
      </div>

      {/* CTA Strip */}
      <div className={styles.ctaStrip}>
        <div className={styles.ctaInner}>
          <h3 className={styles.ctaHeading}>Is your college not visible on the map?</h3>
          <button className={styles.ctaBtn}>Register Your College on ShikshaSetu</button>
        </div>
      </div>
    </section>
  );
};

export default HaryanaMapSection;
