import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  Award,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ChevronUp,
  ChevronDown,
  Filter,
  FileCheck,
  FileClock,
  FileX,
  RotateCcw,
  Building2,
  MapPin,
  SlidersHorizontal,
  Info
} from 'lucide-react';
import { fetchActionPlanBenchmarks } from '../../../services/api';
import styles from './ActionPlanComplianceTable.module.css';

// Short names for column headers
const SHORT_NAMES = {
  1: 'Enrollment',
  2: 'Programmes',
  3: 'Value-added',
  4: 'MOOCs %',
  5: 'Internships %',
  6: 'Enrolment %',
  7: 'Reserved %',
  8: 'S:T Ratio',
  9: 'Teachers',
  10: 'NET/PhD %',
  11: 'Pass %',
  12: 'Research ₹',
  13: 'Workshops',
  14: 'Papers',
  15: 'Books',
  16: 'Outreach',
  17: 'MoUs',
  18: 'S:C Ratio',
  19: 'Scholarship %',
  20: 'Counseling %',
  21: 'Placement %',
  22: 'Exams %',
  23: 'Sports ★',
  24: 'Sports Part.',
  25: 'Conf. %',
  26: 'FDP %'
};

// Status badge config
const STATUS_CONFIG = {
  submitted: { label: 'Submitted', icon: FileCheck, cls: 'statusSubmitted' },
  draft: { label: 'Draft', icon: FileClock, cls: 'statusDraft' },
  not_started: { label: 'Not Started', icon: FileX, cls: 'statusNotStarted' },
  under_review: { label: 'Under Review', icon: SlidersHorizontal, cls: 'statusReview' },
  approved: { label: 'Approved', icon: CheckCircle2, cls: 'statusSubmitted' },
  rejected: { label: 'Rejected', icon: XCircle, cls: 'statusNotStarted' }
};

const ActionPlanComplianceTable = ({ collegePlans = [], colleges = [] }) => {
  // State
  const [selectedYear, setSelectedYear] = useState('baseline');
  const [selectedDistrict, setSelectedDistrict] = useState('all');
  const [selectedCollegeCode, setSelectedCollegeCode] = useState('all');
  const [selectedSubmissionStatus, setSelectedSubmissionStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [hoveredCol, setHoveredCol] = useState(null);

  // Benchmarks
  const [benchmarks, setBenchmarks] = useState([]);
  const [loadingBenchmarks, setLoadingBenchmarks] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchActionPlanBenchmarks();
        setBenchmarks(data || []);
      } catch (err) {
        console.error('Failed to fetch benchmarks', err);
      } finally {
        setLoadingBenchmarks(false);
      }
    };
    load();
  }, []);

  // Lookups
  const plansLookup = useMemo(() => {
    const map = {};
    collegePlans.forEach(p => {
      map[p.college_code] = p;
    });
    return map;
  }, [collegePlans]);

  const districtsList = useMemo(() => {
    const set = new Set(colleges.map(c => c.district).filter(Boolean));
    return Array.from(set).sort();
  }, [colleges]);

  const sortedCollegesList = useMemo(() => {
    return [...colleges].sort((a, b) => a.name.localeCompare(b.name));
  }, [colleges]);

  // Benchmarks map by criteria_id
  const benchmarkMap = useMemo(() => {
    const m = {};
    benchmarks.forEach(b => {
      m[b.criteria_id] = b;
    });
    return m;
  }, [benchmarks]);

  // Evaluate a single cell
  const evaluateCell = (value, benchmark) => {
    if (value === undefined || value === null || value === '') return { status: 'empty', numValue: null };

    const numValue = parseFloat(value);
    const target = parseFloat(benchmark.benchmark_value);
    if (isNaN(numValue) || isNaN(target)) return { status: 'empty', numValue: null };

    const type = benchmark.benchmark_type;
    let pass = false;

    if (type === 'gte' || type === 'exact') {
      pass = numValue >= target;
    } else if (type === 'lte' || type === 'lt') {
      pass = type === 'lt' ? numValue < target : numValue <= target;
    } else if (type === 'eq') {
      pass = numValue === target;
    }

    return { status: pass ? 'pass' : 'fail', numValue };
  };

  // Derive submission status for a college
  const getSubmissionStatus = (collegeCode) => {
    const plan = plansLookup[collegeCode];
    if (!plan) return 'not_started';
    return plan.status || 'draft';
  };

  // Submission status counts for pill badges
  const statusCounts = useMemo(() => {
    const counts = { all: colleges.length, submitted: 0, draft: 0, not_started: 0 };
    colleges.forEach(c => {
      const s = getSubmissionStatus(c.code);
      if (s === 'submitted' || s === 'approved' || s === 'under_review') counts.submitted++;
      else if (s === 'draft') counts.draft++;
      else counts.not_started++;
    });
    return counts;
  }, [colleges, plansLookup]);

  // Build full matrix
  const matrixRows = useMemo(() => {
    if (!benchmarks.length) return [];

    // Filter colleges
    const filtered = colleges.filter(c => {
      if (selectedCollegeCode !== 'all') return c.code === selectedCollegeCode;
      if (selectedDistrict !== 'all' && c.district !== selectedDistrict) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!c.name.toLowerCase().includes(q) && !c.code.toLowerCase().includes(q)) return false;
      }
      // Submission status filter
      if (selectedSubmissionStatus !== 'all') {
        const status = getSubmissionStatus(c.code);
        if (selectedSubmissionStatus === 'submitted') {
          if (status !== 'submitted' && status !== 'approved' && status !== 'under_review') return false;
        } else if (selectedSubmissionStatus === 'draft') {
          if (status !== 'draft') return false;
        } else if (selectedSubmissionStatus === 'not_started') {
          if (status !== 'not_started') return false;
        }
      }
      return true;
    });

    return filtered.map(col => {
      const plan = plansLookup[col.code];
      const cells = {};
      let passCount = 0;
      let totalEvaluated = 0;

      benchmarks.forEach(bm => {
        const cKey = `c${bm.criteria_id}`;
        const rawVal = plan?.criteria_data?.[cKey]?.[selectedYear];
        const bmark = benchmarkMap[bm.criteria_id];
        if (!bmark) {
          cells[bm.criteria_id] = { status: 'empty', numValue: null, rawVal: null };
          return;
        }

        const result = evaluateCell(rawVal, bmark);
        cells[bm.criteria_id] = { ...result, rawVal };

        if (result.status !== 'empty') {
          totalEvaluated++;
          if (result.status === 'pass') passCount++;
        }
      });

      const score = totalEvaluated > 0 ? Math.round((passCount / totalEvaluated) * 100) : null;

      return {
        college: col,
        planStatus: plan?.status || 'not_started',
        cells,
        passCount,
        totalEvaluated,
        score
      };
    });
  }, [benchmarks, colleges, plansLookup, benchmarkMap, selectedYear, selectedDistrict, selectedCollegeCode, searchQuery, selectedSubmissionStatus]);

  // Sorting
  const sortedRows = useMemo(() => {
    if (sortField === null) return matrixRows;

    return [...matrixRows].sort((a, b) => {
      let valA, valB;

      if (sortField === 'name') {
        valA = a.college.name.toLowerCase();
        valB = b.college.name.toLowerCase();
        return sortDir === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }

      if (sortField === 'score') {
        valA = a.score ?? -1;
        valB = b.score ?? -1;
      } else {
        // Sort by criteria value
        valA = a.cells[sortField]?.numValue ?? -Infinity;
        valB = b.cells[sortField]?.numValue ?? -Infinity;
      }

      return sortDir === 'asc' ? valA - valB : valB - valA;
    });
  }, [matrixRows, sortField, sortDir]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <ChevronDown size={10} style={{ opacity: 0.25 }} />;
    return sortDir === 'asc' ? <ChevronUp size={10} /> : <ChevronDown size={10} />;
  };

  // Summary row
  const columnSummary = useMemo(() => {
    const summary = {};
    benchmarks.forEach(bm => {
      let pass = 0, fail = 0, empty = 0;
      sortedRows.forEach(row => {
        const cell = row.cells[bm.criteria_id];
        if (!cell || cell.status === 'empty') empty++;
        else if (cell.status === 'pass') pass++;
        else fail++;
      });
      const total = pass + fail;
      summary[bm.criteria_id] = { pass, fail, empty, pct: total > 0 ? Math.round((pass / total) * 100) : 0 };
    });
    return summary;
  }, [benchmarks, sortedRows]);

  // Overall summary stats
  const overallStats = useMemo(() => {
    let totalPass = 0, totalEval = 0;
    benchmarks.forEach(bm => {
      const s = columnSummary[bm.criteria_id];
      if (s) {
        totalPass += s.pass;
        totalEval += s.pass + s.fail;
      }
    });
    const avgPct = totalEval > 0 ? Math.round((totalPass / totalEval) * 100) : 0;
    return { totalPass, totalEval, avgPct };
  }, [benchmarks, columnSummary]);

  // CSV Export
  const handleExport = () => {
    const headers = ['College Code', 'College Name', 'District', 'Type', 'Plan Status', 'Compliance Score %'];
    benchmarks.forEach(bm => {
      headers.push(`c${bm.criteria_id} (${SHORT_NAMES[bm.criteria_id] || bm.label})`);
    });

    const rows = sortedRows.map(row => {
      const base = [
        row.college.code,
        `"${row.college.name.replace(/"/g, '""')}"`,
        row.college.district || '',
        row.college.type || '',
        row.planStatus,
        row.score !== null ? `${row.score}%` : 'N/A'
      ];
      benchmarks.forEach(bm => {
        const cell = row.cells[bm.criteria_id];
        if (!cell || cell.status === 'empty') {
          base.push('N/A');
        } else {
          const unit = bm.unit === '%' ? '%' : bm.unit === 'ratio' ? ':1' : '';
          base.push(`${cell.rawVal}${unit}`);
        }
      });
      return base;
    });

    const csvContent = "data:text/csv;charset=utf-8,"
      + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `compliance_matrix_${selectedYear}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Format display value
  const formatCellValue = (rawVal, unit) => {
    if (rawVal === null || rawVal === undefined || rawVal === '') return null;
    if (unit === '%') return `${rawVal}%`;
    if (unit === 'ratio') return `${rawVal}:1`;
    return rawVal;
  };

  // Reset all filters
  const handleResetFilters = () => {
    setSelectedYear('baseline');
    setSelectedDistrict('all');
    setSelectedCollegeCode('all');
    setSelectedSubmissionStatus('all');
    setSearchQuery('');
    setSortField(null);
    setSortDir('asc');
  };

  const hasActiveFilters = selectedDistrict !== 'all' || selectedCollegeCode !== 'all' || selectedSubmissionStatus !== 'all' || searchQuery.trim() !== '';

  // Status badge renderer
  const StatusBadge = ({ status }) => {
    const config = STATUS_CONFIG[status] || STATUS_CONFIG.not_started;
    const Icon = config.icon;
    return (
      <span className={`${styles.statusBadge} ${styles[config.cls]}`}>
        <Icon size={11} />
        {config.label}
      </span>
    );
  };

  if (loadingBenchmarks) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinnerRing}>
          <div className={styles.spinnerInner} />
        </div>
        <p>Building compliance matrix...</p>
        <span className={styles.loadingSub}>Fetching benchmark data from server</span>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      {/* ── Header Card ── */}
      <div className={styles.headerCard}>
        <div className={styles.headerTop}>
          <div className={styles.headerInfo}>
            <div className={styles.headerIconBox}>
              <Award size={20} />
            </div>
            <div>
              <h3>Annual Action Plan Compliance Matrix</h3>
              <p>Statewide audit sheet detailing institutional benchmarks and reported status across all 26 key parameters</p>
            </div>
          </div>

          <div className={styles.yearToggle}>
            {['baseline', 'yr1', 'yr2', 'yr3'].map(yr => (
              <button
                key={yr}
                className={`${styles.yearBtn} ${selectedYear === yr ? styles.yearBtnActive : ''}`}
                onClick={() => setSelectedYear(yr)}
              >
                {yr === 'baseline' ? 'Baseline' : `Year ${yr.charAt(2)}`}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Stats Strip */}
        <div className={styles.quickStats}>
          <div className={styles.quickStat}>
            <span className={styles.quickStatValue}>{sortedRows.length}</span>
            <span className={styles.quickStatLabel}>Colleges Shown</span>
          </div>
          <div className={styles.quickStatDivider} />
          <div className={styles.quickStat}>
            <span className={styles.quickStatValue}>{benchmarks.length}</span>
            <span className={styles.quickStatLabel}>Parameters</span>
          </div>
          <div className={styles.quickStatDivider} />
          <div className={styles.quickStat}>
            <span className={styles.quickStatValue} style={{ color: overallStats.avgPct >= 70 ? '#10b981' : overallStats.avgPct >= 40 ? '#f59e0b' : '#ef4444' }}>
              {overallStats.avgPct}%
            </span>
            <span className={styles.quickStatLabel}>Avg Compliance</span>
          </div>
          <div className={styles.quickStatDivider} />
          <div className={styles.quickStat}>
            <span className={styles.quickStatValue} style={{ color: '#10b981' }}>{statusCounts.submitted}</span>
            <span className={styles.quickStatLabel}>Submitted</span>
          </div>
          <div className={styles.quickStatDivider} />
          <div className={styles.quickStat}>
            <span className={styles.quickStatValue} style={{ color: '#f59e0b' }}>{statusCounts.draft}</span>
            <span className={styles.quickStatLabel}>Draft</span>
          </div>
          <div className={styles.quickStatDivider} />
          <div className={styles.quickStat}>
            <span className={styles.quickStatValue} style={{ color: '#94a3b8' }}>{statusCounts.not_started}</span>
            <span className={styles.quickStatLabel}>Not Started</span>
          </div>
        </div>
      </div>

      {/* ── Filter Bar ── */}
      <div className={styles.filterBar}>
        <div className={styles.filterBarInner}>
          <div className={styles.filterGroup}>
            <Filter size={14} className={styles.filterLabelIcon} />
            <span className={styles.filterLabel}>Filters</span>
          </div>

          {/* Submission Status Pill Toggles */}
          <div className={styles.statusPills}>
            {[
              { key: 'all', label: 'All', count: statusCounts.all },
              { key: 'submitted', label: 'Submitted', count: statusCounts.submitted },
              { key: 'draft', label: 'Draft', count: statusCounts.draft },
              { key: 'not_started', label: 'Not Started', count: statusCounts.not_started }
            ].map(item => (
              <button
                key={item.key}
                className={`${styles.statusPill} ${selectedSubmissionStatus === item.key ? styles.statusPillActive : ''} ${item.key !== 'all' ? styles[`pill_${item.key}`] : ''}`}
                onClick={() => {
                  setSelectedSubmissionStatus(item.key);
                  setSelectedCollegeCode('all');
                }}
              >
                {item.label}
                <span className={styles.pillCount}>{item.count}</span>
              </button>
            ))}
          </div>

          {/* District Select */}
          <div className={styles.selectWrapper}>
            <MapPin size={13} className={styles.selectIcon} />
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

          {/* Institution Select */}
          <div className={styles.selectWrapper}>
            <Building2 size={13} className={styles.selectIcon} />
            <select
              className={styles.selectInput}
              value={selectedCollegeCode}
              onChange={(e) => {
                const code = e.target.value;
                setSelectedCollegeCode(code);
                if (code !== 'all') {
                  const sel = colleges.find(c => c.code === code);
                  if (sel && sel.district) setSelectedDistrict(sel.district);
                  setSearchQuery('');
                }
              }}
            >
              <option value="all">All Institutions ({colleges.length})</option>
              {sortedCollegesList.map(c => (
                <option key={c.code} value={c.code}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Search */}
          <div className={styles.searchBox}>
            <Search size={14} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search college..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSelectedCollegeCode('all');
              }}
              className={styles.searchInput}
            />
          </div>

          {/* Reset */}
          {hasActiveFilters && (
            <button className={styles.resetBtn} onClick={handleResetFilters} title="Reset all filters">
              <RotateCcw size={13} />
            </button>
          )}

          {/* Export */}
          <button className={styles.exportBtn} onClick={handleExport}>
            <Download size={13} /> Export
          </button>
        </div>
      </div>

      {/* ── Legend ── */}
      <div className={styles.legendBar}>
        <div className={styles.legend}>
          <div className={styles.legendItem}>
            <span className={`${styles.legendDot} ${styles.legendPass}`} />
            <span>Meets Target</span>
          </div>
          <div className={styles.legendItem}>
            <span className={`${styles.legendDot} ${styles.legendFail}`} />
            <span>Below Target</span>
          </div>
          <div className={styles.legendItem}>
            <span className={`${styles.legendDot} ${styles.legendEmpty}`} />
            <span>No Data</span>
          </div>
        </div>
        <div className={styles.legendNote}>
          <Info size={12} />
          Click any column header to sort · Hover columns for highlights
        </div>
      </div>

      {/* ── Table Grid ── */}
      <div className={styles.tableCard}>
        <div className={styles.tableScroll}>
          {sortedRows.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                <HelpCircle size={36} />
              </div>
              <h4>No colleges match the selected filters</h4>
              <p>Try adjusting your search, district or submission status filters.</p>
              <button className={styles.resetBtnLarge} onClick={handleResetFilters}>
                <RotateCcw size={14} /> Reset All Filters
              </button>
            </div>
          ) : (
            <table className={styles.matrixTable}>
              <thead>
                <tr>
                  <th className={`${styles.stickyCol} ${styles.sortableHeader}`} onClick={() => handleSort('name')}>
                    <div className={styles.thContent}>
                      College <SortIcon field="name" />
                    </div>
                  </th>
                  <th className={`${styles.stickyStatusCol} ${styles.sortableHeader}`}>
                    <div className={styles.thContent}>Status</div>
                  </th>
                  <th className={`${styles.stickyScoreCol} ${styles.sortableHeader}`} onClick={() => handleSort('score')}>
                    <div className={styles.thContent}>
                      Score <SortIcon field="score" />
                    </div>
                  </th>
                  {benchmarks.map(bm => (
                    <th
                      key={bm.criteria_id}
                      className={`${styles.sortableHeader} ${hoveredCol === bm.criteria_id ? styles.colHighlight : ''}`}
                      onClick={() => handleSort(bm.criteria_id)}
                      onMouseEnter={() => setHoveredCol(bm.criteria_id)}
                      onMouseLeave={() => setHoveredCol(null)}
                      title={`${bm.label} — Target: ${bm.benchmark_display}`}
                    >
                      <div className={styles.criteriaHeader}>
                        <span className={styles.criteriaId}>c{bm.criteria_id}</span>
                        <span className={styles.criteriaName}>{SHORT_NAMES[bm.criteria_id] || bm.label}</span>
                        <span className={styles.criteriaTarget}>{bm.benchmark_display}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {sortedRows.map((row, rowIdx) => (
                  <tr key={row.college.code} className={rowIdx % 2 === 0 ? styles.evenRow : ''}>
                    {/* College Name (sticky) */}
                    <td className={`${styles.stickyCol} ${styles.collegeCell}`}>
                      <div className={styles.collegeName}>{row.college.name}</div>
                      <span className={styles.collegeMeta}>{row.college.district} · {row.college.type}</span>
                    </td>

                    {/* Status (sticky) */}
                    <td className={`${styles.stickyStatusCol} ${styles.statusCell}`}>
                      <StatusBadge status={row.planStatus} />
                    </td>

                    {/* Score (sticky) */}
                    <td className={`${styles.stickyScoreCol} ${styles.scoreCell}`}>
                      {row.score !== null ? (
                        <div className={styles.scoreContainer}>
                          <div className={styles.scoreRing}>
                            <svg width="36" height="36" viewBox="0 0 36 36">
                              <circle cx="18" cy="18" r="15" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                              <circle
                                cx="18" cy="18" r="15" fill="none"
                                stroke={row.score >= 80 ? '#10b981' : row.score >= 50 ? '#f59e0b' : '#ef4444'}
                                strokeWidth="3"
                                strokeDasharray={`${(row.score / 100) * 94.25} 94.25`}
                                strokeLinecap="round"
                                transform="rotate(-90 18 18)"
                                style={{ transition: 'stroke-dasharray 0.5s ease' }}
                              />
                            </svg>
                            <span className={styles.scoreRingText} style={{ color: row.score >= 80 ? '#10b981' : row.score >= 50 ? '#f59e0b' : '#ef4444' }}>
                              {row.score}
                            </span>
                          </div>
                          <span className={styles.scoreFraction}>{row.passCount}/{row.totalEvaluated}</span>
                        </div>
                      ) : (
                        <span className={styles.scoreNA}>—</span>
                      )}
                    </td>

                    {/* Criteria Cells */}
                    {benchmarks.map(bm => {
                      const cell = row.cells[bm.criteria_id];
                      let cellClass = styles.cellEmpty;
                      let displayVal = null;

                      if (cell && cell.status === 'pass') {
                        cellClass = styles.cellPass;
                        displayVal = formatCellValue(cell.rawVal, bm.unit);
                      } else if (cell && cell.status === 'fail') {
                        cellClass = styles.cellFail;
                        displayVal = formatCellValue(cell.rawVal, bm.unit);
                      }

                      return (
                        <td
                          key={bm.criteria_id}
                          className={`${cellClass} ${hoveredCol === bm.criteria_id ? styles.colHighlight : ''}`}
                          onMouseEnter={() => setHoveredCol(bm.criteria_id)}
                          onMouseLeave={() => setHoveredCol(null)}
                        >
                          <div className={styles.cellInner}>
                            {cell && cell.status !== 'empty' ? (
                              <>
                                {cell.status === 'pass' ? (
                                  <CheckCircle2 size={11} className={styles.cellIcon} />
                                ) : (
                                  <XCircle size={11} className={styles.cellIcon} />
                                )}
                                <span>{displayVal}</span>
                              </>
                            ) : (
                              <span className={styles.naText}>—</span>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}

                {/* Statewide Summary Row */}
                <tr className={styles.summaryRow}>
                  <td className={`${styles.stickyCol} ${styles.summaryLabel}`}>
                    <strong>Statewide Summary</strong>
                    <span className={styles.collegeMeta}>{sortedRows.length} colleges aggregated</span>
                  </td>
                  <td className={`${styles.stickyStatusCol} ${styles.summaryCell}`}>—</td>
                  <td className={`${styles.stickyScoreCol} ${styles.summaryCell}`}>
                    <span
                      className={styles.summaryPctLarge}
                      style={{ color: overallStats.avgPct >= 80 ? '#10b981' : overallStats.avgPct >= 50 ? '#f59e0b' : '#ef4444' }}
                    >
                      {overallStats.avgPct}%
                    </span>
                  </td>
                  {benchmarks.map(bm => {
                    const s = columnSummary[bm.criteria_id];
                    return (
                      <td
                        key={bm.criteria_id}
                        className={`${styles.summaryCell} ${hoveredCol === bm.criteria_id ? styles.colHighlight : ''}`}
                        onMouseEnter={() => setHoveredCol(bm.criteria_id)}
                        onMouseLeave={() => setHoveredCol(null)}
                      >
                        <div className={styles.summaryInner}>
                          <span
                            className={styles.summaryPct}
                            style={{ color: s.pct >= 80 ? '#10b981' : s.pct >= 50 ? '#f59e0b' : '#ef4444' }}
                          >
                            {s.pct}%
                          </span>
                          <span className={styles.summarySubLabel}>{s.pass}/{s.pass + s.fail}</span>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActionPlanComplianceTable;
