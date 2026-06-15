import React, { useState, useEffect, useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { Info, Building2, ArrowRight, HelpCircle } from 'lucide-react';
import { fetchActionPlanBenchmarks } from '../../../services/api';
import styles from './StatewideBenchmarkTrajectoryChart.module.css';

const StatewideBenchmarkTrajectoryChart = ({ collegePlans = [], colleges = [] }) => {
  const [viewMode, setViewMode] = useState('averages'); // 'averages' or 'compliance'
  const [selectedCollege, setSelectedCollege] = useState('all');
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

  const benchmarkMap = useMemo(() => {
    const m = {};
    benchmarks.forEach(b => {
      m[b.criteria_id] = b;
    });
    return m;
  }, [benchmarks]);

  const metricsConfig = [
    { key: 'c6', id: 6, label: 'Enrolment Rate', unit: '%', color: '#06b6d4', defaultVal: [72.5, 78.0, 84.0, 89.0] },
    { key: 'c10', id: 10, label: 'NET/PhD Ratio', unit: '%', color: '#2563eb', defaultVal: [52.0, 61.5, 70.8, 79.5] },
    { key: 'c21', id: 21, label: 'Placement Rate', unit: '%', color: '#10b981', defaultVal: [45.0, 52.0, 60.0, 68.0] },
    { key: 'c18', id: 18, label: 'Student-Computer Ratio', unit: 'ratio', color: '#8b5cf6', defaultVal: [12.8, 9.5, 7.2, 4.8] }
  ];

  const evaluateCompliance = (value, benchmark) => {
    if (value === undefined || value === null || value === '') return false;
    const numValue = parseFloat(value);
    const target = parseFloat(benchmark.benchmark_value);
    if (isNaN(numValue) || isNaN(target)) return false;

    const type = benchmark.benchmark_type;
    if (type === 'gte' || type === 'exact') {
      return numValue >= target;
    } else if (type === 'lte' || type === 'lt') {
      return type === 'lt' ? numValue < target : numValue <= target;
    } else if (type === 'eq') {
      return numValue === target;
    }
    return false;
  };

  const sortedColleges = useMemo(() => {
    return [...colleges].sort((a, b) => a.name.localeCompare(b.name));
  }, [colleges]);

  const hasRealData = useMemo(() => {
    return collegePlans.some(p => p.criteria_data && Object.keys(p.criteria_data).length > 0);
  }, [collegePlans]);

  const hasNoPlan = useMemo(() => {
    if (selectedCollege === 'all') return !hasRealData;
    const plan = collegePlans.find(p => String(p.college_code) === String(selectedCollege));
    return !plan || !plan.criteria_data;
  }, [collegePlans, selectedCollege, hasRealData]);

  const chartData = useMemo(() => {
    const cycles = ['baseline', 'yr1', 'yr2', 'yr3'];
    const singlePlan = selectedCollege !== 'all' 
      ? collegePlans.find(p => String(p.college_code) === String(selectedCollege))
      : null;

    return cycles.map((cycle, idx) => {
      const dataObj = {
        name: cycle === 'baseline' ? 'Baseline' : `Year ${cycle.charAt(2)}`
      };

      metricsConfig.forEach(m => {
        const benchmark = benchmarkMap[m.id];

        if (selectedCollege !== 'all') {
          // Single college values
          const val = singlePlan?.criteria_data?.[m.key]?.[cycle];
          const parsed = val !== undefined && val !== null && val !== '' ? parseFloat(val) : NaN;
          dataObj[m.key] = !isNaN(parsed) ? parsed : 0;
        } else {
          // Statewide View
          const values = collegePlans
            .map(p => p.criteria_data?.[m.key]?.[cycle])
            .filter(v => v !== undefined && v !== null && v !== '')
            .map(v => parseFloat(v))
            .filter(v => !isNaN(v));

          if (viewMode === 'averages') {
            if (values.length > 0) {
              const avg = values.reduce((sum, v) => sum + v, 0) / values.length;
              dataObj[m.key] = Math.round(avg * 10) / 10;
            } else {
              dataObj[m.key] = 0;
            }
          } else {
            // Compliance %
            if (collegePlans.length > 0 && benchmark) {
              const compliantCount = collegePlans.filter(p => {
                const val = p.criteria_data?.[m.key]?.[cycle];
                return evaluateCompliance(val, benchmark);
              }).length;
              dataObj[m.key] = Math.round((compliantCount / collegePlans.length) * 100);
            } else {
              dataObj[m.key] = 0;
            }
          }
        }
      });

      return dataObj;
    });
  }, [collegePlans, benchmarks, viewMode, selectedCollege, benchmarkMap, hasRealData]);

  // Generate current summary statistics for the summary table
  const summaryStats = useMemo(() => {
    const statsObj = {};
    metricsConfig.forEach(m => {
      const baselineVal = chartData[0]?.[m.key] || 0;
      const targetVal = chartData[3]?.[m.key] || 0;
      const benchmark = benchmarkMap[m.id];
      
      let change = targetVal - baselineVal;
      if (m.key === 'c18' && (viewMode === 'averages' || selectedCollege !== 'all')) {
        // Lower is better for Student-Computer Ratio, so decrease is good!
        change = baselineVal - targetVal;
      }

      statsObj[m.key] = {
        label: m.label,
        baseline: baselineVal,
        target: targetVal,
        change: Math.round(change * 10) / 10,
        benchmark: benchmark?.benchmark_display || (m.key === 'c18' ? '<= 5:1' : m.key === 'c6' ? '>= 80%' : m.key === 'c10' ? '>= 75%' : '>= 60%')
      };
    });
    return statsObj;
  }, [chartData, viewMode, selectedCollege, benchmarkMap]);

  return (
    <div className={styles.card}>
      <div className={styles.headerRow}>
        <div className={styles.titleGroup}>
          <div className={styles.chartLabel}>
            {selectedCollege === 'all' ? 'Statewide compliance trajectory' : 'Institutional target trajectory'}
          </div>
          <h4 className={styles.chartTitle}>
            {selectedCollege === 'all' ? 'Benchmark Trajectory' : 'College Target Trajectory'}
          </h4>
          <p className={styles.chartSubtitle}>
            {selectedCollege === 'all' 
              ? 'Projected improvement of statutory education parameters over the 4-year cycle'
              : `Targets for ${colleges.find(c => c.code === selectedCollege)?.name || 'Selected Institution'}`
            }
          </p>
        </div>

        {/* Filter controls */}
        <div className={styles.controlsRow}>
          {/* College Selector Dropdown */}
          <div className={styles.dropdownWrapper}>
            <Building2 size={14} className={styles.dropdownIcon} />
            <select
              className={styles.collegeSelect}
              value={selectedCollege}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedCollege(val);
                if (val !== 'all') {
                  setViewMode('averages'); // Force Averages view for single college
                }
              }}
            >
              <option value="all">All Colleges (Statewide)</option>
              {sortedColleges.map(c => (
                <option key={c.code} value={c.code}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* View Mode Toggle Switch */}
          {selectedCollege === 'all' ? (
            <div className={styles.segmentedControl}>
              <button
                className={`${styles.segmentBtn} ${viewMode === 'averages' ? styles.segmentBtnActive : ''}`}
                onClick={() => setViewMode('averages')}
              >
                Averages
              </button>
              <button
                className={`${styles.segmentBtn} ${viewMode === 'compliance' ? styles.segmentBtnActive : ''}`}
                onClick={() => setViewMode('compliance')}
              >
                Compliance %
              </button>
            </div>
          ) : (
            <div className={styles.singleCollegeBadge}>
              Values Trajectory
            </div>
          )}
        </div>
      </div>

      {loadingBenchmarks ? (
        <div className={styles.loaderContainer}>
          <div className={styles.spinner} />
          <p>Analyzing statewide trajectories...</p>
        </div>
      ) : hasNoPlan ? (
        <div className={styles.emptyStateContainer}>
          <HelpCircle size={40} className={styles.emptyIcon} />
          <h5>{selectedCollege === 'all' ? 'No data available' : 'No Action Plan Submitted'}</h5>
          <p>
            {selectedCollege === 'all'
              ? 'No records found for the selected period.'
              : 'This institution has not uploaded an appraisal plan for the current compliance cycle.'}
          </p>
        </div>
      ) : (
        <div className={styles.contentGrid}>
          {/* Chart Wrapper - taking full width */}
          <div className={styles.chartWrapper}>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData} margin={{ top: 15, right: 15, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="#64748b"
                  fontSize={11}
                  fontWeight={500}
                  tickLine={false}
                  axisLine={false}
                />
                
                {/* Left Y-Axis for percentages */}
                <YAxis
                  yAxisId="left"
                  stroke="#64748b"
                  fontSize={11}
                  fontWeight={500}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${v}%`}
                  domain={[0, 100]}
                />

                {/* Right Y-Axis for Student-Computer Ratio */}
                {(viewMode === 'averages' || selectedCollege !== 'all') && (
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    stroke="#64748b"
                    fontSize={11}
                    fontWeight={500}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `${v}:1`}
                    domain={[2, 16]}
                    reversed={true} // Reversing so decreasing ratio curves upward!
                  />
                )}

                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    return (
                      <div className={styles.customTooltip}>
                        <div className={styles.tooltipTitle}>{payload[0].payload.name}</div>
                        {payload.map((p) => {
                          const config = metricsConfig.find(m => m.key === p.name);
                          const isRatio = config?.unit === 'ratio' && (viewMode === 'averages' || selectedCollege !== 'all');
                          const displayVal = isRatio ? `${p.value}:1` : `${p.value}%`;
                          const benchmark = benchmarkMap[config?.id]?.benchmark_display || '';
                          return (
                            <div key={p.name} className={styles.tooltipItem} style={{ borderLeft: `3px solid ${p.color}` }}>
                              <span className={styles.tooltipItemLabel}>{config?.label}:</span>
                              <div className={styles.tooltipItemValueArea}>
                                <strong className={styles.tooltipItemValue}>{displayVal}</strong>
                                {selectedCollege === 'all' && viewMode === 'averages' && benchmark && (
                                  <span className={styles.tooltipItemBenchmark}>(Target {benchmark})</span>
                                )}
                                {selectedCollege !== 'all' && benchmark && (
                                  <span className={styles.tooltipItemBenchmark}>(Target {benchmark})</span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  }}
                />

                <Legend
                  verticalAlign="top"
                  height={36}
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '11.5px', fontWeight: '500', paddingBottom: '10px' }}
                  formatter={(value) => {
                    const config = metricsConfig.find(m => m.key === value);
                    return <span style={{ color: '#475569' }}>{config?.label}</span>;
                  }}
                />

                {metricsConfig.map((m) => {
                  const isRatio = m.unit === 'ratio' && (viewMode === 'averages' || selectedCollege !== 'all');
                  return (
                    <Line
                      key={m.key}
                      yAxisId={isRatio ? 'right' : 'left'}
                      type="monotone"
                      dataKey={m.key}
                      stroke={m.color}
                      strokeWidth={3}
                      activeDot={{ r: 6, strokeWidth: 0 }}
                      dot={{ r: 4, strokeWidth: 2, fill: '#ffffff' }}
                      name={m.key}
                    />
                  );
                })}
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Metric Performance Summary Cards Grid (4 columns, horizontal layout) */}
          <div className={styles.summaryGrid}>
            {metricsConfig.map((m) => {
              const stat = summaryStats[m.key];
              const isRatio = m.unit === 'ratio' && (viewMode === 'averages' || selectedCollege !== 'all');
              const showPercent = (viewMode === 'compliance' && selectedCollege === 'all') || !isRatio;
              
              return (
                <div key={m.key} className={styles.metricCard} style={{ borderTop: `4px solid ${m.color}` }}>
                  <div className={styles.metricCardHeader}>
                    <span className={styles.metricCardTitle}>{stat.label}</span>
                  </div>
                  <div className={styles.metricStats}>
                    <div className={styles.metricStatBox}>
                      <span className={styles.statLabel}>Baseline</span>
                      <span className={styles.statValue}>
                        {stat.baseline}{showPercent ? '%' : ':1'}
                      </span>
                    </div>
                    <div className={styles.arrowContainer}>
                      <ArrowRight size={14} style={{ color: m.color }} />
                    </div>
                    <div className={styles.metricStatBox}>
                      <span className={styles.statLabel}>Year 3 Target</span>
                      <span className={styles.statValue}>
                        {stat.target}{showPercent ? '%' : ':1'}
                      </span>
                    </div>
                  </div>
                  
                  <div className={styles.metricFooter}>
                    <div className={stat.change >= 0 ? styles.changePos : styles.changeNeg}>
                      {stat.change >= 0 ? `+${stat.change}` : stat.change}
                      {viewMode === 'compliance' && selectedCollege === 'all' ? '%' : ''}
                      <span className={styles.improvementText}> improvement</span>
                    </div>
                    <div className={styles.metricTargetBar}>
                      <Info size={11} className={styles.infoIcon} />
                      <span>
                        {selectedCollege === 'all' && viewMode === 'compliance'
                          ? `Target: 100% Compliance` 
                          : `Benchmark: ${stat.benchmark}`
                        }
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default StatewideBenchmarkTrajectoryChart;
