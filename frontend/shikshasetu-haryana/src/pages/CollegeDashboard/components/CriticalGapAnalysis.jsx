import React from 'react';
import { AlertTriangle, CheckCircle } from 'lucide-react';
import styles from '../CollegeDashboard.module.css';

const CriticalGapAnalysis = ({ data = [] }) => {
  return (
    <div className={styles.leaderboardCard} style={{ display: 'flex', flexDirection: 'column', height: '400px' }}>
      <div className={styles.leaderboardHeader} style={{ flexShrink: 0, marginBottom: '12px' }}>
        <div>
          <div className={styles.leaderboardLabel}>GAP ANALYSIS</div>
          <div className={styles.leaderboardTitle}>Critical Attention Areas</div>
        </div>
        {data.length > 0 ? (
          <span 
            className={styles.gradeBadge} 
            style={{ 
              background: 'rgba(239, 68, 68, 0.1)', 
              color: '#ef4444', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: 600
            }}
          >
            <AlertTriangle size={14} />
            {data.length} Below Benchmark
          </span>
        ) : (
          <span 
            className={styles.gradeBadge} 
            style={{ 
              background: 'rgba(34, 197, 148, 0.1)', 
              color: '#10b981', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: 600
            }}
          >
            <CheckCircle size={14} />
            Fully Compliant
          </span>
        )}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', marginRight: '-8px', paddingRight: '8px' }}>
        {data.length > 0 ? (
          <table className={styles.leaderboardTable} style={{ width: '100%' }}>
            <thead style={{ position: 'sticky', top: 0, background: '#fff', zIndex: 1 }}>
              <tr>
                <th style={{ width: '60px' }}>ID</th>
                <th>Criteria Description</th>
                <th style={{ textAlign: 'center' }}>Baseline</th>
                <th style={{ textAlign: 'center' }}>Required</th>
                <th style={{ textAlign: 'center' }}>Deficit</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.criteria_id}>
                  <td style={{ fontWeight: 600, color: '#64748b', fontSize: '12px' }}>C-{item.criteria_id}</td>
                  <td className={styles.collegeNameCell} style={{ fontSize: '13px', lineHeight: '1.4', paddingRight: '12px' }}>
                    {item.label}
                  </td>
                  <td style={{ textAlign: 'center', fontWeight: 600, color: '#ef4444' }}>
                    {item.baseline} {item.unit !== 'count' && item.unit !== 'ratio' ? item.unit : ''}
                  </td>
                  <td style={{ textAlign: 'center', fontWeight: 500, color: '#475569' }}>
                    {item.benchmark_display}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span 
                      style={{ 
                        background: '#fef2f2', 
                        color: '#ef4444', 
                        padding: '2px 8px', 
                        borderRadius: '4px', 
                        fontSize: '11px', 
                        fontWeight: 700,
                        border: '1px solid #fee2e2'
                      }}
                    >
                      {item.gap_display || 'Below'}
                    </span>
                  </td>
                </tr>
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
            <div style={{ 
              width: '56px', 
              height: '56px', 
              borderRadius: '50%', 
              background: '#ecfdf5', 
              color: '#10b981', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center'
            }}>
              <CheckCircle size={32} />
            </div>
            <div>
              <h4 style={{ margin: '0 0 4px 0', color: '#1e293b', fontWeight: 600 }}>All Criteria On Track!</h4>
              <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                Your current baseline scores meet or exceed all institutional state benchmarks.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CriticalGapAnalysis;
