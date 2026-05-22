import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar, 
  ResponsiveContainer,
  Tooltip
} from 'recharts';
import { 
  Award, 
  Search, 
  ChevronDown, 
  Info, 
  AlertCircle, 
  CheckCircle2, 
  Activity, 
  Building2, 
  HelpCircle, 
  Filter, 
  ArrowUpRight, 
  ArrowDownRight, 
  AlertTriangle 
} from 'lucide-react';
import { fetchActionPlanBenchmarks } from '../../../services/api';
import styles from './NaacReadinessRadar.module.css';

// NAAC Core Criteria Pillar mapping for the 26 parameters
const PILLAR_MAPPING = {
  'Curricular Aspects': [2, 3, 4],
  'Teaching-Learning': [1, 6, 7, 8, 9, 10, 11],
  'Research & Innovation': [12, 13, 14, 15, 16, 17],
  'Infrastructure': [18],
  'Student Support': [5, 19, 20, 21, 22, 23, 24],
  'Governance & FDPs': [25, 26]
};

const NaacReadinessRadar = ({ collegePlans = [], colleges = [] }) => {
  // Selectors State
  const [selectedCollege, setSelectedCollege] = useState('none');
  const [selectedYear, setSelectedYear] = useState('yr3');
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  
  // Benchmarks State
  const [benchmarks, setBenchmarks] = useState([]);
  const [loadingBenchmarks, setLoadingBenchmarks] = useState(true);

  const dropdownRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Fetch benchmarks from backend on mount
  useEffect(() => {
    const loadBenchmarks = async () => {
      try {
        const data = await fetchActionPlanBenchmarks();
        setBenchmarks(data || []);
      } catch (err) {
        console.error('Failed to fetch action plan benchmarks', err);
      } finally {
        setLoadingBenchmarks(false);
      }
    };
    loadBenchmarks();
  }, []);

  // Evaluate single criterion compliance status
  const evaluateCompliance = (value, benchmark) => {
    if (value === undefined || value === null || value === '') return 'empty';
    
    const numValue = parseFloat(value);
    const target = parseFloat(benchmark.benchmark_value);
    
    if (isNaN(numValue) || isNaN(target)) return 'empty';
    
    const type = benchmark.benchmark_type;
    
    if (type === 'gte' || type === 'exact') {
      if (numValue >= target) return 'met';
      if (numValue >= 0.9 * target) return 'approaching';
      return 'failed';
    } else if (type === 'lte' || type === 'lt') {
      if (numValue <= target) return 'met';
      if (numValue <= 1.1 * target) return 'approaching';
      return 'failed';
    } else if (type === 'eq') {
      if (numValue === target) return 'met';
      if (numValue >= 0.9 * target && numValue <= 1.1 * target) return 'approaching';
      return 'failed';
    }
    
    return 'empty';
  };

  // Convert compliance status to percentage points (Met=100, Approaching=50, Failed/Empty=0)
  const getCriteriaPoints = (value, benchmark) => {
    if (!benchmark) return 0;
    const status = evaluateCompliance(value, benchmark);
    if (status === 'met') return 100;
    if (status === 'approaching') return 50;
    return 0;
  };

  // Compute scores for each submitted college plan
  const plansWithScores = useMemo(() => {
    if (!benchmarks.length || !collegePlans.length) return [];
    
    const benchmarkMap = {};
    benchmarks.forEach(b => {
      benchmarkMap[b.criteria_id] = b;
    });

    return collegePlans.map(plan => {
      const scoresByCriteria = {};
      for (let id = 1; id <= 26; id++) {
        const cKey = `c${id}`;
        const value = plan?.criteria_data?.[cKey]?.[selectedYear];
        const benchmark = benchmarkMap[id];
        scoresByCriteria[id] = getCriteriaPoints(value, benchmark);
      }

      const pillarScores = {};
      Object.entries(PILLAR_MAPPING).forEach(([pillarName, criteriaIds]) => {
        let sum = 0;
        criteriaIds.forEach(id => {
          sum += scoresByCriteria[id] || 0;
        });
        pillarScores[pillarName] = Math.round(sum / criteriaIds.length);
      });

      return {
        college_code: plan.college_code,
        pillarScores
      };
    });
  }, [collegePlans, benchmarks, selectedYear]);

  // Compute Statewide Average pillar scores
  const stateAverage = useMemo(() => {
    const avg = {};
    Object.keys(PILLAR_MAPPING).forEach(pillarName => {
      avg[pillarName] = 0;
    });

    if (plansWithScores.length === 0) return avg;

    plansWithScores.forEach(item => {
      Object.keys(PILLAR_MAPPING).forEach(pillarName => {
        avg[pillarName] += item.pillarScores[pillarName];
      });
    });

    Object.keys(PILLAR_MAPPING).forEach(pillarName => {
      avg[pillarName] = Math.round(avg[pillarName] / plansWithScores.length);
    });

    return avg;
  }, [plansWithScores]);

  // Selected College object lookup
  const selectedCollegeObj = useMemo(() => {
    if (selectedCollege === 'none') return null;
    return colleges.find(c => c.code === selectedCollege) || null;
  }, [colleges, selectedCollege]);

  // Selected College plan check
  const selectedCollegePlan = useMemo(() => {
    if (selectedCollege === 'none') return null;
    return collegePlans.find(plan => plan.college_code === selectedCollege) || null;
  }, [collegePlans, selectedCollege]);

  // Compute Selected College pillar scores
  const selectedCollegeScores = useMemo(() => {
    if (selectedCollege === 'none') return null;

    const scores = {};
    Object.keys(PILLAR_MAPPING).forEach(pillarName => {
      scores[pillarName] = 0;
    });

    const benchmarkMap = {};
    benchmarks.forEach(b => {
      benchmarkMap[b.criteria_id] = b;
    });

    const scoresByCriteria = {};
    for (let id = 1; id <= 26; id++) {
      const cKey = `c${id}`;
      const value = selectedCollegePlan?.criteria_data?.[cKey]?.[selectedYear];
      const benchmark = benchmarkMap[id];
      scoresByCriteria[id] = getCriteriaPoints(value, benchmark);
    }

    Object.entries(PILLAR_MAPPING).forEach(([pillarName, criteriaIds]) => {
      let sum = 0;
      criteriaIds.forEach(id => {
        sum += scoresByCriteria[id] || 0;
      });
      scores[pillarName] = Math.round(sum / criteriaIds.length);
    });

    return scores;
  }, [selectedCollege, selectedCollegePlan, benchmarks, selectedYear]);

  // Format dataset for Recharts RadarChart
  const chartData = useMemo(() => {
    return Object.keys(PILLAR_MAPPING).map(pillarName => {
      const item = {
        pillar: pillarName,
        stateAverage: stateAverage[pillarName],
      };
      if (selectedCollegeScores) {
        item.selectedCollege = selectedCollegeScores[pillarName];
      }
      return item;
    });
  }, [stateAverage, selectedCollegeScores]);

  // Dropdown list filters and sorts
  const filteredColleges = useMemo(() => {
    const list = colleges.filter(c => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q);
    });
    return [...list].sort((a, b) => a.name.localeCompare(b.name));
  }, [colleges, searchQuery]);

  // Custom tooltips for polar chart interaction
  const CustomRadarTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className={styles.radarTooltip}>
          <div className={styles.tooltipPillarName}>{data.pillar}</div>
          <div className={styles.tooltipItem}>
            <span>Statewide Average:</span>
            <strong>{data.stateAverage}%</strong>
          </div>
          {data.selectedCollege !== undefined && (
            <div className={styles.tooltipItem} style={{ color: '#ea580c' }}>
              <span>Selected College:</span>
              <strong>{data.selectedCollege}%</strong>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  if (loadingBenchmarks) {
    return (
      <div className={styles.card} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px', gap: '16px' }}>
        <Activity size={36} style={{ color: '#ea580c', animation: 'spin 2s linear infinite' }} />
        <p style={{ color: '#64748b', fontSize: '14px', fontWeight: '500' }}>Loading NAAC Readiness matrices...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        
        {/* Header and Controls Row */}
        <div className={styles.headerRow}>
          <div className={styles.titleGroup}>
            <div className={styles.chartLabel}>Quality Assurance & NAAC Readiness</div>
            <h3 className={styles.chartTitle}>NAAC Pillar Readiness Evaluation</h3>
            <p className={styles.chartSubtitle}>Translating college action plan targets into strategic accreditation criteria.</p>
          </div>

          <div className={styles.controlsRow}>
            {/* Year segmented selector */}
            <div className={styles.segmentedControl}>
              <button 
                className={`${styles.segmentBtn} ${selectedYear === 'baseline' ? styles.segmentBtnActive : ''}`}
                onClick={() => setSelectedYear('baseline')}
              >
                Baseline
              </button>
              <button 
                className={`${styles.segmentBtn} ${selectedYear === 'yr1' ? styles.segmentBtnActive : ''}`}
                onClick={() => setSelectedYear('yr1')}
              >
                Year 1
              </button>
              <button 
                className={`${styles.segmentBtn} ${selectedYear === 'yr2' ? styles.segmentBtnActive : ''}`}
                onClick={() => setSelectedYear('yr2')}
              >
                Year 2
              </button>
              <button 
                className={`${styles.segmentBtn} ${selectedYear === 'yr3' ? styles.segmentBtnActive : ''}`}
                onClick={() => setSelectedYear('yr3')}
              >
                Year 3
              </button>
            </div>

            {/* Custom searchable dropdown */}
            <div className={styles.controlGroup} ref={dropdownRef}>
              <label className={styles.controlLabel}>Compare with Institution</label>
              <button 
                type="button"
                className={`${styles.dropdownTrigger} ${isOpen ? styles.dropdownTriggerActive : ''}`}
                onClick={() => setIsOpen(!isOpen)}
              >
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '180px' }}>
                  {selectedCollege === 'none' ? 'Statewide Average Only' : (selectedCollegeObj?.name || selectedCollege)}
                </span>
                <ChevronDown size={16} style={{ transition: 'transform 0.2s', transform: isOpen ? 'rotate(180deg)' : 'rotate(0)' }} />
              </button>

              {isOpen && (
                <div className={styles.dropdownMenu}>
                  <div className={styles.dropdownSearchWrapper}>
                    <div style={{ position: 'relative' }}>
                      <Search size={14} style={{ position: 'absolute', left: '10px', top: '9px', color: '#94a3b8' }} />
                      <input 
                        type="text"
                        className={styles.dropdownSearchInput}
                        placeholder="Search college by name/code..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  </div>

                  <div className={styles.dropdownList}>
                    {searchQuery === '' && (
                      <button 
                        type="button"
                        className={`${styles.dropdownOption} ${selectedCollege === 'none' ? styles.dropdownOptionActive : ''}`}
                        onClick={() => {
                          setSelectedCollege('none');
                          setIsOpen(false);
                        }}
                      >
                        <span className={styles.dropdownOptionName}>Statewide Average Only</span>
                        <span className={styles.dropdownOptionSubtext}>Aggregate view across all submitted college plans</span>
                      </button>
                    )}

                    {filteredColleges.length > 0 ? (
                      filteredColleges.map(c => {
                        const hasPlan = collegePlans.some(p => p.college_code === c.code);
                        return (
                          <button 
                            key={c.code}
                            type="button"
                            className={`${styles.dropdownOption} ${selectedCollege === c.code ? styles.dropdownOptionActive : ''}`}
                            onClick={() => {
                              setSelectedCollege(c.code);
                              setIsOpen(false);
                            }}
                          >
                            <span className={styles.dropdownOptionName}>{c.name}</span>
                            <span className={styles.dropdownOptionSubtext}>
                              Code: {c.code} • {c.district} • {hasPlan ? 'Plan Submitted' : 'Plan Pending'}
                            </span>
                          </button>
                        );
                      })
                    ) : (
                      <div className={styles.dropdownNoResults}>No colleges found</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Warning banner if selected college has not submitted plan */}
        {selectedCollege !== 'none' && !selectedCollegePlan && (
          <div className={styles.warningAlert}>
            <AlertTriangle className={styles.warningIcon} size={18} />
            <p className={styles.warningText}>
              <strong>Attention:</strong> {selectedCollegeObj?.name || 'Selected college'} has not submitted an Annual Action Plan for the selected year.
              Showing 0% compliance.
            </p>
          </div>
        )}

        {/* Chart + Details Split Layout */}
        <div className={styles.splitLayout}>
          
          {/* Left Side: Radar Chart */}
          <div className={styles.chartContainer}>
            {plansWithScores.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                <AlertCircle size={40} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
                <p style={{ fontWeight: '600', fontSize: '14px' }}>No submitted college action plans found for calculations.</p>
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={340}>
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                    <PolarGrid stroke="#cbd5e1" strokeDasharray="3 3" />
                    <PolarAngleAxis 
                      dataKey="pillar" 
                      tick={{ fill: '#475569', fontSize: 11, fontWeight: 600 }}
                    />
                    <PolarRadiusAxis 
                      angle={30} 
                      domain={[0, 100]} 
                      tick={{ fill: '#94a3b8', fontSize: 9 }}
                      tickFormatter={(v) => `${v}%`}
                    />
                    
                    {/* Statewide Average Radar */}
                    <Radar
                      name="Statewide Average"
                      dataKey="stateAverage"
                      stroke="#4f46e5"
                      fill="#4f46e5"
                      fillOpacity={0.15}
                      strokeWidth={2}
                    />

                    {/* Selected College Radar Overlay */}
                    {selectedCollege !== 'none' && (
                      <Radar
                        name={selectedCollegeObj?.name || 'Selected Institution'}
                        dataKey="selectedCollege"
                        stroke="#ea580c"
                        fill="#ea580c"
                        fillOpacity={0.25}
                        strokeWidth={2.5}
                      />
                    )}

                    <Tooltip content={<CustomRadarTooltip />} />
                  </RadarChart>
                </ResponsiveContainer>

                {/* Legend items */}
                <div className={styles.chartLegend}>
                  <div className={styles.legendItem}>
                    <span className={`${styles.legendColorBox} ${styles.legendStateAvg}`} />
                    <span>Statewide Benchmark Avg ({plansWithScores.length} colleges)</span>
                  </div>
                  {selectedCollege !== 'none' && (
                    <div className={styles.legendItem}>
                      <span className={`${styles.legendColorBox} ${styles.legendSelectedCollege}`} />
                      <span style={{ color: '#ea580c', fontWeight: '700' }}>
                        {selectedCollegeObj?.name || 'Selected Institution'}
                      </span>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Right Side: Analysis Cards */}
          <div className={styles.analysisContainer}>
            <div className={styles.analysisTitle}>Pillar Benchmarking & Analysis</div>
            
            {Object.keys(PILLAR_MAPPING).map(pillarName => {
              const stateScore = stateAverage[pillarName];
              const collegeScore = selectedCollegeScores ? selectedCollegeScores[pillarName] : null;
              
              // Determine strength/weakness badge
              // A pillar is rated based on Selected College if selected, else Statewide average
              const activeScore = collegeScore !== null ? collegeScore : stateScore;
              let ratingBadge = null;
              if (activeScore >= 80) {
                ratingBadge = <span className={`${styles.badge} ${styles.badgeStrength}`}>Strength</span>;
              } else if (activeScore <= 50) {
                ratingBadge = <span className={`${styles.badge} ${styles.badgeWeakness}`}>Weakness</span>;
              } else {
                ratingBadge = <span className={`${styles.badge} ${styles.badgeNeutral}`}>Moderate</span>;
              }

              // Compute comparison delta
              let delta = null;
              if (collegeScore !== null) {
                const diff = collegeScore - stateScore;
                if (diff > 0) {
                  delta = (
                    <span className={`${styles.deltaItem} ${styles.deltaPositive}`}>
                      <ArrowUpRight size={14} />
                      +{diff}%
                    </span>
                  );
                } else if (diff < 0) {
                  delta = (
                    <span className={`${styles.deltaItem} ${styles.deltaNegative}`}>
                      <ArrowDownRight size={14} />
                      {diff}%
                    </span>
                  );
                } else {
                  delta = (
                    <span className={`${styles.deltaItem} ${styles.deltaNeutral}`}>
                      Equal
                    </span>
                  );
                }
              }

              return (
                <div key={pillarName} className={styles.pillarCard}>
                  <div className={styles.pillarHeader}>
                    <span className={styles.pillarName}>{pillarName}</span>
                    {ratingBadge}
                  </div>

                  <div className={styles.scoresRow}>
                    <div className={styles.scoreItem}>
                      <span className={styles.scoreLabel}>State Avg</span>
                      <span className={styles.scoreValue}>{stateScore}%</span>
                    </div>

                    {collegeScore !== null && (
                      <div className={styles.scoreItem}>
                        <span className={styles.scoreLabel}>Institution</span>
                        <span className={`${styles.scoreValue} ${styles.scoreValueSelected}`}>{collegeScore}%</span>
                      </div>
                    )}

                    {delta}
                  </div>
                </div>
              );
            })}
          </div>

        </div>

      </div>
    </div>
  );
};

export default NaacReadinessRadar;
