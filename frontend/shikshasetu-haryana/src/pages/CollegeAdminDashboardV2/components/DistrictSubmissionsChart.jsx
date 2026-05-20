import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import styles from '../CollegeAdminDashboardV2.module.css';

const DEFAULT_DISTRICT_DATA = [
  { district: 'Bhiwani', submitted: 48, pending: 12 },
  { district: 'Gurugram', submitted: 38, pending: 22 },
  { district: 'Jhajjar', submitted: 30, pending: 15 },
  { district: 'Karnal', submitted: 35, pending: 20 },
  { district: 'Panipat', submitted: 42, pending: 18 },
  { district: 'Sirsa', submitted: 25, pending: 10 },
  { district: 'Yamunanagar', submitted: 20, pending: 8 },
];

const BarTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className={styles.customTooltip}>
      <p className={styles.tooltipLabel}>{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className={styles.tooltipRow}>
          <span
            className={styles.tooltipDot}
            style={{ background: p.fill }}
          />
          {p.name}: <strong>{p.value}</strong>
        </p>
      ))}
    </div>
  );
};

const DistrictSubmissionsChart = ({ data = DEFAULT_DISTRICT_DATA }) => {
  return (
    <div className={styles.chartCard}>
      <div className={styles.chartCardHeader}>
        <div>
          <div className={styles.chartLabel}>DISTRICT SUBMISSIONS</div>
          <div className={styles.chartTitle}>
            Submitted vs Pending — by district
          </div>
        </div>
        <div className={styles.chartLegend}>
          <span className={styles.legendItem}>
            <span
              className={styles.legendDot}
              style={{ background: '#f97316' }}
            />
            Submitted
          </span>
          <span className={styles.legendItem}>
            <span
              className={styles.legendDot}
              style={{ background: '#cbd5e1' }}
            />
            Pending
          </span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 0, right: 20, bottom: 0, left: 10 }}
          barCategoryGap="28%"
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#f1f5f9"
            horizontal={false}
          />
          <XAxis
            type="number"
            tick={{ fontSize: 12, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="district"
            tick={{ fontSize: 12, fill: '#64748b' }}
            axisLine={false}
            tickLine={false}
            width={90}
          />
          <Tooltip content={<BarTooltip />} />
          <Bar
            dataKey="submitted"
            fill="#f97316"
            radius={[0, 4, 4, 0]}
            barSize={14}
            name="Submitted"
          />
          <Bar
            dataKey="pending"
            fill="#cbd5e1"
            radius={[0, 4, 4, 0]}
            barSize={14}
            name="Pending"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DistrictSubmissionsChart;
