import React from 'react';
import { Compass, CheckCircle2, XCircle, AlertCircle, HelpCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import styles from '../CollegeDashboard.module.css';

const RoadmapMilestones = ({ data = [] }) => {
  // Helper to determine compliance status description
  const getComplianceStatus = (item) => {
    if (item.status_baseline === 'green') return { text: 'Compliant', color: '#10b981', bg: 'rgba(16, 185, 129, 0.08)', border: 'rgba(16, 185, 129, 0.15)' };
    if (item.status_yr1 === 'green') return { text: 'Compliant by Yr 1', color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.08)', border: 'rgba(139, 92, 246, 0.15)' };
    if (item.status_yr2 === 'green') return { text: 'Compliant by Yr 2', color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.08)', border: 'rgba(59, 130, 246, 0.15)' };
    if (item.status_yr3 === 'green') return { text: 'Compliant by Yr 3', color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.08)', border: 'rgba(6, 182, 212, 0.15)' };
    
    // If filled but not compliant by Year 3
    if (item.baseline || item.yr1 || item.yr2 || item.yr3) {
      return { text: 'Below Target', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.08)', border: 'rgba(245, 158, 11, 0.15)' };
    }
    return { text: 'Not Filled', color: '#94a3b8', bg: '#f8fafc', border: '#e2e8f0' };
  };

  return (
    <motion.div 
      className={styles.leaderboardCard} 
      style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        height: '400px',
        border: '1px solid rgba(226, 232, 240, 0.8)',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.02)',
        borderRadius: '16px',
        background: '#ffffff',
        overflow: 'hidden'
      }}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
    >
      <div className={styles.leaderboardHeader} style={{ flexShrink: 0, marginBottom: '12px' }}>
        <div>
          <div className={styles.leaderboardLabel} style={{ letterSpacing: '0.1em', fontWeight: 700, color: '#94a3b8' }}>ACTION PLAN MILESTONES</div>
          <div className={styles.leaderboardTitle} style={{ fontSize: '17px', fontWeight: 800, color: '#0f172a' }}>Target Roadmap Progression</div>
        </div>
        <span 
          className={styles.gradeBadge} 
          style={{ 
            background: '#f8fafc', 
            color: '#475569', 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '6px',
            padding: '6px 14px',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: 700,
            border: '1px solid #e2e8f0'
          }}
        >
          <Compass size={14} style={{ color: '#f97316' }} className="animate-spin" style={{ animationDuration: '12s' }} />
          3-Year Plan
        </span>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', marginRight: '-8px', paddingRight: '8px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {data.map((item, index) => {
            const status = getComplianceStatus(item);
            return (
              <motion.div 
                key={item.criteria_id} 
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 + 0.1, duration: 0.3 }}
                whileHover={{ 
                  y: -3, 
                  scale: 1.005, 
                  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)',
                  borderColor: '#cbd5e1'
                }}
                style={{ 
                  background: '#fcfdfe', 
                  border: '1px solid #e2e8f0', 
                  borderRadius: '12px', 
                  padding: '14px 18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  transition: 'border-color 0.2s ease, box-shadow 0.2s ease'
                }}
              >
                {/* Header of Item */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '10px', fontWeight: 800, color: '#f97316', letterSpacing: '0.05em' }}>CRITERION {item.criteria_id}</span>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#1e293b', lineHeight: '1.4', marginTop: '2px' }}>{item.label}</span>
                  </div>
                  <span 
                    style={{ 
                      fontSize: '11px', 
                      fontWeight: 700, 
                      color: status.color, 
                      background: status.bg, 
                      border: `1px solid ${status.border}`,
                      padding: '4px 12px', 
                      borderRadius: '20px',
                      whiteSpace: 'nowrap',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
                    }}
                  >
                    {status.text}
                  </span>
                </div>

                {/* Progress Steps Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', alignItems: 'center', marginTop: '2px' }}>
                  
                  {/* Baseline Step */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ fontSize: '9px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.02em' }}>Baseline</span>
                    <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden', position: 'relative' }}>
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 0.6, ease: "easeOut", delay: index * 0.04 + 0.15 }}
                        style={{ 
                          height: '100%', 
                          background: item.status_baseline === 'green' ? '#10b981' : item.status_baseline === 'red' ? '#ef4444' : '#cbd5e1',
                          borderRadius: '3px' 
                        }} 
                      />
                    </div>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: item.status_baseline === 'empty' ? '#94a3b8' : '#334155', marginTop: '1px' }}>
                      {item.baseline || '-'}
                    </span>
                  </div>

                  {/* Year 1 Step */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ fontSize: '9px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.02em' }}>Year 1</span>
                    <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden', position: 'relative' }}>
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 0.6, ease: "easeOut", delay: index * 0.04 + 0.2 }}
                        style={{ 
                          height: '100%', 
                          background: item.status_yr1 === 'green' ? '#10b981' : item.status_yr1 === 'red' ? '#ef4444' : '#cbd5e1',
                          borderRadius: '3px' 
                        }} 
                      />
                    </div>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: item.status_yr1 === 'empty' ? '#94a3b8' : '#334155', marginTop: '1px' }}>
                      {item.yr1 || '-'}
                    </span>
                  </div>

                  {/* Year 2 Step */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ fontSize: '9px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.02em' }}>Year 2</span>
                    <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden', position: 'relative' }}>
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 0.6, ease: "easeOut", delay: index * 0.04 + 0.25 }}
                        style={{ 
                          height: '100%', 
                          background: item.status_yr2 === 'green' ? '#10b981' : item.status_yr2 === 'red' ? '#ef4444' : '#cbd5e1',
                          borderRadius: '3px' 
                        }} 
                      />
                    </div>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: item.status_yr2 === 'empty' ? '#94a3b8' : '#334155', marginTop: '1px' }}>
                      {item.yr2 || '-'}
                    </span>
                  </div>

                  {/* Year 3 Step */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ fontSize: '9px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.02em' }}>Year 3</span>
                    <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden', position: 'relative' }}>
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 0.6, ease: "easeOut", delay: index * 0.04 + 0.3 }}
                        style={{ 
                          height: '100%', 
                          background: item.status_yr3 === 'green' ? '#10b981' : item.status_yr3 === 'red' ? '#ef4444' : '#cbd5e1',
                          borderRadius: '3px' 
                        }} 
                      />
                    </div>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: item.status_yr3 === 'empty' ? '#94a3b8' : '#334155', marginTop: '1px' }}>
                      {item.yr3 || '-'}
                    </span>
                  </div>

                </div>

                {/* Benchmark Indicator */}
                <div style={{ fontSize: '11px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px', borderTop: '1px dashed #e2e8f0', paddingTop: '8px', marginTop: '2px' }}>
                  <span>Required Benchmark:</span>
                  <strong style={{ color: '#475569', fontWeight: 700 }}>{item.benchmark_display}</strong>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};

export default RoadmapMilestones;
