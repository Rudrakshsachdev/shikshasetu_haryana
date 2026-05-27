import React, { useState, useEffect, useMemo } from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import {
  AlertTriangle,
  Search,
  X,
  Building2,
  Download,
  CheckCircle2,
  Info,
  SlidersHorizontal,
  ChevronRight,
  TrendingDown
} from 'lucide-react';
import { fetchActionPlanBenchmarks } from '../../../services/api';
import styles from './StatewideInterventionGrid.module.css';

// Short names for display in bubble chart labels / tooltip
const SHORT_NAMES = {
  1: 'Enrollment Headcount',
  2: 'Programmes Offered',
  3: 'Value-added Progs',
  4: 'MOOCs Enrolled %',
  5: 'Internships/Projects %',
  6: 'Enrolment Rate %',
  7: 'Reserved Filled %',
  8: 'Student-Teacher Ratio',
  9: 'Teachers vs Sanctioned',
  10: 'NET/Ph.D Teachers %',
  11: 'Student Pass %',
  12: 'Research Grants',
  13: 'Workshops Conducted',
  14: 'UGC Papers/Teacher',
  15: 'Books/Chapters',
  16: 'Outreach Programs',
  17: 'MoUs & Linkages',
  18: 'Student-Computer Ratio',
  19: 'Scholarships %',
  20: 'Career Counseling %',
  21: 'Placement Rate %',
  22: 'Exams Qualified %',
  23: 'Sports Awards',
  24: 'Sports Participation',
  25: 'Conference Support %',
  26: 'Staff FDP Training %'
};

const StatewideInterventionGrid = ({ collegePlans = [], colleges = [] }) => {
  // Filters State
  const [selectedYear, setSelectedYear] = useState('baseline');
  const [selectedDistrict, setSelectedDistrict] = useState('all');
  const [selectedCollegeCode, setSelectedCollegeCode] = useState('all');
  const [modelSanskritiOnly, setModelSanskritiOnly] = useState(false);
  const [drawerSearch, setDrawerSearch] = useState('');

  // Active Selected Metric for Wall of Concern Drawer
  const [activeMetricId, setActiveMetricId] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Benchmarks State
  const [benchmarks, setBenchmarks] = useState([]);
  const [loadingBenchmarks, setLoadingBenchmarks] = useState(true);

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

  // Districts list for filter dropdown
  const districtsList = useMemo(() => {
    const set = new Set(colleges.map(c => c.district).filter(Boolean));
    return Array.from(set).sort();
  }, [colleges]);

  // Sorted list of colleges for the dropdown
  const sortedColleges = useMemo(() => {
    return [...colleges].sort((a, b) => a.name.localeCompare(b.name));
  }, [colleges]);

  // Map college plans for faster lookup
  const plansLookup = useMemo(() => {
    const map = {};
    collegePlans.forEach(plan => {
      map[plan.college_code] = plan;
    });
    return map;
  }, [collegePlans]);

  // Compute Bubble Data for all 26 Criteria based on filters
  const bubbleData = useMemo(() => {
    if (!benchmarks.length) return [];

    // Filter colleges first
    const filteredColleges = colleges.filter(c => {
      if (selectedCollegeCode !== 'all') {
        return c.code === selectedCollegeCode;
      }
      if (selectedDistrict !== 'all' && c.district !== selectedDistrict) return false;
      if (modelSanskritiOnly && !c.isModelSanskriti) return false;
      return true;
    });

    const totalFilteredColleges = filteredColleges.length;

    return benchmarks.map(bm => {
      const cId = bm.criteria_id;
      const cKey = `c${cId}`;
      const target = parseFloat(bm.benchmark_value);

      let filledCount = 0;
      let belowTargetCount = 0;
      let totalDeficit = 0;
      const weakColleges = [];

      filteredColleges.forEach(col => {
        const plan = plansLookup[col.code];
        const rawVal = plan?.criteria_data?.[cKey]?.[selectedYear];

        if (rawVal !== undefined && rawVal !== null && rawVal !== '') {
          const val = parseFloat(rawVal);
          if (!isNaN(val) && !isNaN(target)) {
            filledCount++;
            
            let isBelow = false;
            let deficitPct = 0;

            const type = bm.benchmark_type;
            if (type === 'gte' || type === 'exact') {
              if (val < target) {
                isBelow = true;
                deficitPct = target > 0 ? ((target - val) / target) * 100 : 0;
              }
            } else if (type === 'lte' || type === 'lt') {
              if (val > target) {
                isBelow = true;
                deficitPct = target > 0 ? ((val - target) / target) * 100 : 0;
              }
            } else if (type === 'eq') {
              if (val !== target) {
                isBelow = true;
                deficitPct = target > 0 ? (Math.abs(val - target) / target) * 100 : 0;
              }
            }

            if (isBelow) {
              belowTargetCount++;
              totalDeficit += deficitPct;
              weakColleges.push({
                collegeName: col.name,
                collegeCode: col.code,
                district: col.district || 'Not Specified',
                value: val,
                target: target,
                unit: bm.unit,
                deficit: Math.round(deficitPct)
              });
            }
          }
        }
      });

      const coverage = totalFilteredColleges > 0 
        ? Math.round((filledCount / totalFilteredColleges) * 100)
        : 0;

      const avgDeficit = filledCount > 0 
        ? Math.round(totalDeficit / filledCount)
        : 0;

      const belowTargetPct = filledCount > 0
        ? Math.round((belowTargetCount / filledCount) * 100)
        : 0;

      return {
        id: cId,
        name: SHORT_NAMES[cId] || bm.label,
        fullName: bm.label,
        unit: bm.unit,
        targetDisplay: bm.benchmark_display,
        // Chart Coordinates
        x: avgDeficit,         // Average Deficit %
        y: coverage,           // Reporting Coverage %
        z: belowTargetCount,   // Bubble size is absolute count of weak colleges
        belowTargetPct,        // Percentage of reporting colleges below target
        filledCount,           // Total reporting colleges
        totalColleges: totalFilteredColleges,
        weakColleges           // Specific institutions failing this parameter
      };
    });
  }, [benchmarks, colleges, plansLookup, selectedYear, selectedDistrict, selectedCollegeCode, modelSanskritiOnly]);

  // Active Metric Object for Drawer details
  const activeMetric = useMemo(() => {
    return bubbleData.find(d => d.id === activeMetricId);
  }, [bubbleData, activeMetricId]);

  // Filtered colleges inside the Wall of Concern drawer based on search
  const filteredWeakColleges = useMemo(() => {
    if (!activeMetric) return [];
    if (!drawerSearch.trim()) return activeMetric.weakColleges;

    const q = drawerSearch.toLowerCase();
    return activeMetric.weakColleges.filter(
      col => col.collegeName.toLowerCase().includes(q) || col.collegeCode.toLowerCase().includes(q)
    );
  }, [activeMetric, drawerSearch]);

  const handleBubbleClick = (data) => {
    if (data && data.id) {
      setActiveMetricId(data.id);
      setDrawerSearch('');
      setIsDrawerOpen(true);
    }
  };

  const handleExportDrawerData = () => {
    if (!activeMetric) return;
    
    // Build CSV Content
    const headers = ['College Code', 'College Name', 'District', 'Current Value', 'Target Value', 'Deficit %'];
    const rows = activeMetric.weakColleges.map(c => [
      c.collegeCode,
      `"${c.collegeName.replace(/"/g, '""')}"`,
      c.district,
      `"${c.value}${c.unit || ''}"`,
      `"${c.target}${c.unit || ''}"`,
      `${c.deficit}%`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `wall_of_concern_c${activeMetric.id}_${selectedYear}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Custom scatter chart tooltip
  const CustomScatterTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className={styles.chartTooltip}>
          <div className={styles.tooltipHeader}>
            <span className={styles.tooltipId}>c{data.id}</span>
            <span className={styles.tooltipTitle}>{data.name}</span>
          </div>
          <div className={styles.tooltipDivider} />
          <div className={styles.tooltipRow}>
            <span>Reporting Coverage:</span>
            <strong>{data.y}% ({data.filledCount}/{data.totalColleges} colleges)</strong>
          </div>
          <div className={styles.tooltipRow}>
            <span>Statewide Avg Deficit:</span>
            <strong style={{ color: data.x > 0 ? '#ef4444' : '#16a34a' }}>
              {data.x}%
            </strong>
          </div>
          <div className={styles.tooltipRow}>
            <span>Below Target Count:</span>
            <strong style={{ color: data.z > 0 ? '#f97316' : '#16a34a' }}>
              {data.z} college{data.z !== 1 ? 's' : ''} ({data.belowTargetPct}%)
            </strong>
          </div>
          <div className={styles.tooltipRow}>
            <span>Benchmark Target:</span>
            <strong>{data.targetDisplay}</strong>
          </div>
          {data.z > 0 && (
            <div className={styles.tooltipAction}>
              Click bubble to view weak institutions
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  if (loadingBenchmarks) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner} />
        <p>Analyzing statewide action plans...</p>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      {/* ── Filter & Options Card ── */}
      <div className={styles.filterCard}>
        <div className={styles.filterHeader}>
          <div>
            <h3>Statewide Intervention Grid</h3>
            <p>Spot weak colleges and system bottlenecks by comparing parameter deficits against coverage rates.</p>
          </div>

          {/* Year Selector */}
          <div className={styles.segmentedControl}>
            {['baseline', 'yr1', 'yr2', 'yr3'].map((yr) => (
              <button
                key={yr}
                className={`${styles.segmentBtn} ${selectedYear === yr ? styles.segmentBtnActive : ''}`}
                onClick={() => setSelectedYear(yr)}
              >
                {yr === 'baseline' ? 'Baseline' : `Year ${yr.charAt(2)} Target`}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.controlsRow}>
          {/* Specific Institution Filter */}
          <div className={styles.controlGroup}>
            <label className={styles.controlLabel}>Select Institution</label>
            <select
              className={styles.selectInput}
              value={selectedCollegeCode}
              onChange={(e) => {
                const code = e.target.value;
                setSelectedCollegeCode(code);
                if (code !== 'all') {
                  const selected = colleges.find(c => c.code === code);
                  if (selected) {
                    if (!selected.isModelSanskriti) {
                      setModelSanskritiOnly(false);
                    }
                    if (selected.district) {
                      setSelectedDistrict(selected.district);
                    }
                  }
                }
              }}
            >
              <option value="all">All Institutions ({colleges.length})</option>
              {sortedColleges.map(c => (
                <option key={c.code} value={c.code}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* District Dropdown */}
          <div className={styles.controlGroup}>
            <label className={styles.controlLabel}>District filter</label>
            <select
              className={styles.selectInput}
              value={selectedDistrict}
              onChange={(e) => {
                setSelectedDistrict(e.target.value);
                setSelectedCollegeCode('all');
              }}
            >
              <option value="all">All Districts ({districtsList.length})</option>
              {districtsList.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {/* Model Sanskriti Toggle */}
          <div className={styles.controlGroupCheckbox}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={modelSanskritiOnly}
                onChange={(e) => {
                  setModelSanskritiOnly(e.target.checked);
                  setSelectedCollegeCode('all');
                }}
                className={styles.checkboxInput}
              />
              Show Model Sanskriti Colleges Only
            </label>
          </div>
        </div>
      </div>

      {/* ── Bubble Chart Panel ── */}
      <div className={styles.chartCard}>
        <div className={styles.chartHeader}>
          <div className={styles.axisKey}>
            <div className={styles.axisKeyItem}>
              <strong>Y-Axis:</strong> Reporting Coverage % (higher = more colleges filled this out)
            </div>
            <div className={styles.axisKeyItem}>
              <strong>X-Axis:</strong> Statewide Average Deficit % (higher = further below target)
            </div>
            <div className={styles.axisKeyItem}>
              <strong>Bubble Size:</strong> Count of Colleges Below Target (larger = more critical)
            </div>
          </div>

          {/* Color Legend */}
          <div className={styles.colorLegend}>
            <div className={styles.colorLegendItem}>
              <span className={`${styles.legendDot} ${styles.colorOk}`} />
              <span>0 Below Target</span>
            </div>
            <div className={styles.colorLegendItem}>
              <span className={`${styles.legendDot} ${styles.colorWarning}`} />
              <span>1-5 Below Target</span>
            </div>
            <div className={styles.colorLegendItem}>
              <span className={`${styles.legendDot} ${styles.colorCritical}`} />
              <span>&gt;5 Below Target</span>
            </div>
          </div>
        </div>

        <div className={styles.chartContainer}>
          <ResponsiveContainer width="100%" height={480}>
            <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                type="number"
                dataKey="x"
                name="Average Deficit"
                unit="%"
                domain={[0, 'auto']}
                tick={{ fill: '#64748b', fontSize: 11 }}
                axisLine={{ stroke: '#cbd5e1' }}
                label={{ value: 'Statewide Average Deficit (%)', position: 'bottom', offset: 0, fill: '#475569', fontSize: 12, fontWeight: 600 }}
              />
              <YAxis
                type="number"
                dataKey="y"
                name="Reporting Coverage"
                unit="%"
                domain={[0, 100]}
                tick={{ fill: '#64748b', fontSize: 11 }}
                axisLine={{ stroke: '#cbd5e1' }}
                label={{ value: 'Reporting Coverage (%)', angle: -90, position: 'insideLeft', offset: 0, fill: '#475569', fontSize: 12, fontWeight: 600 }}
              />
              <ZAxis
                type="number"
                dataKey="z"
                range={[60, 650]}
                name="Below Target Count"
              />
              <Tooltip content={<CustomScatterTooltip />} cursor={{ strokeDasharray: '3 3', stroke: '#cbd5e1' }} />
              <Scatter
                name="Quality Parameters"
                data={bubbleData}
                onClick={handleBubbleClick}
                style={{ cursor: 'pointer' }}
              >
                {bubbleData.map((entry, index) => {
                  let bubbleColor = 'rgba(34, 197, 94, 0.75)'; // Green
                  let strokeColor = '#16a34a';

                  if (entry.z > 5) {
                    bubbleColor = 'rgba(239, 68, 68, 0.8)'; // Glowing Red
                    strokeColor = '#ef4444';
                  } else if (entry.z > 0) {
                    bubbleColor = 'rgba(249, 115, 22, 0.75)'; // Orange
                    strokeColor = '#ea580c';
                  }

                  return (
                    <Cell
                      key={`cell-${index}`}
                      fill={bubbleColor}
                      stroke={strokeColor}
                      strokeWidth={1.5}
                      className={entry.z > 5 ? styles.pulsingBubble : ''}
                    />
                  );
                })}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Slide-Out Drawer: Wall of Concern ── */}
      {isDrawerOpen && activeMetric && (
        <div className={styles.drawerOverlay} onClick={() => setIsDrawerOpen(false)}>
          <div className={styles.drawerContent} onClick={(e) => e.stopPropagation()}>
            {/* Drawer Header */}
            <div className={styles.drawerHeader}>
              <div className={styles.drawerTitleGroup}>
                <div className={styles.drawerBadge}>c{activeMetric.id}</div>
                <div>
                  <h4>Statewide Wall of Concern</h4>
                  <span className={styles.drawerSub}>{activeMetric.fullName}</span>
                </div>
              </div>
              <button className={styles.drawerCloseBtn} onClick={() => setIsDrawerOpen(false)}>
                <X size={20} />
              </button>
            </div>

            {/* Metric KPI Banner */}
            <div className={styles.drawerKPIs}>
              <div className={styles.kpiBox}>
                <span className={styles.kpiLabel}>Colleges Below Target</span>
                <span className={styles.kpiValue} style={{ color: '#ef4444' }}>
                  {activeMetric.z}
                </span>
                <span className={styles.kpiSub}>({activeMetric.belowTargetPct}% of reporting)</span>
              </div>
              <div className={styles.kpiBox}>
                <span className={styles.kpiLabel}>Avg Deficit Gap</span>
                <span className={styles.kpiValue} style={{ color: '#f97316' }}>
                  {activeMetric.x}%
                </span>
                <span className={styles.kpiSub}>Below Benchmark standard</span>
              </div>
              <div className={styles.kpiBox}>
                <span className={styles.kpiLabel}>Target standard</span>
                <span className={styles.kpiValue} style={{ color: '#1e3a8a', fontSize: '18px', fontWeight: '700' }}>
                  {activeMetric.targetDisplay}
                </span>
                <span className={styles.kpiSub}>State benchmark</span>
              </div>
            </div>

            {/* Drawer Action Controls */}
            <div className={styles.drawerActions}>
              <div className={styles.drawerSearchBox}>
                <Search size={16} className={styles.searchIcon} />
                <input
                  type="text"
                  placeholder="Filter colleges by name..."
                  value={drawerSearch}
                  onChange={(e) => setDrawerSearch(e.target.value)}
                  className={styles.drawerSearchInput}
                />
              </div>

              <button
                className={styles.exportBtn}
                onClick={handleExportDrawerData}
                title="Export list of weak institutions to CSV"
              >
                <Download size={14} /> Export CSV
              </button>
            </div>

            {/* Below Target College List */}
            <div className={styles.drawerBody}>
              {filteredWeakColleges.length === 0 ? (
                <div className={styles.emptyDrawerState}>
                  <CheckCircle2 size={40} style={{ color: '#16a34a', opacity: 0.7 }} />
                  <h5>No concerns found</h5>
                  <p>All matching institutions meet or exceed the target of {activeMetric.targetDisplay} for {selectedYear.toUpperCase()}.</p>
                </div>
              ) : (
                <div className={styles.collegeGrid}>
                  {filteredWeakColleges.map((col) => (
                    <div key={col.collegeCode} className={styles.collegeCard}>
                      <div className={styles.collegeCardHeader}>
                        <span className={styles.colCode}>{col.collegeCode}</span>
                        <span className={styles.colDistrict}>{col.district}</span>
                      </div>
                      <h5 className={styles.colName}>{col.collegeName}</h5>
                      <div className={styles.colMetricsRow}>
                        <div className={styles.colMetricItem}>
                          <span>Reported:</span>
                          <strong>{col.value}{col.unit || ''}</strong>
                        </div>
                        <div className={styles.colMetricItem} style={{ borderLeft: '1px solid #e2e8f0', paddingLeft: '12px' }}>
                          <span>Gap Deficit:</span>
                          <strong className={styles.deficitText}>-{col.deficit}%</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StatewideInterventionGrid;
