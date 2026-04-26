import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiZoomIn, FiZoomOut, FiRefreshCcw, FiDownload, FiTrendingUp, FiAward, FiBookOpen, FiHome, FiStar } from 'react-icons/fi';
import styles from './HaryanaMap.module.css';
import HaryanaSVG from './HaryanaSVG';
import DistrictPanel from './DistrictPanel';
import { DISTRICT_DATA } from '../../data/haryanaMapData';

const HaryanaMapSection = () => {
  const [selectedDistrict, setSelectedDistrict] = useState(null);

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
              Explore the geographic distribution of higher education institutions across all 22 districts of Haryana — click any district to view detailed college data.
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
              <span className={styles.mapLabel}>HARYANA &mdash; 22 DISTRICTS</span>
              <div className={styles.mapTools}>
                <button className={styles.toolBtn} title="Zoom In"><FiZoomIn /></button>
                <button className={styles.toolBtn} title="Zoom Out"><FiZoomOut /></button>
                <button className={styles.toolBtn} title="Reset View" onClick={() => setSelectedDistrict(null)}><FiRefreshCcw /></button>
              </div>
              <button className={styles.downloadBtn}>
                <FiDownload /> Download Map
              </button>
            </div>

            {/* SVG Interactive Map */}
            <HaryanaSVG 
              data={DISTRICT_DATA}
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
          <DistrictPanel district={selectedDistrict} data={DISTRICT_DATA} />
        </div>
      </div>

      {/* Insights Strip */}
      <div className={styles.insightsStrip}>
        <div className={styles.insightsInner}>
          <div className={styles.insightCard}>
            <FiHome className={styles.insightIcon} />
            <div className={styles.insightLabel}>Most Colleges: Gurugram</div>
            <div className={styles.insightSub}>85+ Institutions</div>
          </div>
          <div className={styles.insightCard}>
            <FiAward className={styles.insightIcon} />
            <div className={styles.insightLabel}>Highest NAAC Density: Kurukshetra</div>
            <div className={styles.insightSub}>54% Accredited</div>
          </div>
          <div className={styles.insightCard}>
            <FiTrendingUp className={styles.insightIcon} />
            <div className={styles.insightLabel}>Fastest Growing: Rohtak</div>
            <div className={styles.insightSub}>23% Increase in 3 Years</div>
          </div>
          <div className={styles.insightCard}>
            <FiBookOpen className={styles.insightIcon} />
            <div className={styles.insightLabel}>Most Govt Colleges: Hisar</div>
            <div className={styles.insightSub}>15 Institutions</div>
          </div>
          <div className={styles.insightCard}>
            <FiStar className={styles.insightIcon} />
            <div className={styles.insightLabel}>Sanskrit IKS Focus: Bhiwani</div>
            <div className={styles.insightSub}>Model Sanskriti College</div>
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
