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

const BarTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className={styles.customTooltip} style={{ background: '#ffffff', border: '1px solid #e2e8f0', padding: '10px 14px', borderRadius: '12px', boxShadow: '0 8px 30px rgba(0,0,0,0.06)' }}>
      <p className={styles.tooltipLabel} style={{ fontWeight: '700', fontSize: '13px', margin: '0 0 6px', color: '#0f172a' }}>{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className={styles.tooltipRow} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', margin: '4px 0', color: '#475569' }}>
          <span
            className={styles.tooltipDot}
            style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: p.fill }}
          />
          {p.name}: <strong style={{ color: '#0f172a' }}>{p.value}</strong>
        </p>
      ))}
    </div>
  );
};

const DistrictComplianceChart = ({ data = [] }) => {
  return (
    <div className={styles.chartCard} style={{ height: '100%' }}>
      <div className={styles.chartCardHeader}>
        <div>
          <div className={styles.chartLabel}>DISTRICT COMPLIANCE</div>
          <div className={styles.chartTitle}>
            Submitted vs Pending — by District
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
            Pending / Draft
          </span>
        </div>
      </div>
      <div style={{ flex: 1, minHeight: '260px' }}>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 10, right: 20, bottom: 0, left: 10 }}
            barCategoryGap="24%"
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#f1f5f9"
              horizontal={false}
            />
            <XAxis
              type="number"
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="district"
              tick={{ fontSize: 11, fill: '#64748b', fontWeight: '500' }}
              axisLine={false}
              tickLine={false}
              width={95}
            />
            <Tooltip content={<BarTooltip />} />
            <Bar
              dataKey="submitted"
              fill="#f97316"
              stackId="a"
              radius={[0, 0, 0, 0]}
              barSize={12}
              name="Submitted"
            />
            <Bar
              dataKey="pending"
              fill="#cbd5e1"
              stackId="a"
              radius={[0, 4, 4, 0]}
              barSize={12}
              name="Pending"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default DistrictComplianceChart;
