import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import styles from '../CollegeAdminDashboardV2.module.css';

const ActionPlanStatusChart = ({ data = {} }) => {
  const { submitted = 0, draft = 0, not_started = 0 } = data;

  const chartData = [
    { name: 'Submitted', value: submitted, color: '#f97316' },
    { name: 'Draft', value: draft, color: '#3b82f6' },
    { name: 'Not Started', value: not_started, color: '#cbd5e1' },
  ];

  const total = submitted + draft + not_started;
  const submissionRate = total > 0 ? Math.round((submitted / total) * 100) : 0;

  return (
    <div className={styles.chartCard}>
      <div className={styles.chartCardHeader}>
        <div>
          <div className={styles.chartLabel}>ACTION PLAN STATUS</div>
          <div className={styles.chartTitle}>Submission Compliance</div>
        </div>
        <div className={styles.badge} style={{ background: 'rgba(249, 115, 22, 0.12)', color: '#f97316', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600' }}>
          {submissionRate}% Submission Rate
        </div>
      </div>
      <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={95}
              paddingAngle={3}
              dataKey="value"
              stroke="none"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                fontSize: '13px',
                boxShadow: '0 8px 30px rgba(0,0,0,0.06)'
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        
        <div style={{
          position: 'absolute',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}>
          <span style={{ fontSize: '26px', fontWeight: '800', color: '#0f172a', lineHeight: 1 }}>
            {submitted}
          </span>
          <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '600', marginTop: '4px', textTransform: 'uppercase' }}>
            Submitted
          </span>
        </div>
      </div>
      
      <div className={styles.donutLegend}>
        {chartData.map((item) => (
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

export default ActionPlanStatusChart;
