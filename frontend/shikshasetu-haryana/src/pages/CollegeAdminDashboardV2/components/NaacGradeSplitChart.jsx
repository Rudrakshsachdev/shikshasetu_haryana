import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import styles from '../CollegeAdminDashboardV2.module.css';

const DEFAULT_NAAC_DATA = [
  { name: 'Grade A++', value: 18, color: '#ef4444' },
  { name: 'Grade A+', value: 34, color: '#3b82f6' },
  { name: 'Grade A', value: 52, color: '#22c55e' },
  { name: 'Grade B++', value: 41, color: '#f59e0b' },
  { name: 'Grade B/C', value: 23, color: '#1e3a5f' },
];

const NaacGradeSplitChart = ({ data = DEFAULT_NAAC_DATA }) => {
  return (
    <div className={styles.chartCard}>
      <div className={styles.chartCardHeader}>
        <div>
          <div className={styles.chartLabel}>NAAC GRADE SPLIT</div>
          <div className={styles.chartTitle}>
            Accreditation distribution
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

export default NaacGradeSplitChart;
