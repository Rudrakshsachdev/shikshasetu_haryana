import React, { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import styles from '../CollegeAdminDashboardV2.module.css';

const CustomTooltip = ({ active, payload, label, unit }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', padding: '10px 14px', borderRadius: '12px', boxShadow: '0 8px 30px rgba(0,0,0,0.06)' }}>
      <p style={{ fontWeight: '700', fontSize: '13px', margin: '0 0 6px', color: '#0f172a' }}>{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', margin: '4px 0', color: '#475569' }}>
          <span
            style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: p.stroke }}
          />
          State Avg: <strong style={{ color: '#0f172a' }}>{p.value} {unit}</strong>
        </p>
      ))}
    </div>
  );
};

const CriteriaProjectionsChart = ({ data = [] }) => {
  const [activeTab, setActiveTab] = useState(0);

  if (!data || data.length === 0) return null;

  const currentCriteria = data[activeTab] || data[0];
  
  const chartData = [
    { name: 'Baseline', value: currentCriteria.baseline },
    { name: 'Year 1 Target', value: currentCriteria.yr1 },
    { name: 'Year 2 Target', value: currentCriteria.yr2 },
    { name: 'Year 3 Target', value: currentCriteria.yr3 },
  ];

  return (
    <div className={styles.chartCard} style={{ gridColumn: 'span 3', width: '100%' }}>
      <div className={styles.chartCardHeader} style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div className={styles.chartLabel}>STATEWIDE ROADMAP PROJECTIONS</div>
          <div className={styles.chartTitle}>
            3-Year Target Aggregates & Trajectories
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {data.map((item, idx) => (
            <button
              key={item.criteria_id}
              onClick={() => setActiveTab(idx)}
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: '600',
                border: '1px solid',
                borderColor: activeTab === idx ? '#f97316' : '#e2e8f0',
                background: activeTab === idx ? 'rgba(249, 115, 22, 0.08)' : '#ffffff',
                color: activeTab === idx ? '#f97316' : '#64748b',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: '8px 4px 0 0' }}>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={chartData} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f97316" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#f97316" stopOpacity={0.01}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: '#64748b', fontWeight: '500' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
              domain={['auto', 'auto']}
            />
            <Tooltip content={<CustomTooltip unit={currentCriteria.unit} />} />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#f97316"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorValue)"
              activeDot={{ r: 6, strokeWidth: 0, fill: '#f97316' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      
      <div style={{ display: 'flex', justifyContent: 'space-around', padding: '16px 20px', borderTop: '1px solid #f1f5f9', marginTop: '12px' }}>
        <div style={{ textAlign: 'center' }}>
          <span style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '600' }}>Baseline</span>
          <h4 style={{ fontSize: '16px', margin: '4px 0 0', fontWeight: '700', color: '#0f172a' }}>{currentCriteria.baseline} <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '500' }}>{currentCriteria.unit}</span></h4>
        </div>
        <div style={{ textAlign: 'center' }}>
          <span style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '600' }}>Year 1 Avg</span>
          <h4 style={{ fontSize: '16px', margin: '4px 0 0', fontWeight: '700', color: '#0f172a' }}>{currentCriteria.yr1} <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '500' }}>{currentCriteria.unit}</span></h4>
        </div>
        <div style={{ textAlign: 'center' }}>
          <span style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '600' }}>Year 2 Avg</span>
          <h4 style={{ fontSize: '16px', margin: '4px 0 0', fontWeight: '700', color: '#0f172a' }}>{currentCriteria.yr2} <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '500' }}>{currentCriteria.unit}</span></h4>
        </div>
        <div style={{ textAlign: 'center' }}>
          <span style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '600' }}>Year 3 Target</span>
          <h4 style={{ fontSize: '16px', margin: '4px 0 0', fontWeight: '700', color: '#0f172a' }}>{currentCriteria.yr3} <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '500' }}>{currentCriteria.unit}</span></h4>
        </div>
      </div>
    </div>
  );
};

export default CriteriaProjectionsChart;
