import React from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer
} from 'recharts';
import styles from '../CollegeDashboard.module.css';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: '#fff',
        border: '1px solid #e2e8f0',
        padding: '12px 16px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        borderRadius: '6px'
      }}>
        <p style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: '#1e293b', marginBottom: '4px' }}>{label}</p>
        <p style={{ margin: 0, fontSize: '13px', color: '#8b5cf6', fontWeight: 600 }}>
          On Track: {payload[0].value} / 26 Criteria
        </p>
      </div>
    );
  }
  return null;
};

const ComplianceProjectionChart = ({ data = [] }) => {
  const chartData = data.length ? data : [
    { year: 'Baseline', on_track: 0, total: 26 },
    { year: 'Year 1', on_track: 0, total: 26 },
    { year: 'Year 2', on_track: 0, total: 26 },
    { year: 'Year 3', on_track: 0, total: 26 }
  ];

  return (
    <div className={styles.chartCard}>
      <div className={styles.chartCardHeader}>
        <div>
          <div className={styles.chartLabel}>ACTION PLAN PROJECTION</div>
          <div className={styles.chartTitle}>3-Year Benchmark Compliance</div>
        </div>
        <div className={styles.chartLegend}>
          <span className={styles.legendItem}>
            <span className={styles.legendDot} style={{ background: '#8b5cf6' }} />
            Planned Criteria On Track
          </span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorOnTrack" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
              <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#f1f5f9" vertical={false} />
          <XAxis 
            dataKey="year" 
            tick={{ fontSize: 12, fill: '#64748b' }} 
            axisLine={{ stroke: '#cbd5e1' }} 
            tickLine={{ stroke: '#cbd5e1' }}
            dy={10}
          />
          <YAxis 
            tick={{ fontSize: 12, fill: '#64748b' }} 
            domain={[0, 26]} 
            ticks={[0, 5, 10, 15, 20, 26]} 
            axisLine={{ stroke: '#cbd5e1' }} 
            tickLine={{ stroke: '#cbd5e1' }}
            dx={-10}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#e2e8f0', strokeWidth: 1 }} />
          <Area 
            type="monotone" 
            dataKey="on_track" 
            stroke="#8b5cf6" 
            strokeWidth={3} 
            fillOpacity={1}
            fill="url(#colorOnTrack)"
            activeDot={{ r: 6, fill: '#8b5cf6', stroke: '#fff', strokeWidth: 2 }} 
            dot={{ r: 4, fill: '#fff', stroke: '#8b5cf6', strokeWidth: 2 }} 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ComplianceProjectionChart;
