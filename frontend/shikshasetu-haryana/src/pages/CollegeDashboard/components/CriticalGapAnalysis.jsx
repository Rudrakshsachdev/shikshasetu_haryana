import React from 'react';
import { AlertTriangle, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import styles from '../CollegeDashboard.module.css';

const CriticalGapAnalysis = ({ data = [] }) => {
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
      transition={{ duration: 0.4 }}
    >
      <div className={styles.leaderboardHeader} style={{ flexShrink: 0, marginBottom: '12px' }}>
        <div>
          <div className={styles.leaderboardLabel} style={{ letterSpacing: '0.1em', fontWeight: 700, color: '#94a3b8' }}>GAP ANALYSIS</div>
          <div className={styles.leaderboardTitle} style={{ fontSize: '17px', fontWeight: 800, color: '#0f172a' }}>Critical Attention Areas</div>
        </div>
        {data.length > 0 ? (
          <span 
            className={styles.gradeBadge} 
            style={{ 
              background: 'rgba(239, 68, 68, 0.08)', 
              color: '#ef4444', 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '6px',
              padding: '6px 14px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: 700,
              border: '1px solid rgba(239, 68, 68, 0.15)',
              boxShadow: '0 2px 10px rgba(239, 68, 68, 0.04)'
            }}
          >
            <AlertTriangle size={14} className="animate-pulse" />
            {data.length} Below Benchmark
          </span>
        ) : (
          <span 
            className={styles.gradeBadge} 
            style={{ 
              background: 'rgba(34, 197, 94, 0.08)', 
              color: '#10b981', 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '6px',
              padding: '6px 14px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: 700,
              border: '1px solid rgba(34, 197, 94, 0.15)'
            }}
          >
            <CheckCircle size={14} />
            Fully Compliant
          </span>
        )}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', marginRight: '-8px', paddingRight: '8px' }}>
        {data.length > 0 ? (
          <table className={styles.leaderboardTable} style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ position: 'sticky', top: 0, background: '#ffffff', zIndex: 5, borderBottom: '1px solid #f1f5f9' }}>
              <tr>
                <th style={{ width: '60px', paddingBottom: '10px', color: '#94a3b8', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>ID</th>
                <th style={{ textAlign: 'left', paddingBottom: '10px', color: '#94a3b8', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Criteria Description</th>
                <th style={{ textAlign: 'center', paddingBottom: '10px', color: '#94a3b8', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Baseline</th>
                <th style={{ textAlign: 'center', paddingBottom: '10px', color: '#94a3b8', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Required</th>
                <th style={{ textAlign: 'center', paddingBottom: '10px', color: '#94a3b8', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Deficit</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item, index) => (
                <motion.tr 
                  key={item.criteria_id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.03, duration: 0.25 }}
                  style={{ 
                    borderBottom: '1px solid #f8fafc',
                    borderLeft: '3px solid transparent'
                  }}
                  whileHover={{ 
                    backgroundColor: '#fafbfe',
                    borderLeftColor: '#ef4444'
                  }}
                >
                  <td style={{ fontWeight: 700, color: '#64748b', fontSize: '12px', padding: '12px 8px' }}>C-{item.criteria_id}</td>
                  <td className={styles.collegeNameCell} style={{ fontSize: '13px', fontWeight: 500, color: '#334155', lineHeight: '1.5', paddingRight: '12px', padding: '12px 8px' }}>
                    {item.label}
                  </td>
                  <td style={{ textAlign: 'center', fontWeight: 700, color: '#ef4444', padding: '12px 8px', fontSize: '13px' }}>
                    {item.baseline} {item.unit !== 'count' && item.unit !== 'ratio' ? item.unit : ''}
                  </td>
                  <td style={{ textAlign: 'center', fontWeight: 600, color: '#475569', padding: '12px 8px', fontSize: '13px' }}>
                    {item.benchmark_display}
                  </td>
                  <td style={{ textAlign: 'center', padding: '12px 8px' }}>
                    <span 
                      style={{ 
                        background: 'rgba(239, 68, 68, 0.06)', 
                        color: '#ef4444', 
                        padding: '4px 10px', 
                        borderRadius: '20px', 
                        fontSize: '11px', 
                        fontWeight: 700,
                        border: '1px solid rgba(239, 68, 68, 0.12)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      {item.gap_display || 'Below'}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ 
            height: '100%', 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center',
            color: '#64748b',
            gap: '12px',
            textAlign: 'center',
            padding: '20px'
          }}>
            <motion.div 
              style={{ 
                width: '64px', 
                height: '64px', 
                borderRadius: '50%', 
                background: 'rgba(16, 185, 129, 0.08)', 
                color: '#10b981', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                border: '1px solid rgba(16, 185, 129, 0.15)'
              }}
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            >
              <CheckCircle size={36} />
            </motion.div>
            <div>
              <h4 style={{ margin: '0 0 4px 0', color: '#0f172a', fontWeight: 700, fontSize: '15px' }}>All Criteria On Track!</h4>
              <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                Your current baseline scores meet or exceed all institutional state benchmarks.
              </p>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default CriticalGapAnalysis;
