import React, { useState, useRef } from 'react';
import styles from './HaryanaMap.module.css';

// Approximate stylized polygons for 22 districts.
// Coordinates are mapped to a 800x600 viewBox.
const DISTRICT_PATHS = {
  "Panchkula": "M 480 50 L 520 20 L 550 50 L 530 100 L 490 90 Z",
  "Ambala": "M 490 90 L 530 100 L 540 150 L 480 160 L 460 120 Z",
  "Yamunanagar": "M 530 100 L 590 120 L 610 180 L 540 150 Z",
  "Kurukshetra": "M 480 160 L 540 150 L 530 200 L 460 210 Z",
  "Kaithal": "M 420 150 L 480 160 L 460 210 L 400 240 L 380 180 Z",
  "Karnal": "M 530 200 L 590 220 L 600 280 L 540 270 L 480 250 Z",
  "Panipat": "M 480 250 L 540 270 L 550 320 L 490 310 Z",
  "Sonipat": "M 490 310 L 550 320 L 540 380 L 480 370 Z",
  "Jind": "M 400 240 L 460 210 L 480 250 L 490 310 L 410 330 L 360 280 Z",
  "Fatehabad": "M 280 200 L 380 180 L 400 240 L 320 270 L 250 250 Z",
  "Sirsa": "M 120 180 L 280 200 L 250 250 L 150 280 L 100 240 Z",
  "Hisar": "M 250 250 L 320 270 L 325 268 L 320 334 L 280 330 Z",
  "Hansi": "M 325 268 L 400 240 L 360 280 L 380 340 L 320 334 Z",
  "Bhiwani": "M 280 330 L 380 340 L 360 410 L 250 420 L 220 370 Z",
  "Charkhi Dadri": "M 360 410 L 400 380 L 430 430 L 380 460 Z",
  "Rohtak": "M 410 330 L 490 310 L 480 370 L 420 360 L 380 340 Z",
  "Jhajjar": "M 420 360 L 480 370 L 490 420 L 430 430 L 400 380 Z",
  "Mahendragarh": "M 250 420 L 360 410 L 380 460 L 320 540 L 240 500 Z",
  "Rewari": "M 380 460 L 430 430 L 490 420 L 470 480 L 400 520 Z",
  "Gurugram": "M 490 420 L 540 410 L 550 470 L 470 480 Z",
  "Faridabad": "M 540 410 L 580 420 L 590 480 L 550 470 Z",
  "Palwal": "M 550 470 L 590 480 L 600 540 L 530 520 Z",
  "Nuh": "M 470 480 L 550 470 L 530 520 L 480 580 L 430 550 Z"
};

// District label positions (centroid approx)
const DISTRICT_CENTROIDS = {
  "Panchkula": { x: 510, y: 60 },
  "Ambala": { x: 500, y: 130 },
  "Yamunanagar": { x: 570, y: 140 },
  "Kurukshetra": { x: 505, y: 180 },
  "Kaithal": { x: 430, y: 200 },
  "Karnal": { x: 540, y: 240 },
  "Panipat": { x: 515, y: 285 },
  "Sonipat": { x: 515, y: 345 },
  "Jind": { x: 440, y: 270 },
  "Fatehabad": { x: 320, y: 230 },
  "Sirsa": { x: 190, y: 230 },
  "Hisar": { x: 295, y: 290 },
  "Hansi": { x: 355, y: 292 },
  "Bhiwani": { x: 290, y: 370 },
  "Charkhi Dadri": { x: 390, y: 420 },
  "Rohtak": { x: 440, y: 340 },
  "Jhajjar": { x: 445, y: 395 },
  "Mahendragarh": { x: 300, y: 470 },
  "Rewari": { x: 430, y: 480 },
  "Gurugram": { x: 510, y: 445 },
  "Faridabad": { x: 565, y: 445 },
  "Palwal": { x: 565, y: 505 },
  "Nuh": { x: 490, y: 520 }
};

const HaryanaSVG = ({ data, selectedDistrict, onDistrictSelect }) => {
  const [hoveredDistrict, setHoveredDistrict] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const mapRef = useRef(null);

  const getDensityColor = (count) => {
    if (count <= 10) return "#1a3a4a";
    if (count <= 25) return "#1a5c6b";
    if (count <= 50) return "rgba(196, 120, 32, 0.6)";
    if (count <= 80) return "#e06010";
    return "#f47920";
  };

  const handleMouseMove = (e, districtId) => {
    if (!mapRef.current) return;
    const rect = mapRef.current.getBoundingClientRect();
    // Position tooltip slightly right and up from cursor relative to container
    setTooltipPos({
      x: e.clientX - rect.left + 12,
      y: e.clientY - rect.top - 8
    });
    setHoveredDistrict(districtId);
  };

  const handleMouseLeave = () => {
    setHoveredDistrict(null);
  };

  const hoveredData = hoveredDistrict ? data[hoveredDistrict] : null;

  return (
    <div className={styles.svgWrapper} ref={mapRef}>
      <svg 
        viewBox="0 0 800 600" 
        className={styles.svgMap}
        role="group"
        aria-label="Map of Haryana Districts"
      >
        <g className={styles.stateBoundaryGroup}>
          {Object.entries(DISTRICT_PATHS).map(([id, path]) => {
            const districtData = data[id] || { total: 0 };
            const isActive = selectedDistrict === id;
            
            return (
              <g key={id}>
                <path
                  id={id}
                  d={path}
                  className={`${styles.districtPath} ${isActive ? styles.districtActive : ''}`}
                  fill={getDensityColor(districtData.total)}
                  onClick={() => onDistrictSelect(id)}
                  onMouseMove={(e) => handleMouseMove(e, id)}
                  onMouseLeave={handleMouseLeave}
                  tabIndex="0"
                  role="button"
                  aria-label={`${id} — click to view college data`}
                  aria-pressed={isActive}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onDistrictSelect(id);
                    }
                  }}
                />
                <text 
                  x={DISTRICT_CENTROIDS[id].x} 
                  y={DISTRICT_CENTROIDS[id].y} 
                  className={styles.districtLabel}
                >
                  {id}
                </text>
                {/* Show count for districts with active colleges */}
                {districtData.total > 0 && (
                  <text 
                    x={DISTRICT_CENTROIDS[id].x} 
                    y={DISTRICT_CENTROIDS[id].y + 12} 
                    className={styles.districtCount}
                  >
                    {districtData.total}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      {/* Tooltip */}
      <div 
        className={`${styles.tooltip} ${hoveredDistrict ? styles.tooltipVisible : ''}`}
        style={{ left: `${tooltipPos.x}px`, top: `${tooltipPos.y}px` }}
      >
        {hoveredData && (
          <>
            <div className={styles.ttHeader}>{hoveredData.name}</div>
            <div className={styles.ttRow}>
              <span className={styles.ttLabel}>Total Colleges</span>
              <span className={styles.ttValue}>{hoveredData.total}</span>
            </div>
            <div className={styles.ttRow}>
              <span className={styles.ttLabel}>Government</span>
              <span className={styles.ttValue}>{hoveredData.govt}</span>
            </div>
            <div className={styles.ttRow}>
              <span className={styles.ttLabel}>Private</span>
              <span className={styles.ttValue}>{hoveredData.private}</span>
            </div>
            <div className={styles.ttRow}>
              <span className={styles.ttLabel}>NAAC Accredited</span>
              <span className={styles.ttValue}>{hoveredData.naac}</span>
            </div>
            <div className={styles.ttProgressBg}>
              <div 
                className={styles.ttProgressFill} 
                style={{ width: `${(hoveredData.total / 85) * 100}%` }} 
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default HaryanaSVG;
