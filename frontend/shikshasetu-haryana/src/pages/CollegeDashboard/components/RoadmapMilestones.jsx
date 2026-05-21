import React from 'react';
import { Compass, ShieldCheck, ShieldAlert } from 'lucide-react';
import styles from '../CollegeDashboard.module.css';

const RoadmapMilestones = ({ data = [] }) => {
  // Helper to determine compliance status description
  const getComplianceStatus = (item) => {
    if (item.status_baseline === 'green') return { text: 'Compliant', color: '#10b981', bg: '#ecfdf5', border: '#d1fae5' };
    if (item.status_yr1 === 'green') return { text: 'Compliant by Yr 1', color: '#8b5cf6', bg: '#f5f3ff', border: '#ede9fe' };
    if (item.status_yr2 === 'green') return { text: 'Compliant by Yr 2', color: '#3b82f6', bg: '#eff6ff', border: '#dbeafe' };
    if (item.status_yr3 === 'green') return { text: 'Compliant by Yr 3', color: '#06b6d4', bg: '#ecfeff', border: '#cffafe' };
    
    // If filled but not compliant by Year 3
    if (item.baseline || item.yr1 || item.yr2 || item.yr3) {
      return { text: 'Below Target', color: '#f59e0b', bg: '#fffbeb', border: '#fef3c7' };
    }
    return { text: 'Not Filled', color: '#94a3b8', bg: '#f8fafc', border: '#f1f5f9' };
  };

  return (
    <div className={styles.leaderboardCard} style={{ display: 'flex', flexDirection: 'column', height: '400px' }}>
      <div className={styles.leaderboardHeader} style={{ flexShrink: 0, marginBottom: '12px' }}>
        <div>
          <div className={styles.leaderboardLabel}>ACTION PLAN MILESTONES</div>
          <div className={styles.leaderboardTitle}>Target Roadmap Progression</div>
        </div>
        <span 
          className={styles.gradeBadge} 
          style={{ 
            background: '#f8fafc', 
            color: '#475569', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '6px',
            padding: '6px 12px',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: 600,
            border: '1px solid #e2e8f0'
          }}
        >
          <Compass size={14} style={{ color: '#f97316' }} />
          3-Year Plan
        </span>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', marginRight: '-8px', paddingRight: '8px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {data.map((item) => {
            const status = getComplianceStatus(item);
            return (
              <div 
                key={item.criteria_id} 
                style={{ 
                  background: '#f8fafc', 
                  border: '1px solid #e2e8f0', 
                  borderRadius: '10px', 
                  padding: '12px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}
              >
                {/* Header of Item */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#f97316' }}>CRITERION {item.criteria_id}</span>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: '#1e293b', lineHeight: '1.4' }}>{item.label}</span>
                  </div>
                  <span 
                    style={{ 
                      fontSize: '11px', 
                      fontWeight: 700, 
                      color: status.color, 
                      background: status.bg, 
                      border: `1px solid ${status.border}`,
                      padding: '3px 10px', 
                      borderRadius: '20px',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {status.text}
                  </span>
                </div>

                {/* Progress Steps Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', alignItems: 'center', marginTop: '4px' }}>
                  
                  {/* Baseline Step */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    <span style={{ fontSize: '9px', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Baseline</span>
                    <div 
                      style={{ 
                        height: '6px', 
                        background: item.status_baseline === 'green' ? '#10b981' : item.status_baseline === 'red' ? '#ef4444' : '#cbd5e1',
                        borderRadius: '3px' 
                      }} 
                    />
                    <span style={{ fontSize: '11px', fontWeight: 700, color: item.status_baseline === 'empty' ? '#94a3b8' : '#334155' }}>
                      {item.baseline || '-'}
                    </span>
                  </div>

                  {/* Year 1 Step */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    <span style={{ fontSize: '9px', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Year 1</span>
                    <div 
                      style={{ 
                        height: '6px', 
                        background: item.status_yr1 === 'green' ? '#10b981' : item.status_yr1 === 'red' ? '#ef4444' : '#cbd5e1',
                        borderRadius: '3px' 
                      }} 
                    />
                    <span style={{ fontSize: '11px', fontWeight: 700, color: item.status_yr1 === 'empty' ? '#94a3b8' : '#334155' }}>
                      {item.yr1 || '-'}
                    </span>
                  </div>

                  {/* Year 2 Step */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    <span style={{ fontSize: '9px', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Year 2</span>
                    <div 
                      style={{ 
                        height: '6px', 
                        background: item.status_yr2 === 'green' ? '#10b981' : item.status_yr2 === 'red' ? '#ef4444' : '#cbd5e1',
                        borderRadius: '3px' 
                      }} 
                    />
                    <span style={{ fontSize: '11px', fontWeight: 700, color: item.status_yr2 === 'empty' ? '#94a3b8' : '#334155' }}>
                      {item.yr2 || '-'}
                    </span>
                  </div>

                  {/* Year 3 Step */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    <span style={{ fontSize: '9px', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Year 3</span>
                    <div 
                      style={{ 
                        height: '6px', 
                        background: item.status_yr3 === 'green' ? '#10b981' : item.status_yr3 === 'red' ? '#ef4444' : '#cbd5e1',
                        borderRadius: '3px' 
                      }} 
                    />
                    <span style={{ fontSize: '11px', fontWeight: 700, color: item.status_yr3 === 'empty' ? '#94a3b8' : '#334155' }}>
                      {item.yr3 || '-'}
                    </span>
                  </div>

                </div>

                {/* Benchmark Indicator */}
                <div style={{ fontSize: '11px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px', borderTop: '1px dashed #e2e8f0', paddingTop: '6px', marginTop: '2px' }}>
                  <span>Required Benchmark:</span>
                  <strong style={{ color: '#475569' }}>{item.benchmark_display}</strong>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RoadmapMilestones;
