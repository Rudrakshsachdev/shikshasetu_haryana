import React, { useState, useEffect, useMemo } from 'react';
import {
  TrendingUp,
  AlertOctagon,
  Percent,
  Activity,
  Layers,
  Award,
  BookOpen,
  ArrowRight,
  BarChart3,
  Table2
} from 'lucide-react';
import { fetchActionPlanBenchmarks } from '../../../services/api';
import StatewideInterventionGrid from './StatewideInterventionGrid';
import ActionPlanComplianceTable from './ActionPlanComplianceTable';
import styles from './AnalyticsTab.module.css';

const AnalyticsTab = ({ collegePlans = [], colleges = [] }) => {
  const [benchmarks, setBenchmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState('grid'); // 'grid' or 'table'

  // Fetch benchmarks from backend
  useEffect(() => {
    const loadBenchmarks = async () => {
      try {
        const data = await fetchActionPlanBenchmarks();
        setBenchmarks(data || []);
      } catch (err) {
        console.error('Failed to load benchmarks in Analytics Tab', err);
      } finally {
        setLoading(false);
      }
    };
    loadBenchmarks();
  }, []);

  // Compute High-Level Statewide KPI Summary metrics
  const stateSummary = useMemo(() => {
    if (!benchmarks.length || !colleges.length) {
      return {
        avgCoverage: 0,
        avgDeficit: 0,
        criticalCount: 0,
        strugglingCollegesCount: 0
      };
    }

    let totalCoverageSum = 0;
    let totalDeficitSum = 0;
    let criticalMetricsCount = 0;
    const strugglingCollegesSet = new Set();
    const totalCollegesCount = colleges.length;

    benchmarks.forEach(bm => {
      const cId = bm.criteria_id;
      const cKey = `c${cId}`;
      const target = parseFloat(bm.benchmark_value);

      let filledCount = 0;
      let belowTargetCount = 0;
      let totalDeficitPct = 0;

      colleges.forEach(col => {
        const plan = collegePlans.find(p => p.college_code === col.code);
        const rawVal = plan?.criteria_data?.[cKey]?.['baseline']; // Calculate based on baseline status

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
              totalDeficitPct += deficitPct;
              strugglingCollegesSet.add(col.code);
            }
          }
        }
      });

      const coverage = totalCollegesCount > 0 ? (filledCount / totalCollegesCount) * 100 : 0;
      const deficit = filledCount > 0 ? (totalDeficitPct / filledCount) : 0;

      totalCoverageSum += coverage;
      totalDeficitSum += deficit;

      if (belowTargetCount > 5) {
        criticalMetricsCount++;
      }
    });

    return {
      avgCoverage: Math.round(totalCoverageSum / benchmarks.length),
      avgDeficit: Math.round(totalDeficitSum / benchmarks.length),
      criticalCount: criticalMetricsCount,
      strugglingCollegesCount: strugglingCollegesSet.size
    };
  }, [benchmarks, colleges, collegePlans]);

  if (loading) {
    return (
      <div className={styles.loadingWrapper}>
        <div className={styles.spinner} />
        <p>Loading analytics system...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* ── Tab Header Banner ── */}
      <div className={styles.headerBanner}>
        <div className={styles.headerLeft}>
          <span className={styles.categoryTag}>STATEWIDE APPRAISAL INSIGHTS</span>
          <h2>Analytics & Performance Diagnostics</h2>
          <p>Real-time analytics engine processing institutional action plan targets, identifying high-risk parameters and compliance gaps across Haryana.</p>
        </div>
      </div>

      {/* ── Summary KPI Cards ── */}
      <div className={styles.kpiGrid}>
        {/* KPI 1: Average Reporting Coverage */}
        <div className={styles.kpiCard}>
          <div className={styles.kpiIconBox} style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
            <Percent size={20} />
          </div>
          <div className={styles.kpiContent}>
            <span className={styles.kpiLabel}>Average Reporting Coverage</span>
            <h3 className={styles.kpiVal}>{stateSummary.avgCoverage}%</h3>
            <span className={styles.kpiDelta}>Across 26 Quality Benchmarks</span>
          </div>
        </div>

        {/* KPI 2: Average Deficit Level */}
        <div className={styles.kpiCard}>
          <div className={styles.kpiIconBox} style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>
            <TrendingUp size={20} />
          </div>
          <div className={styles.kpiContent}>
            <span className={styles.kpiLabel}>Average Deficit Level</span>
            <h3 className={styles.kpiVal}>{stateSummary.avgDeficit}%</h3>
            <span className={styles.kpiDelta}>Distance from statutory standards</span>
          </div>
        </div>

        {/* KPI 3: Struggling Colleges */}
        <div className={styles.kpiCard}>
          <div className={styles.kpiIconBox} style={{ background: 'rgba(249, 115, 22, 0.1)', color: '#f97316' }}>
            <AlertOctagon size={20} />
          </div>
          <div className={styles.kpiContent}>
            <span className={styles.kpiLabel}>Institutions Requiring Support</span>
            <h3 className={styles.kpiVal}>{stateSummary.strugglingCollegesCount}</h3>
            <span className={styles.kpiDelta}>Colleges below target in &gt;1 metric</span>
          </div>
        </div>

        {/* KPI 4: Critical Parameters */}
        <div className={styles.kpiCard}>
          <div className={styles.kpiIconBox} style={{ background: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6' }}>
            <Layers size={20} />
          </div>
          <div className={styles.kpiContent}>
            <span className={styles.kpiLabel}>Critical Bottlenecks</span>
            <h3 className={styles.kpiVal}>{stateSummary.criticalCount}</h3>
            <span className={styles.kpiDelta}>Metrics failing &gt;5 institutions</span>
          </div>
        </div>
      </div>

      {/* ── Sub-Navigation Toggle ── */}
      <div className={styles.subNavBar}>
        <button
          className={`${styles.subNavBtn} ${activeView === 'grid' ? styles.subNavBtnActive : ''}`}
          onClick={() => setActiveView('grid')}
        >
          <BarChart3 size={16} />
          Statewide Intervention Grid
        </button>
        <button
          className={`${styles.subNavBtn} ${activeView === 'table' ? styles.subNavBtnActive : ''}`}
          onClick={() => setActiveView('table')}
        >
          <Table2 size={16} />
          Compliance Matrix Table
        </button>
      </div>

      {/* ── Conditionally Rendered Views ── */}
      {activeView === 'grid' && (
        <StatewideInterventionGrid
          collegePlans={collegePlans}
          colleges={colleges}
        />
      )}

      {activeView === 'table' && (
        <ActionPlanComplianceTable
          collegePlans={collegePlans}
          colleges={colleges}
        />
      )}
    </div>
  );
};

export default AnalyticsTab;
