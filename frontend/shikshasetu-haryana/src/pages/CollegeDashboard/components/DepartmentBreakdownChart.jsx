import React from 'react';
import {
  PieChart, Pie, Cell, ResponsiveContainer
} from 'recharts';
import styles from '../CollegeDashboard.module.css';

const DepartmentBreakdownChart = ({ data }) => {
  return (
    <div className={styles.chartCard}>
      <div className={styles.chartCardHeader}>
        <div>
          <div className={styles.chartLabel}>DISTRIBUTION</div>
          <div className={styles.chartTitle}>Student Department Breakdown</div>
        </div>
      </div>
      
      <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: '130px' }}>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={75}
                paddingAngle={4}
                dataKey="value"
                stroke="none"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className={styles.donutLegend}>
          {data.map((item) => (
            <div key={item.name} className={styles.donutLegendItem} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div className={styles.donutLegendLeft} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className={styles.donutLegendDot} style={{ background: item.color, width: '8px', height: '8px', borderRadius: '50%', display: 'inline-block' }} />
                <span className={styles.donutLegendName} style={{ fontSize: '13px', color: '#334155', fontWeight: 500 }}>{item.name}</span>
              </div>
              <span className={styles.donutLegendValue} style={{ fontSize: '13px', color: '#0f172a', fontWeight: 600 }}>{item.value} students</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DepartmentBreakdownChart;
