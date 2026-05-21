import React from 'react';
import {
  PieChart, Pie, Cell, ResponsiveContainer
} from 'recharts';
import styles from '../CollegeDashboard.module.css';

const BenchmarkBreakdownChart = ({ data = [] }) => {
  const chartData = data.length ? data : [
    { name: 'On Track', value: 0, color: '#10b981' },
    { name: 'Below Benchmark', value: 0, color: '#ef4444' },
    { name: 'Not Filled', value: 26, color: '#cbd5e1' }
  ];

  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className={styles.chartCard}>
      <div className={styles.chartCardHeader}>
        <div>
          <div className={styles.chartLabel}>PERFORMANCE DISTRIBUTION</div>
          <div className={styles.chartTitle}>Baseline Benchmark Status</div>
        </div>
      </div>
      
      <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: '130px' }}>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={75}
                paddingAngle={4}
                dataKey="value"
                stroke="none"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className={styles.donutLegend} style={{ flex: 1.2 }}>
          {chartData.map((item) => (
            <div key={item.name} className={styles.donutLegendItem} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div className={styles.donutLegendLeft} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className={styles.donutLegendDot} style={{ background: item.color, width: '8px', height: '8px', borderRadius: '50%', display: 'inline-block' }} />
                <span className={styles.donutLegendName} style={{ fontSize: '13px', color: '#64748b', fontWeight: 500 }}>{item.name}</span>
              </div>
              <span className={styles.donutLegendValue} style={{ fontSize: '13px', color: '#1e293b', fontWeight: 600 }}>{item.value} / {total}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BenchmarkBreakdownChart;
