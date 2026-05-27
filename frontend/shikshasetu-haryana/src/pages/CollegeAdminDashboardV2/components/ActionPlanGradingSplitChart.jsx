import React, { useMemo } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import styles from '../CollegeAdminDashboardV2.module.css';

const ActionPlanGradingSplitChart = ({ institutions = [] }) => {
  const data = useMemo(() => {
    let countAplusplus = 0; // 90 - 100%
    let countA = 0;        // 70 - 89%
    let countB = 0;        // 50 - 69%
    let countC = 0;        // Below 50% or no action plan

    institutions.forEach(inst => {
      const score = inst.score;
      if (score === null || score === undefined) {
        countC++;
      } else if (score >= 90) {
        countAplusplus++;
      } else if (score >= 70) {
        countA++;
      } else if (score >= 50) {
        countB++;
      } else {
        countC++;
      }
    });

    return [
      { name: 'Tier A++ (90-100%)', value: countAplusplus, color: '#10b981' }, // soft emerald
      { name: 'Tier A (70-89%)', value: countA, color: '#3b82f6' },       // blue
      { name: 'Tier B (50-69%)', value: countB, color: '#f59e0b' },       // amber
      { name: 'Tier C (<50% / Pending)', value: countC, color: '#ef4444' }, // rose
    ];
  }, [institutions]);

  return (
    <div className={styles.chartCard}>
      <div className={styles.chartCardHeader}>
        <div>
          <div className={styles.chartLabel}>ACTION PLAN PERFORMANCE</div>
          <div className={styles.chartTitle}>
            Institutional Grading Split
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={95}
              paddingAngle={3}
              dataKey="value"
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                fontSize: '13px',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className={styles.donutLegend}>
        {data.map((item) => (
          <div key={item.name} className={styles.donutLegendItem}>
            <div className={styles.donutLegendLeft}>
              <span
                className={styles.donutLegendDot}
                style={{ background: item.color }}
              />
              <span className={styles.donutLegendLabel}>
                {item.name}
              </span>
            </div>
            <span className={styles.donutLegendValue}>{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ActionPlanGradingSplitChart;
