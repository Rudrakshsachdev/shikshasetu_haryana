import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { Award, Briefcase, GraduationCap, Users, ArrowUpRight } from 'lucide-react';
import styles from '../CollegeDashboard.module.css';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div style={{
        background: '#fff',
        border: '1px solid #e2e8f0',
        padding: '12px 16px',
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
        borderRadius: '8px'
      }}>
        <p style={{ margin: 0, fontSize: '13px', fontWeight: 600, color: '#1e293b', marginBottom: '4px' }}>
          {data.name}
        </p>
        <p style={{ margin: 0, fontSize: '14px', color: data.color || '#4f46e5', fontWeight: 700 }}>
          {data.value.toFixed(1)}% of Batch
        </p>
      </div>
    );
  }
  return null;
};

const StudentProgressionFunnelChart = ({ data }) => {
  const [selectedCohort, setSelectedCohort] = useState('y5');

  // Fallbacks if data is missing or incomplete
  const funnelData = data || {
    y4: { career_guided: 0, placed: 0, higher_ed: 0, comp_exams: 0 },
    y5: { career_guided: 0, placed: 0, higher_ed: 0, comp_exams: 0 }
  };

  const activeCohort = funnelData[selectedCohort];
  const { career_guided = 0, placed = 0, higher_ed = 0, comp_exams = 0 } = activeCohort;

  const chartData = [
    { name: 'Placed & Employed (c32)', value: placed, color: '#7c3aed', icon: Briefcase },
    { name: 'Higher Education (c33)', value: higher_ed, color: '#6366f1', icon: GraduationCap },
    { name: 'Competitive Exams (c36)', value: comp_exams, color: '#f59e0b', icon: Award }
  ];

  return (
    <div className={styles.chartCard} style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className={styles.chartCardHeader} style={{ marginBottom: '10px' }}>
        <div>
          <div className={styles.chartLabel}>STUDENT SUCCESS FUNNEL (CRITERION 5)</div>
          <div className={styles.chartTitle} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            Graduating Batch Progression Ratios
          </div>
        </div>
        <div style={{ display: 'flex', background: '#f1f5f9', padding: '3px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <button
            onClick={() => setSelectedCohort('y4')}
            style={{
              border: 'none',
              background: selectedCohort === 'y4' ? '#ffffff' : 'transparent',
              color: selectedCohort === 'y4' ? '#ea580c' : '#64748b',
              padding: '6px 14px',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: selectedCohort === 'y4' ? '0 1px 3px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.15s ease'
            }}
          >
            AY 2024–25 (Year 4)
          </button>
          <button
            onClick={() => setSelectedCohort('y5')}
            style={{
              border: 'none',
              background: selectedCohort === 'y5' ? '#ffffff' : 'transparent',
              color: selectedCohort === 'y5' ? '#ea580c' : '#64748b',
              padding: '6px 14px',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: selectedCohort === 'y5' ? '0 1px 3px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.15s ease'
            }}
          >
            AY 2025–26 (Year 5)
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: '32px', alignItems: 'stretch' }}>
        {/* Stage 1: Guidance Coverage Card */}
        <div style={{
          background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Accent decoration in background */}
          <div style={{
            position: 'absolute',
            right: '-16px',
            bottom: '-16px',
            opacity: 0.05,
            color: '#4f46e5'
          }}>
            <Users size={120} />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '11px', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '16px' }}>
              <Users size={14} style={{ color: '#4f46e5' }} />
              Stage 1: Support Coverage (c35)
            </div>
            
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
              <span style={{ fontSize: '42px', fontWeight: 800, color: '#1e293b', letterSpacing: '-0.02em', lineHeight: 1 }}>
                {career_guided.toFixed(0)}%
              </span>
              <span style={{ fontSize: '14px', color: '#64748b', fontWeight: 500 }}>of batch</span>
            </div>
            <div style={{ fontSize: '13px', color: '#475569', marginTop: '12px', lineHeight: '1.5' }}>
              Graduating students who received active career counseling and training for competitive examinations from the Training & Placement Cell.
            </div>
          </div>

          <div style={{ marginTop: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#64748b', fontWeight: 600, marginBottom: '6px' }}>
              <span>Batch Guided</span>
              <span>{career_guided.toFixed(0)}%</span>
            </div>
            {/* Glowing Progress bar */}
            <div style={{ height: '8px', background: '#cbd5e1', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${career_guided}%`,
                background: 'linear-gradient(90deg, #6366f1 0%, #4f46e5 100%)',
                borderRadius: '4px',
                boxShadow: '0 0 8px rgba(79, 70, 229, 0.4)',
                transition: 'width 0.8s cubic-bezier(0.16, 1, 0.3, 1)'
              }} />
            </div>
          </div>
        </div>

        {/* Stage 2: Outcomes Split (Recharts Vertical BarChart) */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '11px', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '20px' }}>
              <ArrowUpRight size={14} style={{ color: '#ea580c' }} />
              Stage 2: Student Progression Outcomes
            </div>

            <div style={{ height: '170px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 0, right: 30, left: -20, bottom: 0 }}
                >
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis dataKey="name" type="category" hide />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(241, 245, 249, 0.4)' }} />
                  <Bar
                    dataKey="value"
                    radius={[0, 6, 6, 0]}
                    barSize={20}
                    background={{ fill: '#f1f5f9', radius: 6 }}
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Custom outcomes legend list with metric detail indicators */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', borderTop: '1px dashed #e2e8f0', paddingTop: '16px', marginTop: '10px' }}>
            {chartData.map((item) => {
              const IconComp = item.icon;
              return (
                <div key={item.name} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '24px',
                      height: '24px',
                      borderRadius: '6px',
                      background: `${item.color}15`,
                      color: item.color
                    }}>
                      <IconComp size={13} />
                    </span>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>
                      {item.name.split(' (')[0]}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '3px', paddingLeft: '2px' }}>
                    <span style={{ fontSize: '20px', fontWeight: 750, color: '#1e293b', letterSpacing: '-0.02em' }}>
                      {item.value.toFixed(1)}%
                    </span>
                    <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 500 }}>of batch</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProgressionFunnelChart;
