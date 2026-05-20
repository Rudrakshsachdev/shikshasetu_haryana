import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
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
        <p style={{ margin: 0, fontSize: '14px', fontWeight: 500, color: '#334155', marginBottom: '8px' }}>{label}</p>
        <p style={{ margin: 0, fontSize: '14px', color: '#3b82f6', fontWeight: 500 }}>
          attendance : {payload[0].value}
        </p>
      </div>
    );
  }
  return null;
};

const AttendanceTrendChart = ({ data }) => {
  return (
    <div className={styles.chartCard}>
      <div className={styles.chartCardHeader}>
        <div>
          <div className={styles.chartLabel}>ATTENDANCE</div>
          <div className={styles.chartTitle}>Monthly Attendance Trend</div>
        </div>
        <div className={styles.chartLegend}>
          <span className={styles.legendItem}>
            <span className={styles.legendDot} style={{ background: '#f97316' }} />
            Target (85%)
          </span>
          <span className={styles.legendItem}>
            <span className={styles.legendDot} style={{ background: '#3b82f6' }} />
            Current Semester
          </span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid stroke="#f1f5f9" vertical={false} />
          <XAxis 
            dataKey="month" 
            tick={{ fontSize: 12, fill: '#64748b' }} 
            axisLine={{ stroke: '#cbd5e1' }} 
            tickLine={{ stroke: '#cbd5e1' }}
            dy={10}
          />
          <YAxis 
            tick={{ fontSize: 12, fill: '#64748b' }} 
            domain={[50, 100]} 
            ticks={[50, 65, 80, 100]} 
            axisLine={{ stroke: '#cbd5e1' }} 
            tickLine={{ stroke: '#cbd5e1' }}
            dx={-10}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#e2e8f0', strokeWidth: 1, strokeDasharray: '3 3' }} />
          <Line 
            type="monotone" 
            dataKey="attendance" 
            stroke="#3b82f6" 
            strokeWidth={3} 
            activeDot={{ r: 6, fill: '#3b82f6', stroke: '#fff', strokeWidth: 2 }} 
            dot={{ r: 4, fill: '#fff', stroke: '#3b82f6', strokeWidth: 2 }} 
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AttendanceTrendChart;
