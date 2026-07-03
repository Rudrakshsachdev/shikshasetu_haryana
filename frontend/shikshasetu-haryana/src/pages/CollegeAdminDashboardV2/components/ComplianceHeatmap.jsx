import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Building2, 
  AlertTriangle, 
  Activity, 
  Filter, 
  Layers, 
  Search, 
  Award, 
  Info, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle,
  Download,
  Loader2,
  X,
  ChevronDown
} from 'lucide-react';
import { fetchActionPlanBenchmarks, downloadPerformanceReport } from '../../../services/api';
import styles from './ComplianceHeatmap.module.css';

// Short names for display in column headers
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

// Parameter Category Mapping
const CRITERIA_CATEGORY_MAP = {
  12: 'infrastructure',
  18: 'infrastructure',
  8: 'faculty',
  9: 'faculty',
  10: 'faculty',
  25: 'faculty',
  26: 'faculty',
  19: 'placements',
  20: 'placements',
  21: 'placements',
  22: 'placements'
};

const getFormattedTargetValue = (b) => {
  if (!b || b.benchmark_value === undefined || b.benchmark_value === null) return "";
  const val = parseFloat(b.benchmark_value);
  if (isNaN(val)) return "";
  const valStr = val % 1 === 0 ? val.toFixed(0) : val.toString();
  if (b.unit === '%') {
    return `${valStr}%`;
  } else if (b.unit === 'ratio') {
    return `${valStr}:1`;
  } else if (b.unit === 'lakhs') {
    return `${valStr}L`;
  }
  return valStr;
};

const ComplianceHeatmap = ({ collegePlans = [], colleges = [] }) => {
  // Filter States
  const [selectedDistrict, setSelectedDistrict] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedYear, setSelectedYear] = useState('yr3');
  const [modelSanskritiOnly, setModelSanskritiOnly] = useState(false);
  const [selectedCollegeCode, setSelectedCollegeCode] = useState('all');

  // Benchmarks State
  const [benchmarks, setBenchmarks] = useState([]);
  const [loadingBenchmarks, setLoadingBenchmarks] = useState(true);

  // Export Modal States
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState('excel'); // 'excel' or 'pdf'
  const [exportType, setExportType] = useState('single_year'); // 'single_year' or 'all_years'
  const [exportMode, setExportMode] = useState('single');
  const [exportYear, setExportYear] = useState('yr3');
  const [selectedExportColleges, setSelectedExportColleges] = useState([]);
  const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
  const [exportSearch, setExportSearch] = useState('');
  const [exportLoading, setExportLoading] = useState(false);

  const exportDropdownRef = useRef(null);

  // Close export dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (exportDropdownRef.current && !exportDropdownRef.current.contains(event.target)) {
        setIsExportDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleOpenExport = (format = 'excel') => {
    setExportFormat(format);
    if (selectedCollegeCode && selectedCollegeCode !== 'all') {
      setSelectedExportColleges([selectedCollegeCode]);
      setExportMode('single');
    } else {
      // Default to exporting all filtered colleges
      setSelectedExportColleges(filteredColleges.map(c => c.code));
      setExportMode('multi');
    }
    setExportType('single_year');
    setExportYear(selectedYear);
    setIsExportModalOpen(true);
  };

  const handleDownloadReport = async () => {
    setExportLoading(true);
    try {
      let codesStr = 'all';
      if (exportMode === 'single') {
        if (selectedExportColleges.length === 0) {
          throw new Error('Please select an institution');
        }
        codesStr = selectedExportColleges[0];
      } else if (exportMode === 'multi') {
        if (selectedExportColleges.length === 0) {
          throw new Error('Please select at least one institution');
        }
        codesStr = selectedExportColleges.join(',');
      }

      const targetYear = exportType === 'all_years' ? 'all' : exportYear;
      
      const blob = await downloadPerformanceReport({
        colleges: codesStr,
        year: targetYear,
        format: exportFormat,
        district: selectedDistrict,
        type: selectedType,
        search: collegeSearch
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      const fileExt = exportFormat === 'pdf' ? 'pdf' : 'xlsx';
      const fileName = exportType === 'all_years'
        ? `Institutional_Performance_Historical_Report.${fileExt}`
        : `Institutional_Performance_Audit_Report_${exportYear}.${fileExt}`;
      
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      setIsExportModalOpen(false);
    } catch (err) {
      console.error(err);
      alert(err.message || `Failed to download ${exportFormat === 'pdf' ? 'PDF' : 'Excel'} report`);
    } finally {
      setExportLoading(false);
    }
  };

  // Tooltip & Search States
  const [hoveredCell, setHoveredCell] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const [collegeSearch, setCollegeSearch] = useState('');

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

  // Compute unique districts from colleges list
  const districts = useMemo(() => {
    const set = new Set(colleges.map(c => c.district).filter(Boolean));
    return Array.from(set).sort();
  }, [colleges]);

  // Compute unique types dynamically from colleges list
  const types = useMemo(() => {
    const map = new Map();
    colleges.forEach(c => {
      if (c.typeValue && c.type && c.type !== 'Not Specified') {
        map.set(c.typeValue, c.type);
      }
    });
    return Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [colleges]);

  // Sorted list of all colleges for the dropdown filter
  const allCollegesSorted = useMemo(() => {
    return [...colleges].sort((a, b) => a.name.localeCompare(b.name));
  }, [colleges]);

  // Map college plans for faster lookup by college code
  const plansLookup = useMemo(() => {
    const map = {};
    collegePlans.forEach(plan => {
      map[plan.college_code] = plan;
    });
    return map;
  }, [collegePlans]);

  // Filter columns (benchmarks) based on selected category
  const filteredBenchmarks = useMemo(() => {
    return benchmarks.filter(b => {
      const cat = CRITERIA_CATEGORY_MAP[b.criteria_id] || 'academic';
      if (selectedCategory === 'all') return true;
      return cat === selectedCategory;
    });
  }, [benchmarks, selectedCategory]);

  // Filter colleges based on user selections
  const filteredColleges = useMemo(() => {
    return colleges.filter(c => {
      // If a specific college is selected, bypass all other filters
      if (selectedCollegeCode !== 'all') {
        return c.code === selectedCollegeCode;
      }

      // District Filter
      if (selectedDistrict !== 'all' && c.district !== selectedDistrict) return false;
      
      // Type Filter (e.g. government, aided)
      if (selectedType !== 'all' && c.typeValue !== selectedType) return false;

      // Model Sanskriti status
      if (modelSanskritiOnly && !c.isModelSanskriti) return false;

      // Search Query
      if (collegeSearch.trim()) {
        const q = collegeSearch.toLowerCase();
        const matchesName = c.name.toLowerCase().includes(q);
        const matchesCode = c.code.toLowerCase().includes(q);
        if (!matchesName && !matchesCode) return false;
      }

      return true;
    });
  }, [colleges, selectedCollegeCode, selectedDistrict, selectedType, modelSanskritiOnly, collegeSearch]);

  // Compliance evaluation logic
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

  // Pre-calculate compliance matrix data for the filtered view
  const matrixData = useMemo(() => {
    if (!benchmarks.length) return [];

    return filteredColleges.map(c => {
      const plan = plansLookup[c.code];
      const rowCells = {};
      let metCount = 0;
      let appCount = 0;
      let failCount = 0;
      let totalAvailable = 0;

      benchmarks.forEach(b => {
        const cKey = `c${b.criteria_id}`;
        const rawVal = plan?.criteria_data?.[cKey]?.[selectedYear];
        const status = evaluateCompliance(rawVal, b);

        rowCells[b.criteria_id] = {
          value: rawVal ?? null,
          status
        };

        if (status !== 'empty') {
          totalAvailable++;
          if (status === 'met') metCount++;
          else if (status === 'approaching') appCount++;
          else if (status === 'failed') failCount++;
        }
      });

      // Calculate compliance index percentage
      const complianceScore = totalAvailable > 0 
        ? Math.round((metCount / totalAvailable) * 100) 
        : 0;

      return {
        college: c,
        planStatus: plan?.status || 'not_started',
        cells: rowCells,
        metCount,
        appCount,
        failCount,
        totalAvailable,
        complianceScore
      };
    });
  }, [filteredColleges, plansLookup, benchmarks, selectedYear]);

  // Sort colleges so lowest-performing are highlighted or sorted if desired
  // We'll keep them alphabetically, but we can compute bottom colleges easily
  
  // Calculate column (parameter) compliance summaries
  const columnSummaries = useMemo(() => {
    if (!benchmarks.length || !matrixData.length) return {};

    const summaries = {};
    benchmarks.forEach(b => {
      let met = 0;
      let approaching = 0;
      let failed = 0;
      let filled = 0;

      matrixData.forEach(row => {
        const cell = row.cells[b.criteria_id];
        if (cell && cell.status !== 'empty') {
          filled++;
          if (cell.status === 'met') met++;
          else if (cell.status === 'approaching') approaching++;
          else if (cell.status === 'failed') failed++;
        }
      });

      const total = matrixData.length;
      summaries[b.criteria_id] = {
        metPercent: filled > 0 ? Math.round((met / filled) * 100) : 0,
        appPercent: filled > 0 ? Math.round((approaching / filled) * 100) : 0,
        failPercent: filled > 0 ? Math.round((failed / filled) * 100) : 0,
        filledPercent: total > 0 ? Math.round((filled / total) * 100) : 0,
        filledCount: filled,
        metCount: met,
        failedCount: failed,
        appCount: approaching
      };
    });

    return summaries;
  }, [benchmarks, matrixData]);

  // Compute statewide systemic bottlenecks (lowest compliance % parameters)
  const systemicBottleneck = useMemo(() => {
    if (!filteredBenchmarks.length || !columnSummaries) return null;

    let worstParam = null;
    let lowestRate = 101;

    filteredBenchmarks.forEach(b => {
      const summary = columnSummaries[b.criteria_id];
      if (summary && summary.filledCount > 0) {
        // We look at Met %
        if (summary.metPercent < lowestRate) {
          lowestRate = summary.metPercent;
          worstParam = b;
        }
      }
    });

    if (!worstParam) return null;

    return {
      benchmark: worstParam,
      rate: lowestRate,
      failedPercent: columnSummaries[worstParam.criteria_id].failPercent,
      failedCount: columnSummaries[worstParam.criteria_id].failedCount,
      totalFilled: columnSummaries[worstParam.criteria_id].filledCount
    };
  }, [filteredBenchmarks, columnSummaries]);

  // Compute bottom 3 performing colleges in the current view
  const prioritySupportColleges = useMemo(() => {
    if (matrixData.length === 0) return [];
    
    // Filter out colleges that have not started or submitted empty data
    const activeData = matrixData.filter(row => row.totalAvailable > 0);
    
    return [...activeData]
      .sort((a, b) => a.complianceScore - b.complianceScore)
      .slice(0, 3);
  }, [matrixData]);

  // Track mouse coordinates for tooltip
  const handleMouseMove = (e) => {
    setTooltipPos({ x: e.clientX + 16, y: e.clientY + 16 });
  };

  if (loadingBenchmarks) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px', gap: '16px' }}>
        <Activity className={styles.pulseIcon} size={36} style={{ color: '#ea580c', animation: 'spin 2s linear infinite' }} />
        <p style={{ color: '#64748b', fontSize: '14px', fontWeight: '500' }}>Loading benchmark matrices...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* ── Filter Controls Card ── */}
      <div className={styles.filterCard}>
        <div className={styles.filterHeader}>
          <div className={styles.filterTitleGroup}>
            <h3>Institutional Performance Metrics</h3>
            <p>Statewide compliance tracking and target achievement matrix for Model Sanskriti colleges.</p>
          </div>
          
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
              Year 1 Target
            </button>
            <button 
              className={`${styles.segmentBtn} ${selectedYear === 'yr2' ? styles.segmentBtnActive : ''}`}
              onClick={() => setSelectedYear('yr2')}
            >
              Year 2 Target
            </button>
            <button 
              className={`${styles.segmentBtn} ${selectedYear === 'yr3' ? styles.segmentBtnActive : ''}`}
              onClick={() => setSelectedYear('yr3')}
            >
              Year 3 Target
            </button>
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
                    if (selected.typeValue) {
                      setSelectedType(selected.typeValue);
                    }
                    setCollegeSearch('');
                  }
                }
              }}
            >
              <option value="all">All Institutions</option>
              {allCollegesSorted.map(c => (
                <option key={c.code} value={c.code}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* District Filter */}
          <div className={styles.controlGroup}>
            <label className={styles.controlLabel}>District</label>
            <select 
              className={styles.selectInput}
              value={selectedDistrict}
              onChange={(e) => {
                setSelectedDistrict(e.target.value);
                setSelectedCollegeCode('all');
              }}
            >
              <option value="all">All Districts ({districts.length})</option>
              {districts.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {/* College Category Filter */}
          <div className={styles.controlGroup}>
            <label className={styles.controlLabel}>College Type</label>
            <select 
              className={styles.selectInput}
              value={selectedType}
              onChange={(e) => {
                setSelectedType(e.target.value);
                setSelectedCollegeCode('all');
              }}
            >
              <option value="all">All Types</option>
              {types.map(([val, display]) => (
                <option key={val} value={val}>{display}</option>
              ))}
            </select>
          </div>

          {/* Parameter Category Filter */}
          <div className={styles.controlGroup}>
            <label className={styles.controlLabel}>Parameter Category</label>
            <select 
              className={styles.selectInput}
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="all">All Quality Parameters</option>
              <option value="infrastructure">Infrastructure & Grants</option>
              <option value="faculty">Faculty & FDP Training</option>
              <option value="placements">Placements & Outcomes</option>
              <option value="academic">Academic & Outreach</option>
            </select>
          </div>

          {/* College Search Box */}
          <div className={styles.controlGroup} style={{ flexGrow: 1 }}>
            <label className={styles.controlLabel}>Search Colleges</label>
            <div style={{ position: 'relative', width: '100%' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '11px', color: '#94a3b8' }} />
              <input
                type="text"
                placeholder="Search college by name or code..."
                value={collegeSearch}
                onChange={(e) => {
                  setCollegeSearch(e.target.value);
                  setSelectedCollegeCode('all');
                }}
                style={{
                  width: '100%',
                  padding: '10px 14px 10px 36px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '13.5px',
                  color: '#334155',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>
        </div>


      </div>

      {/* ── Heatmap Grid Card ── */}
      <div className={styles.gridCard}>
        <div className={styles.gridHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award size={18} style={{ color: '#ea580c' }} />
            <h4 style={{ fontSize: '15px', fontWeight: '700', color: '#0f172a', margin: 0 }}>
              Benchmark Compliance Grid ({filteredColleges.length} Colleges, {filteredBenchmarks.length} Parameters)
            </h4>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <div className={styles.legend}>
              <div className={styles.legendItem}>
                <span className={`${styles.legendColor} ${styles.colorMet}`} />
                <span>Met Target</span>
              </div>
              <div className={styles.legendItem}>
                <span className={`${styles.legendColor} ${styles.colorApproaching}`} />
                <span>Approaching (&gt;90%)</span>
              </div>
              <div className={styles.legendItem}>
                <span className={`${styles.legendColor} ${styles.colorFailed}`} />
                <span>Below Benchmark</span>
              </div>
              <div className={styles.legendItem}>
                <span className={`${styles.legendColor} ${styles.colorNoData}`} />
                <span>No Data / Pending</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className={styles.exportBtn}
                onClick={() => handleOpenExport('excel')}
              >
                <Download size={14} />
                <span>Export to Excel</span>
              </button>
              <button
                type="button"
                className={styles.exportBtn}
                onClick={() => handleOpenExport('pdf')}
              >
                <Download size={14} />
                <span>Export as PDF</span>
              </button>
            </div>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          {matrixData.length === 0 ? (
            <div style={{ padding: '64px', textItems: 'center', textAlign: 'center', color: '#94a3b8' }}>
              <AlertCircle size={40} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
              <p style={{ fontSize: '14px', fontWeight: '600', margin: 0 }}>No colleges match the selected filter criteria.</p>
            </div>
          ) : (
            <table className={styles.heatmapTable}>
              <thead>
                <tr>
                  <th className={styles.stickyCol}>Model Sanskriti Colleges</th>
                  {filteredBenchmarks.map(b => {
                    const formattedTarget = getFormattedTargetValue(b);
                    const displayCode = formattedTarget ? `C${b.criteria_id} (${formattedTarget})` : `C${b.criteria_id}`;
                    return (
                      <th key={b.criteria_id} className={styles.paramHeader} title={b.label}>
                        <span className={styles.paramHeaderId}>{displayCode}</span>
                        <span className={styles.paramHeaderLabel}>{SHORT_NAMES[b.criteria_id] || b.label}</span>
                      </th>
                    );
                  })}
                  <th className={styles.stickyScoreCol}>Overall Compliance</th>
                </tr>
              </thead>
              <tbody>
                {matrixData.map(row => (
                  <tr key={row.college.code}>
                    <td className={`${styles.stickyCol} ${styles.collegeNameCell}`}>
                      <div>{row.college.name}</div>
                      <span className={styles.collegeTypeBadge}>{row.college.district} • {row.college.type}</span>
                    </td>
                    
                    {filteredBenchmarks.map(b => {
                      const cell = row.cells[b.criteria_id];
                      let cellClass = styles.cellNoData;
                      let displayVal = 'N/A';
                      
                      if (cell && cell.status !== 'empty') {
                        if (cell.status === 'met') cellClass = styles.cellMet;
                        else if (cell.status === 'approaching') cellClass = styles.cellApproaching;
                        else if (cell.status === 'failed') cellClass = styles.cellFailed;
                        
                        // Append unit if necessary
                        const formattedVal = cell.value;
                        if (b.unit === '%') displayVal = `${formattedVal}%`;
                        else if (b.unit === 'ratio') displayVal = `${formattedVal}:1`;
                        else displayVal = formattedVal;
                      }

                      return (
                        <td 
                          key={b.criteria_id}
                          className={`${styles.heatmapCell} ${cellClass}`}
                          onMouseEnter={() => setHoveredCell({
                            college: row.college,
                            benchmark: b,
                            cellVal: cell?.value,
                            status: cell?.status
                          })}
                          onMouseLeave={() => setHoveredCell(null)}
                          onMouseMove={handleMouseMove}
                        >
                          <div className={styles.cellContent}>
                            {displayVal === 'N/A' ? (
                              <span className={styles.cellNoDataText}>N/A</span>
                            ) : (
                              <span>{displayVal}</span>
                            )}
                          </div>
                        </td>
                      );
                    })}

                    <td className={`${styles.stickyScoreCol} ${styles.overallScoreCell}`}>
                      {row.totalAvailable > 0 ? (
                        <>
                          <span style={{ 
                            color: row.complianceScore >= 80 ? '#16a34a' : row.complianceScore >= 50 ? '#d97706' : '#ef4444' 
                          }}>
                            {row.complianceScore}%
                          </span>
                          <span className={styles.overallScoreProgress}>
                            ({row.metCount}/{row.totalAvailable})
                          </span>
                        </>
                      ) : (
                        <span style={{ color: '#94a3b8', fontStyle: 'italic', fontSize: '11px' }}>Unsubmitted</span>
                      )}
                    </td>
                  </tr>
                ))}

                {/* Statewide Column Compliance Summary Row */}
                <tr className={styles.statewideRow}>
                  <td className={`${styles.stickyCol} ${styles.collegeNameCell}`}>
                    <strong>Statewide Compliance Avg</strong>
                    <span className={styles.collegeTypeBadge}>Aggregated Filtered Matrix</span>
                  </td>
                  
                  {filteredBenchmarks.map(b => {
                    const summary = columnSummaries[b.criteria_id];
                    const metPercent = summary ? summary.metPercent : 0;
                    const filledCount = summary ? summary.filledCount : 0;

                    return (
                      <td key={b.criteria_id}>
                        {filledCount > 0 ? (
                          <div className={styles.statewideCell}>
                            <span className={styles.statewidePercent} style={{
                              color: metPercent >= 80 ? '#16a34a' : metPercent >= 50 ? '#d97706' : '#ef4444'
                            }}>
                              {metPercent}%
                            </span>
                            <span className={styles.statewideLabel}>Met ({summary.metCount}/{filledCount})</span>
                          </div>
                        ) : (
                          <span style={{ color: '#94a3b8', fontStyle: 'italic', fontSize: '11px' }}>—</span>
                        )}
                      </td>
                    );
                  })}

                  <td className={`${styles.stickyScoreCol}`} style={{ textAlign: 'center' }}>
                    {/* Overall statewide matrix score */}
                    {(() => {
                      let totalMet = 0;
                      let totalFilled = 0;
                      filteredBenchmarks.forEach(b => {
                        const summary = columnSummaries[b.criteria_id];
                        if (summary) {
                          totalMet += summary.metCount;
                          totalFilled += summary.filledCount;
                        }
                      });
                      const statewideAvg = totalFilled > 0 ? Math.round((totalMet / totalFilled) * 100) : 0;
                      return (
                        <div className={styles.statewideCell}>
                          <span className={styles.statewidePercent} style={{
                            color: statewideAvg >= 80 ? '#16a34a' : statewideAvg >= 50 ? '#d97706' : '#ef4444'
                          }}>
                            {statewideAvg}%
                          </span>
                          <span className={styles.statewideLabel}>Total Met</span>
                        </div>
                      );
                    })()}
                  </td>
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ── Analytics Widgets Grid (Bottlenecks & Priority Support) ── */}
      <div className={styles.widgetsGrid}>
        {/* Systemic Bottleneck Alerts Widget */}
        <div className={styles.widgetCard}>
          <div className={styles.widgetHeader}>
            <div className={`${styles.widgetIcon} ${styles.iconWarning}`}>
              <AlertTriangle size={18} />
            </div>
            <div>
              <p>Statewide Bottleneck Alert</p>
              <h4>Systemic Quality Bottlenecks</h4>
            </div>
          </div>
          
          {systemicBottleneck ? (
            <>
              <p className={styles.alertText}>
                <strong>c{systemicBottleneck.benchmark.criteria_id} ({systemicBottleneck.benchmark.label})</strong> shows the lowest compliance rate in the current filtered category. Immediate intervention is advised.
              </p>
              <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
                <div className={styles.metricValueRow}>
                  <span className={styles.metricVal} style={{ color: '#ef4444' }}>
                    {systemicBottleneck.rate}%
                  </span>
                  <span className={styles.metricLabel}>Compliance Rate</span>
                </div>
                <div style={{ fontSize: '12.5px', color: '#64748b', borderLeft: '1px solid #e2e8f0', paddingLeft: '16px' }}>
                  <strong>{systemicBottleneck.failedCount} out of {systemicBottleneck.totalFilled}</strong> colleges failed to reach the target of {systemicBottleneck.benchmark.benchmark_display}.
                </div>
              </div>
            </>
          ) : (
            <p className={styles.alertText} style={{ color: '#64748b', fontStyle: 'italic', margin: 0 }}>
              No data available to calculate systemic bottlenecks. Add more criteria or colleges.
            </p>
          )}
        </div>

        {/* Priority Support Institutions Widget */}
        <div className={styles.widgetCard}>
          <div className={styles.widgetHeader}>
            <div className={`${styles.widgetIcon} ${styles.iconSupport}`}>
              <Building2 size={18} />
            </div>
            <div>
              <p>Administrative Interventions</p>
              <h4>Priority Support Institutions</h4>
            </div>
          </div>
          
          {prioritySupportColleges.length > 0 ? (
            <div className={styles.collegeList}>
              <p className={styles.alertText} style={{ margin: '0 0 10px' }}>
                The following institutions have the lowest target compliance in the current criteria category:
              </p>
              {prioritySupportColleges.map(row => (
                <div key={row.college.code} className={styles.collegeItem}>
                  <div className={styles.collegeItemInfo}>
                    <span className={styles.collegeItemName}>{row.college.name}</span>
                    <span className={styles.collegeItemDistrict}>{row.college.district} • {row.college.type}</span>
                  </div>
                  <div className={styles.collegeItemScore}>
                    {row.complianceScore}% Met
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className={styles.alertText} style={{ color: '#64748b', fontStyle: 'italic', margin: 0 }}>
              No colleges with submitted data to display in the priority support list.
            </p>
          )}
        </div>
      </div>

      {/* ── Custom Hover Tooltip (Fixed to Viewport on Mousemove) ── */}
      {hoveredCell && (
        <div 
          className={styles.customTooltip}
          style={{
            position: 'fixed',
            left: `${tooltipPos.x}px`,
            top: `${tooltipPos.y}px`,
            zIndex: 9999
          }}
        >
          <div className={styles.tooltipHeader}>
            <h5 className={styles.tooltipCollegeName}>{hoveredCell.college.name}</h5>
            <span className={styles.tooltipDistrict}>{hoveredCell.college.district}</span>
          </div>
          
          <div className={styles.tooltipParamName}>
            <strong>c{hoveredCell.benchmark.criteria_id}:</strong> {hoveredCell.benchmark.label}
          </div>
          
          <div className={styles.tooltipRow}>
            <span className={styles.tooltipLabel}>Benchmark Target:</span>
            <span className={styles.tooltipVal}>{hoveredCell.benchmark.benchmark_display}</span>
          </div>
          
          <div className={styles.tooltipRow}>
            <span className={styles.tooltipLabel}>College Value ({selectedYear.toUpperCase()}):</span>
            <span className={styles.tooltipVal}>
              {hoveredCell.cellVal !== null && hoveredCell.cellVal !== undefined ? (
                <>
                  {hoveredCell.cellVal}
                  {hoveredCell.benchmark.unit === '%' ? '%' : hoveredCell.benchmark.unit === 'ratio' ? ':1' : ` ${hoveredCell.benchmark.unit}`}
                </>
              ) : 'Pending / No Data'}
            </span>
          </div>

          <div className={styles.tooltipRow} style={{ marginTop: '12px', borderTop: '1px solid #f1f5f9', paddingTop: '8px' }}>
            <span className={styles.tooltipLabel}>Compliance Status:</span>
            <span className={`${styles.statusBadge} ${
              hoveredCell.status === 'met' 
                ? styles.badgeMet 
                : hoveredCell.status === 'approaching' 
                  ? styles.badgeApproaching 
                  : hoveredCell.status === 'failed' 
                    ? styles.badgeFailed 
                    : styles.badgeNoData
            }`}>
              {hoveredCell.status === 'met' 
                ? 'Met' 
                : hoveredCell.status === 'approaching' 
                  ? 'Approaching (>90%)' 
                  : hoveredCell.status === 'failed' 
                    ? 'Below Target' 
                    : 'No Data'}
            </span>
          </div>
        </div>
      )}

      {/* ── EXPORT MODAL ── */}
      {isExportModalOpen && (
        <div className={styles.exportModalOverlay}>
          <div className={styles.exportModalContent}>
            <div className={styles.exportModalHeader}>
              <h3>Export Institutional Performance Report ({exportFormat === 'pdf' ? 'PDF' : 'Excel'})</h3>
              <button className={styles.exportCloseBtn} onClick={() => setIsExportModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <div className={styles.exportModalBody}>
              {/* Export Type Selection */}
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Export Type</label>
                <div className={styles.modeOptions}>
                  <label className={styles.modeLabel}>
                    <input
                      type="radio"
                      name="exportType"
                      value="single_year"
                      checked={exportType === 'single_year'}
                      onChange={() => setExportType('single_year')}
                    />
                    <span>Single Year</span>
                  </label>
                  <label className={styles.modeLabel}>
                    <input
                      type="radio"
                      name="exportType"
                      value="all_years"
                      checked={exportType === 'all_years'}
                      onChange={() => setExportType('all_years')}
                    />
                    <span>Historical (All Years)</span>
                  </label>
                </div>
              </div>

              {/* Year Cards for Single Year */}
              {exportType === 'single_year' && (
                <div className={styles.formGroup + ' ' + styles.selectYearWrapper}>
                  <label className={styles.formLabel}>Select Target Year</label>
                  <div className={styles.selectYearGrid}>
                    {[
                      { id: 'baseline', label: 'Baseline' },
                      { id: 'yr1', label: 'Year 1' },
                      { id: 'yr2', label: 'Year 2' },
                      { id: 'yr3', label: 'Year 3' }
                    ].map(yrOpt => (
                      <div
                        key={yrOpt.id}
                        className={`${styles.yearCard} ${exportYear === yrOpt.id ? styles.yearCardActive : ''}`}
                        onClick={() => setExportYear(yrOpt.id)}
                      >
                        <span className={styles.yearLabel}>{yrOpt.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Institution Selection Mode */}
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Selection Scope</label>
                <div className={styles.modeOptions}>
                  <label className={styles.modeLabel}>
                    <input
                      type="radio"
                      name="exportMode"
                      value="multi"
                      checked={exportMode === 'multi'}
                      onChange={() => {
                        setExportMode('multi');
                        setSelectedExportColleges(filteredColleges.map(c => c.code));
                      }}
                    />
                    <span>Filtered Dataset ({filteredColleges.length} Colleges)</span>
                  </label>
                  <label className={styles.modeLabel}>
                    <input
                      type="radio"
                      name="exportMode"
                      value="single"
                      checked={exportMode === 'single'}
                      onChange={() => {
                        setExportMode('single');
                        if (filteredColleges.length > 0) {
                          setSelectedExportColleges([filteredColleges[0].code]);
                        }
                      }}
                    />
                    <span>Single Institution</span>
                  </label>
                </div>
              </div>

              {/* Single Institution Dropdown */}
              {exportMode === 'single' && (
                <div className={styles.formGroup} style={{ position: 'relative' }}>
                  <label className={styles.formLabel}>Select Institution</label>
                  <select
                    className={styles.selectInput}
                    value={selectedExportColleges[0] || ''}
                    onChange={(e) => setSelectedExportColleges([e.target.value])}
                    style={{ width: '100%' }}
                  >
                    {filteredColleges.map(c => (
                      <option key={c.code} value={c.code}>
                        {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Multi Institution Dropdown */}
              {exportMode === 'multi' && (
                <div className={styles.formGroup} style={{ position: 'relative' }}>
                  <label className={styles.formLabel}>Selected Institutions ({selectedExportColleges.length} selected)</label>
                  <div className={styles.multiSelectContainer} ref={exportDropdownRef}>
                    <button
                      type="button"
                      className={styles.multiSelectTrigger}
                      onClick={() => setIsExportDropdownOpen(!isExportDropdownOpen)}
                    >
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '350px' }}>
                        {selectedExportColleges.length === 0
                          ? 'Select colleges...'
                          : `${selectedExportColleges.length} colleges selected`}
                      </span>
                      <ChevronDown size={16} />
                    </button>

                    {isExportDropdownOpen && (
                      <div className={styles.multiSelectDropdown}>
                        <div className={styles.dropdownSearchWrapper}>
                          <div style={{ position: 'relative' }}>
                            <Search size={14} style={{ position: 'absolute', left: '10px', top: '9px', color: '#94a3b8' }} />
                            <input
                              type="text"
                              placeholder="Search colleges..."
                              className={styles.dropdownSearchInput}
                              value={exportSearch}
                              onChange={(e) => setExportSearch(e.target.value)}
                              onClick={(e) => e.stopPropagation()}
                            />
                          </div>
                        </div>
                        <div className={styles.multiSelectOptions}>
                          {filteredColleges
                            .filter((c) => {
                              const q = exportSearch.toLowerCase();
                              return c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q);
                            })
                            .map((c) => {
                              const isChecked = selectedExportColleges.includes(c.code);
                              return (
                                <label key={c.code} className={styles.multiSelectOption}>
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={() => {
                                      if (isChecked) {
                                        setSelectedExportColleges(selectedExportColleges.filter(code => code !== c.code));
                                      } else {
                                        setSelectedExportColleges([...selectedExportColleges, c.code]);
                                      }
                                    }}
                                  />
                                  <span className={styles.optionText}>{c.name} ({c.code})</span>
                                </label>
                              );
                            })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className={styles.exportModalFooter}>
              <button
                type="button"
                className={styles.cancelBtn}
                onClick={() => setIsExportModalOpen(false)}
                disabled={exportLoading}
              >
                Cancel
              </button>
              <button
                type="button"
                className={styles.downloadBtn}
                onClick={handleDownloadReport}
                disabled={exportLoading || (exportMode === 'multi' && selectedExportColleges.length === 0)}
              >
                {exportLoading ? (
                  <>
                    <Loader2 size={16} className={styles.spinner} />
                    Generating...
                  </>
                ) : (
                  <>
                    <Download size={16} />
                    Download Report
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplianceHeatmap;
