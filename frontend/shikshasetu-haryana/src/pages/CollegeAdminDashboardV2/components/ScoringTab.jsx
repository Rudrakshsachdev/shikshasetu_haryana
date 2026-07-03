import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  ChevronDown,
  Award,
  AlertCircle,
  TrendingUp,
  MapPin,
  Building2,
  BookOpen,
  Download,
  X,
  Loader2
} from 'lucide-react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import { fetchActionPlanBenchmarks, downloadActionPlanExcel, downloadActionPlanPDF } from '../../../services/api';
import styles from './ScoringTab.module.css';

// Helpers to clean values to floats
function cleanValue(val) {
  if (val === undefined || val === null || val === '') return null;
  const valStr = str => String(str).replace('%', '').replace(':', '').trim();
  const cleaned = valStr(val);
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? null : parsed;
}

export default function ScoringTab({ backendData, triggerToast }) {
  const [selectedCollegeCode, setSelectedCollegeCode] = useState('');
  const [selectedYear, setSelectedYear] = useState('yr3');
  const [rosterSearch, setRosterSearch] = useState('');
  const [dropdownSearch, setDropdownSearch] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [benchmarks, setBenchmarks] = useState([]);
  const [loadingBenchmarks, setLoadingBenchmarks] = useState(true);

  // Excel/PDF Export States
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState('excel'); // 'excel' or 'pdf'
  const [exportType, setExportType] = useState('single_year'); // 'single_year' or 'all_years'
  const [exportMode, setExportMode] = useState('single');
  const [exportYear, setExportYear] = useState('yr3');
  const [selectedExportColleges, setSelectedExportColleges] = useState([]);
  const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
  const [exportSearch, setExportSearch] = useState('');
  const [exportLoading, setExportLoading] = useState(false);

  const dropdownRef = useRef(null);
  const exportDropdownRef = useRef(null);

  // Close dropdowns on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
      if (exportDropdownRef.current && !exportDropdownRef.current.contains(event.target)) {
        setIsExportDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch benchmarks on mount
  useEffect(() => {
    async function loadBenchmarks() {
      try {
        const data = await fetchActionPlanBenchmarks();
        setBenchmarks(data || []);
      } catch (err) {
        console.error('Failed to load action plan benchmarks', err);
      } finally {
        setLoadingBenchmarks(false);
      }
    }
    loadBenchmarks();
  }, []);

  const institutions = backendData?.institutions || [];
  const collegePlans = backendData?.college_plans || [];

  // Set default college on load
  useEffect(() => {
    if (institutions.length > 0 && !selectedCollegeCode) {
      setSelectedCollegeCode(institutions[0].code);
    }
  }, [institutions, selectedCollegeCode]);

  const handleOpenExport = (format = 'excel') => {
    setExportFormat(format);
    if (selectedCollegeCode) {
      setSelectedExportColleges([selectedCollegeCode]);
    } else if (institutions.length > 0) {
      setSelectedExportColleges([institutions[0].code]);
    }
    setExportMode('single');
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

      if (triggerToast) {
        triggerToast(`Generating your ${exportFormat === 'pdf' ? 'PDF' : 'Excel'} report, please wait...`);
      }

      const targetYear = exportType === 'all_years' ? 'all' : exportYear;
      
      let blob;
      if (exportFormat === 'pdf') {
        blob = await downloadActionPlanPDF(codesStr, targetYear);
      } else {
        blob = await downloadActionPlanExcel(codesStr, targetYear);
      }

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      const fileExt = exportFormat === 'pdf' ? 'pdf' : 'xlsx';
      const fileName = exportType === 'all_years'
        ? `Annual_Action_Plan_Historical_Report.${fileExt}`
        : `Annual_Action_Plan_Audit_Report_${exportYear}.${fileExt}`;
      
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      setIsExportModalOpen(false);
      if (triggerToast) {
        triggerToast(`${exportFormat === 'pdf' ? 'PDF' : 'Excel'} report downloaded successfully!`, 'success');
      }
    } catch (err) {
      console.error(err);
      if (triggerToast) {
        triggerToast(err.message || `Failed to download ${exportFormat === 'pdf' ? 'PDF' : 'Excel'} report`, 'error');
      } else {
        alert(err.message || `Failed to download ${exportFormat === 'pdf' ? 'PDF' : 'Excel'} report`);
      }
    } finally {
      setExportLoading(false);
    }
  };



  // Calculate score for a single parameter
  const calculateParameterScore = (value, benchmark) => {
    if (value === null || value === undefined || value === '') return 0;
    const numVal = cleanValue(value);
    const target = cleanValue(benchmark.benchmark_value);

    if (numVal === null || target === null) return 0;

    const type = benchmark.benchmark_type;
    let score = 0;

    if (type === 'gte' || type === 'exact' || type === 'eq') {
      if (numVal >= target) {
        score = 8;
      } else {
        score = target > 0 ? (numVal / target) * 8 : 0;
      }
    } else if (type === 'lte' || type === 'lt') {
      if (numVal <= target) {
        score = 8;
      } else {
        score = numVal > 0 ? (target / numVal) * 8 : 0;
      }
    }

    return Math.min(8, Math.max(0, Math.round(score)));
  };

  // Helper to determine award badge style and label
  const getAwardDetails = (score) => {
    if (score >= 90) return { label: 'Platinum', className: styles.badgePlatinum };
    if (score >= 75) return { label: 'Gold', className: styles.badgeGold };
    if (score >= 50) return { label: 'Silver', className: styles.badgeSilver };
    if (score >= 35) return { label: 'Bronze', className: styles.badgeBronze };
    return { label: 'No Award', className: styles.badgeNoAward };
  };

  // Map each college to its calculated score and plan status for the selected year
  const calculatedColleges = useMemo(() => {
    if (!benchmarks.length || !institutions.length) return [];

    const benchmarkMap = {};
    benchmarks.forEach(b => {
      benchmarkMap[b.criteria_id] = b;
    });

    return institutions.map(inst => {
      const plan = collegePlans.find(p => p.college_code === inst.code);
      let totalScoresSum = 0;
      let parameterCount = 0;

      for (let i = 1; i <= 26; i++) {
        const benchmark = benchmarkMap[i];
        if (benchmark) {
          parameterCount++;
          const cKey = `c${i}`;
          const val = plan?.criteria_data?.[cKey]?.[selectedYear];
          totalScoresSum += calculateParameterScore(val, benchmark);
        }
      }

      // Max score is parameterCount * 8
      const maxPossibleScore = parameterCount * 8;
      const normalizedScore = maxPossibleScore > 0 ? Math.round((totalScoresSum / maxPossibleScore) * 100) : 0;
      const award = getAwardDetails(normalizedScore);

      return {
        ...inst,
        calculatedScore: normalizedScore,
        award,
        hasPlan: !!plan && plan.status === 'submitted'
      };
    });
  }, [institutions, collegePlans, benchmarks, selectedYear]);

  // Filtered colleges for Roster sidebar
  const filteredRosterColleges = useMemo(() => {
    return calculatedColleges.filter(c => {
      const q = rosterSearch.toLowerCase();
      return (c.name || '').toLowerCase().includes(q) || (c.code || '').toLowerCase().includes(q);
    });
  }, [calculatedColleges, rosterSearch]);

  // Filtered colleges for Top Dropdown
  const filteredDropdownColleges = useMemo(() => {
    return calculatedColleges.filter(c => {
      const q = dropdownSearch.toLowerCase();
      return (c.name || '').toLowerCase().includes(q) || (c.code || '').toLowerCase().includes(q);
    });
  }, [calculatedColleges, dropdownSearch]);

  // Selected College object lookup
  const selectedCollegeObj = useMemo(() => {
    return calculatedColleges.find(c => c.code === selectedCollegeCode) || null;
  }, [calculatedColleges, selectedCollegeCode]);

  // Chart Data preparation
  const chartData = useMemo(() => {
    if (!selectedCollegeObj || !benchmarks.length) return [];

    const plan = collegePlans.find(p => p.college_code === selectedCollegeCode);
    const benchmarkMap = {};
    benchmarks.forEach(b => {
      benchmarkMap[b.criteria_id] = b;
    });

    // Compute statewide averages for each parameter for this year
    const statewideAverageScores = {};
    benchmarks.forEach(bm => {
      let sum = 0;
      let count = 0;
      collegePlans.forEach(cp => {
        const cKey = `c${bm.criteria_id}`;
        const val = cp?.criteria_data?.[cKey]?.[selectedYear];
        if (val !== undefined && val !== null && val !== '') {
          sum += calculateParameterScore(val, bm);
          count++;
        }
      });
      statewideAverageScores[bm.criteria_id] = count > 0 ? sum / count : 0;
    });

    const data = [];
    for (let i = 1; i <= 26; i++) {
      const benchmark = benchmarkMap[i];
      if (benchmark) {
        const cKey = `c${i}`;
        const userValue = plan?.criteria_data?.[cKey]?.[selectedYear];
        const score = calculateParameterScore(userValue, benchmark);
        const stateAvg = statewideAverageScores[i] || 0;

        data.push({
          parameter: `P-${i}`,
          label: benchmark.label,
          Score: score,
          StateAverage: Math.round(stateAvg * 10) / 10
        });
      }
    }
    return data;
  }, [selectedCollegeObj, collegePlans, benchmarks, selectedYear, selectedCollegeCode]);

  const CustomBarTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className={styles.customTooltip}>
          <p className={styles.tooltipLabel}>{data.parameter}: {data.label}</p>
          <p className={styles.tooltipRow}>
            <span className={styles.tooltipDot} style={{ background: '#2563eb' }} />
            Score: <strong style={{ color: '#0f172a' }}>{data.Score} / 8</strong>
          </p>
          <p className={styles.tooltipRow}>
            <span className={styles.tooltipDot} style={{ background: '#cbd5e1' }} />
            State Avg: <strong style={{ color: '#0f172a' }}>{data.StateAverage} / 8</strong>
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomRadarTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className={styles.customTooltip}>
          <p className={styles.tooltipLabel}>{data.parameter}: {data.label}</p>
          <p className={styles.tooltipRow}>
            <span className={styles.tooltipDot} style={{ background: '#2563eb' }} />
            Institution Score: <strong style={{ color: '#0f172a' }}>{data.Score} / 8</strong>
          </p>
          <p className={styles.tooltipRow}>
            <span className={styles.tooltipDot} style={{ background: '#94a3b8' }} />
            Statewide Avg: <strong style={{ color: '#0f172a' }}>{data.StateAverage} / 8</strong>
          </p>
        </div>
      );
    }
    return null;
  };

  if (loadingBenchmarks) {
    return (
      <div className={styles.alertCard}>
        <TrendingUp size={40} className={styles.alertIcon} style={{ animation: 'spin 2s linear infinite' }} />
        <p className={styles.alertText}>Loading action plan benchmarks & scoring structures...</p>
      </div>
    );
  }

  return (
    <div className={styles.scoringContainer}>
      <div className={styles.splitLayout}>
        {/* Left Side: Institutions Roster */}
        <aside className={styles.rosterSidebar}>
          <div className={styles.rosterHeader}>
            <h3 className={styles.rosterTitle}>Institutions Roster</h3>
            <span className={styles.rosterBadge}>
              {filteredRosterColleges.length} Total
            </span>
          </div>

          <div className={styles.searchBox}>
            <Search size={16} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search institutions..."
              className={styles.searchInput}
              value={rosterSearch}
              onChange={(e) => setRosterSearch(e.target.value)}
            />
          </div>

          <div className={styles.rosterList}>
            {filteredRosterColleges.length > 0 ? (
              filteredRosterColleges.map((c) => {
                const isSelected = c.code === selectedCollegeCode;
                return (
                  <button
                    key={c.code}
                    className={`${styles.rosterItem} ${isSelected ? styles.rosterItemSelected : ''}`}
                    onClick={() => {
                      setSelectedCollegeCode(c.code);
                      setIsDropdownOpen(false);
                    }}
                  >
                    <span className={styles.rosterItemName}>{c.name}</span>
                    <div className={styles.rosterItemMeta}>
                      <span className={styles.rosterItemCode}>{c.code}</span>
                      <span className={styles.rosterItemMarks}>{c.calculatedScore} Marks</span>
                    </div>
                    <div>
                      <span className={`${styles.awardBadge} ${c.award.className}`} style={{ fontSize: '9px', padding: '2px 8px' }}>
                        {c.award.label}
                      </span>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className={styles.rosterNoResults}>No institutions found</div>
            )}
          </div>
        </aside>

        {/* Right Side: Details and Charts Panel */}
        <section className={styles.detailsPanel}>
          {/* Header Panel with Dropdown & Year selectors */}
          <div className={styles.card}>
            <div className={styles.detailsHeader}>
              <div className={styles.headerTitleGroup}>
                <span className={styles.headerLabel}>Performance Audit</span>
                <h2 className={styles.headerTitle}>
                  {selectedCollegeObj ? selectedCollegeObj.name : 'Select Institution'}
                </h2>
                <p className={styles.headerSubtitle}>
                  Multi-dimensional points auditing from Annual Action Plan compliance targets.
                </p>
              </div>

              <div className={styles.controlsRow}>
                {/* Year Select Segmented Control */}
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

                {/* Dropdown Selector */}
                <div className={styles.selectorContainer} ref={dropdownRef}>
                  <label className={styles.selectorLabel}>Institution Focus</label>
                  <button
                    type="button"
                    className={`${styles.dropdownTrigger} ${isDropdownOpen ? styles.dropdownTriggerActive : ''}`}
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '200px' }}>
                      {selectedCollegeObj ? selectedCollegeObj.name : 'Select College'}
                    </span>
                    <ChevronDown size={16} />
                  </button>

                  {isDropdownOpen && (
                    <div className={styles.dropdownMenu}>
                      <div className={styles.dropdownSearchWrapper}>
                        <div style={{ position: 'relative' }}>
                          <Search size={14} style={{ position: 'absolute', left: '10px', top: '9px', color: '#94a3b8' }} />
                          <input
                            type="text"
                            placeholder="Search by name/code..."
                            className={styles.dropdownSearchInput}
                            value={dropdownSearch}
                            onChange={(e) => setDropdownSearch(e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                          />
                        </div>
                      </div>
                      <div className={styles.dropdownList}>
                        {filteredDropdownColleges.length > 0 ? (
                          filteredDropdownColleges.map((c) => (
                            <button
                              key={c.code}
                              type="button"
                              className={`${styles.dropdownOption} ${c.code === selectedCollegeCode ? styles.dropdownOptionActive : ''}`}
                              onClick={() => {
                                setSelectedCollegeCode(c.code);
                                setIsDropdownOpen(false);
                                setDropdownSearch('');
                              }}
                            >
                              <span className={styles.dropdownOptionName}>{c.name}</span>
                              <span className={styles.dropdownOptionSubtext}>
                                Code: {c.code} · {c.district}
                              </span>
                            </button>
                          ))
                        ) : (
                          <div className={styles.dropdownNoResults}>No matches found</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Export Buttons */}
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



            {/* Selected College KPI Cards */}
            {selectedCollegeObj && (
              <div className={styles.kpiGrid} style={{ marginTop: '24px' }}>
                <div className={styles.kpiCard}>
                  <div className={styles.kpiCardAccent} style={{ background: '#2563eb' }} />
                  <span className={styles.kpiLabel}>Performance Score</span>
                  <div className={styles.kpiValue}>{selectedCollegeObj.calculatedScore} Marks</div>
                  <span className={styles.kpiSubtext}>Normalized out of 100</span>
                </div>

                <div className={styles.kpiCard}>
                  <div className={styles.kpiCardAccent} style={{ background: '#7c3aed' }} />
                  <span className={styles.kpiLabel}>Compliance Tier</span>
                  <div>
                    <span className={`${styles.awardBadge} ${selectedCollegeObj.award.className}`} style={{ marginTop: '4px' }}>
                      {selectedCollegeObj.award.label}
                    </span>
                  </div>
                  <span className={styles.kpiSubtext}>Based on plan targets</span>
                </div>

                <div className={styles.kpiCard}>
                  <div className={styles.kpiCardAccent} style={{ background: '#059669' }} />
                  <span className={styles.kpiLabel}>NAAC Status</span>
                  <div className={styles.kpiValue}>{selectedCollegeObj.naacGrade || '—'}</div>
                  <span className={styles.kpiSubtext}>Accreditation Category</span>
                </div>

                <div className={styles.kpiCard}>
                  <div className={styles.kpiCardAccent} style={{ background: '#ea580c' }} />
                  <span className={styles.kpiLabel}>Details</span>
                  <div className={styles.kpiSubtext} style={{ fontSize: '12px', fontWeight: '700', color: '#334155', display: 'flex', flexDirection: 'column', gap: '2px', marginTop: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={12} /> {selectedCollegeObj.district}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><BookOpen size={12} /> {selectedCollegeObj.affiliatedUniversity || '—'}</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Charts Row */}
          {selectedCollegeObj && chartData.length > 0 ? (
            <div className={styles.chartsGrid}>
              {/* Radar Chart */}
              <div className={styles.chartCard}>
                <div className={styles.chartCardHeader}>
                  <div className={styles.chartCardTitleGroup}>
                    <span className={styles.chartCardLabel}>radar auditing</span>
                    <h3 className={styles.chartCardTitle}>Score Footprint (Radar)</h3>
                    <p className={styles.chartCardSubtitle}>Comparing multi-dimensional performance patterns across all parameters.</p>
                  </div>
                </div>
                <div className={styles.chartContainer} style={{ height: '320px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                      <PolarGrid stroke="#cbd5e1" strokeDasharray="3 3" />
                      <PolarAngleAxis
                        dataKey="parameter"
                        tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }}
                      />
                      <PolarRadiusAxis
                        angle={30}
                        domain={[0, 8]}
                        tick={{ fill: '#94a3b8', fontSize: 9 }}
                        tickFormatter={(v) => `${v} pts`}
                      />
                      <Radar
                        name={selectedCollegeObj.name}
                        dataKey="Score"
                        stroke="#2563eb"
                        fill="#2563eb"
                        fillOpacity={0.15}
                        strokeWidth={2}
                      />
                      <Radar
                        name="Statewide Average"
                        dataKey="StateAverage"
                        stroke="#cbd5e1"
                        fill="#cbd5e1"
                        fillOpacity={0.05}
                        strokeWidth={1.5}
                        strokeDasharray="4 4"
                      />
                      <Tooltip content={<CustomRadarTooltip />} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
                <div className={styles.radarLegend}>
                  <span className={styles.legendDot} />
                  <span>{selectedCollegeObj.name} (Active Focus)</span>
                </div>
              </div>

              {/* Bar Chart */}
              <div className={styles.chartCard}>
                <div className={styles.chartCardHeader}>
                  <div className={styles.chartCardTitleGroup}>
                    <span className={styles.chartCardLabel}>comparative grid</span>
                    <h3 className={styles.chartCardTitle}>Parameter Score Comparison</h3>
                    <p className={styles.chartCardSubtitle}>Detailed side-by-side points breakdown for active evaluation markers.</p>
                  </div>
                </div>
                <div className={styles.chartContainer} style={{ height: '320px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                      <XAxis
                        dataKey="parameter"
                        tick={{ fill: '#64748b', fontSize: 10, fontWeight: 500 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 8]}
                        tick={{ fill: '#94a3b8', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        tickCount={5}
                      />
                      <Tooltip content={<CustomBarTooltip />} />
                      <Bar
                        dataKey="Score"
                        fill="#2563eb"
                        radius={[4, 4, 0, 0]}
                        barSize={16}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className={styles.radarLegend}>
                  <span className={styles.legendDot} style={{ background: '#2563eb' }} />
                  <span>{selectedCollegeObj.name} (Active Year Breakdown)</span>
                </div>
              </div>
            </div>
          ) : (
            <div className={styles.alertCard}>
              <AlertCircle size={40} className={styles.alertIcon} />
              <p className={styles.alertText}>No institution selected or no criteria data available.</p>
            </div>
          )}
        </section>
      </div>

      {/* ── EXPORT MODAL ── */}
      {isExportModalOpen && (
        <div className={styles.exportModalOverlay}>
          <div className={styles.exportModalContent}>
            <div className={styles.exportModalHeader}>
              <h3>Export Action Plan Report ({exportFormat === 'pdf' ? 'PDF' : 'Excel'})</h3>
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
                    <span>All Years</span>
                  </label>
                </div>
              </div>

              {/* Year/Cycle Selection */}
              <div className={styles.formGroup} style={{ opacity: exportType === 'all_years' ? 0.6 : 1 }}>
                <label className={styles.formLabel}>Target Evaluation Cycle {exportType === 'all_years' && '(Not applicable for All Years)'}</label>
                <div className={styles.exportYearSelect}>
                  {['baseline', 'yr1', 'yr2', 'yr3'].map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      className={`${styles.exportYearBtn} ${exportYear === yr && exportType !== 'all_years' ? styles.exportYearBtnActive : ''}`}
                      onClick={() => setExportYear(yr)}
                      disabled={exportType === 'all_years'}
                      style={{ cursor: exportType === 'all_years' ? 'not-allowed' : 'pointer' }}
                    >
                      {yr === 'baseline' ? 'Baseline' : `Year ${yr.slice(2)}`}
                    </button>
                  ))}
                </div>
              </div>


              {/* Mode Selection */}
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Export Range Mode</label>
                <div className={styles.modeOptions}>
                  <label className={styles.modeLabel}>
                    <input
                      type="radio"
                      name="exportMode"
                      value="single"
                      checked={exportMode === 'single'}
                      onChange={() => {
                        setExportMode('single');
                        if (selectedCollegeCode) {
                          setSelectedExportColleges([selectedCollegeCode]);
                        } else if (institutions.length > 0) {
                          setSelectedExportColleges([institutions[0].code]);
                        }
                      }}
                    />
                    <span>Single</span>
                  </label>
                  <label className={styles.modeLabel}>
                    <input
                      type="radio"
                      name="exportMode"
                      value="multi"
                      checked={exportMode === 'multi'}
                      onChange={() => {
                        setExportMode('multi');
                        setSelectedExportColleges([]);
                      }}
                    />
                    <span>Multiple</span>
                  </label>
                  <label className={styles.modeLabel}>
                    <input
                      type="radio"
                      name="exportMode"
                      value="all"
                      checked={exportMode === 'all'}
                      onChange={() => {
                        setExportMode('all');
                        setSelectedExportColleges([]);
                      }}
                    />
                    <span>All</span>
                  </label>
                </div>
              </div>

              {/* Conditional Selection UI */}
              {exportMode === 'single' && (
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Selected Institution</label>
                  <select
                    className={styles.exportSelect}
                    value={selectedExportColleges[0] || ''}
                    onChange={(e) => setSelectedExportColleges([e.target.value])}
                  >
                    {calculatedColleges.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {exportMode === 'multi' && (
                <div className={styles.formGroup} style={{ position: 'relative' }}>
                  <label className={styles.formLabel}>Select Institutions ({selectedExportColleges.length} selected)</label>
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
                          {calculatedColleges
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
}

