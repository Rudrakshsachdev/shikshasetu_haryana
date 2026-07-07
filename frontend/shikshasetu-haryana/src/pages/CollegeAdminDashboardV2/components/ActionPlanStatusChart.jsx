import React, { useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import styles from '../CollegeAdminDashboardV2.module.css';

const SubmissionComplianceChart = ({ data = {} }) => {
  const [activeForm, setActiveForm] = useState('profile'); // 'profile', 'assessment', 'action_plan'

  // Extract stats for the active form
  const activeStats = data[activeForm] || {
    submitted: 0,
    resubmitted: 0,
    approved: 0,
    rejected: 0,
    draft: 0,
    not_started: 0,
    total: 0
  };

  const {
    submitted = 0,
    resubmitted = 0,
    approved = 0,
    rejected = 0,
    draft = 0,
    not_started = 0,
    total = 0
  } = activeStats;

  // Map to Recharts data format
  const chartData = [
    { name: 'Approved', value: approved, color: '#10b981' },
    { name: 'Submitted', value: submitted, color: '#f97316' },
    { name: 'Resubmitted', value: resubmitted, color: '#0284c7' },
    { name: 'Rejected', value: rejected, color: '#ef4444' },
    { name: 'Draft', value: draft, color: '#3b82f6' },
    { name: 'Not Started', value: not_started, color: '#cbd5e1' },
  ].filter(item => item.value > 0); // Only render slices with values

  // If all are zero, render a placeholder slice to prevent chart errors
  const chartDataWithFallback = chartData.length > 0 
    ? chartData 
    : [{ name: 'No Data', value: 1, color: '#f1f5f9' }];

  const totalSubmitted = submitted + resubmitted + approved;
  const submissionRate = total > 0 ? Math.round((totalSubmitted / total) * 100) : 0;

  const formTabs = [
    { id: 'profile', label: 'Profile' },
    { id: 'assessment', label: 'Self-Assessment' },
    { id: 'action_plan', label: 'Action Plan' },
  ];

  return (
    <div className={styles.chartCard} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div className={styles.chartCardHeader} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <div className={styles.chartLabel} style={{ textTransform: 'uppercase', fontSize: '11px', color: '#64748b', fontWeight: '700' }}>Compliance Tracking</div>
          <div className={styles.chartTitle} style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>Submission Overview</div>
        </div>
        <div className={styles.badge} style={{ background: 'rgba(249, 115, 22, 0.08)', color: '#f97316', padding: '4px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: '700' }}>
          {submissionRate}% Submission Rate
        </div>
      </div>

      {/* Form Tabs Selector */}
      <div style={{ display: 'flex', background: '#f1f5f9', padding: '3px', borderRadius: '8px', gap: '2px' }}>
        {formTabs.map(tab => {
          const isActive = activeForm === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveForm(tab.id)}
              style={{
                flex: 1,
                padding: '6px 12px',
                border: 'none',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer',
                background: isActive ? '#ffffff' : 'transparent',
                color: isActive ? '#0f172a' : '#64748b',
                boxShadow: isActive ? '0 1px 3px rgba(0, 0, 0, 0.05)' : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Donut Chart Container */}
      <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '220px' }}>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={chartDataWithFallback}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={95}
              paddingAngle={chartData.length > 1 ? 3 : 0}
              dataKey="value"
              stroke="none"
            >
              {chartDataWithFallback.map((entry, index) => (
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
            {totalSubmitted}
          </span>
          <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '600', marginTop: '4px', textTransform: 'uppercase' }}>
            Submitted
          </span>
        </div>
      </div>
      
      {/* Legend Block */}
      <div className={styles.donutLegend} style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px 16px', marginTop: '4px' }}>
        {[
          { name: 'Approved', value: approved, color: '#10b981' },
          { name: 'Submitted', value: submitted, color: '#f97316' },
          { name: 'Resubmitted', value: resubmitted, color: '#0284c7' },
          { name: 'Rejected', value: rejected, color: '#ef4444' },
          { name: 'Draft', value: draft, color: '#3b82f6' },
          { name: 'Not Started', value: not_started, color: '#cbd5e1' },
        ].map((item) => (
          <div key={item.name} className={styles.donutLegendItem} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', borderBottom: '1px solid #f8fafc', paddingBottom: '4px' }}>
            <div className={styles.donutLegendLeft} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span
                className={styles.donutLegendDot}
                style={{ width: '8px', height: '8px', borderRadius: '50%', background: item.color, display: 'inline-block' }}
              />
              <span className={styles.donutLegendLabel} style={{ color: '#475569', fontWeight: '500' }}>
                {item.name}
              </span>
            </div>
            <span className={styles.donutLegendValue} style={{ fontWeight: '700', color: '#1e293b' }}>{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SubmissionComplianceChart;
