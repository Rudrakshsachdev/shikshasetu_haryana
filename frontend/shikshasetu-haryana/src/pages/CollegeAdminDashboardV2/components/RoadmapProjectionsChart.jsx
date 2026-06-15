import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { 
  Building2, 
  Search, 
  AlertCircle, 
  CheckCircle2, 
  TrendingUp, 
  ChevronDown,
  Layers
} from 'lucide-react';
import styles from '../CollegeAdminDashboardV2.module.css';

const PARAMETERS = [
  { id: 1, key: 'c1', label: 'Students Enrolled', unit: 'count' },
  { id: 6, key: 'c6', label: 'Enrolment Rate (%)', unit: '%' },
  { id: 8, key: 'c8', label: 'Student-Teacher Ratio', unit: 'ratio' },
  { id: 18, key: 'c18', label: 'Student-Computer Ratio', unit: 'ratio' },
  { id: 21, key: 'c21', label: 'Placement Rate (%)', unit: '%' }
];

const CustomTooltip = ({ active, payload, label, unit }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ 
      background: '#ffffff', 
      border: '1px solid #e2e8f0', 
      padding: '12px 16px', 
      borderRadius: '12px', 
      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)' 
    }}>
      <p style={{ fontWeight: '700', fontSize: '13px', margin: '0 0 6px', color: '#0f172a' }}>{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', margin: '4px 0', color: '#475569' }}>
          <span
            style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: p.stroke }}
          />
          Value: <strong style={{ color: '#0f172a' }}>{p.value} {unit}</strong>
        </p>
      ))}
    </div>
  );
};

const RoadmapProjectionsChart = ({ criteriaTrends = [], collegePlans = [], colleges = [] }) => {
  const [selectedCollege, setSelectedCollege] = useState('all');
  const [selectedParam, setSelectedParam] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Reset search query when dropdown closes
  useEffect(() => {
    if (!isOpen) {
      setSearchQuery('');
    }
  }, [isOpen]);

  // Active parameter configuration
  const activeParam = useMemo(() => {
    return PARAMETERS.find(p => p.id === selectedParam) || PARAMETERS[0];
  }, [selectedParam]);

  // Filter colleges based on search query
  const filteredColleges = useMemo(() => {
    if (!searchQuery.trim()) return colleges;
    const q = searchQuery.toLowerCase();
    return colleges.filter(c => 
      c.name.toLowerCase().includes(q) || 
      c.district.toLowerCase().includes(q) || 
      (c.code && c.code.toLowerCase().includes(q))
    );
  }, [colleges, searchQuery]);

  // Resolve plan data based on filters
  const { chartData, stats, planStatus, hasNoPlan, unit } = useMemo(() => {
    if (selectedCollege === 'all') {
      // Find statewide trend
      const trend = criteriaTrends.find(t => t.criteria_id === activeParam.id);
      const hasRealData = trend ? !!trend.has_real_data : false;

      if (!hasRealData) {
        return {
          chartData: [],
          stats: null,
          planStatus: 'Statewide Average',
          hasNoPlan: true,
          unit: activeParam.unit
        };
      }
      
      const baseline = trend ? parseFloat(trend.baseline) : 0;
      const yr1 = trend ? parseFloat(trend.yr1) : 0;
      const yr2 = trend ? parseFloat(trend.yr2) : 0;
      const yr3 = trend ? parseFloat(trend.yr3) : 0;

      const chartData = [
        { name: 'Baseline', value: baseline },
        { name: 'Year 1 Target', value: yr1 },
        { name: 'Year 2 Target', value: yr2 },
        { name: 'Year 3 Target', value: yr3 },
      ];

      return {
        chartData,
        stats: {
          baseline,
          yr1,
          yr2,
          yr3,
        },
        planStatus: 'Statewide Average',
        hasNoPlan: false,
        unit: activeParam.unit
      };
    } else {
      // Find specific college plan
      const plan = collegePlans.find(p => String(p.college_code) === String(selectedCollege));
      
      if (!plan || !plan.criteria_data || !plan.criteria_data[activeParam.key]) {
        return {
          chartData: [],
          stats: null,
          planStatus: null,
          hasNoPlan: true,
          unit: activeParam.unit
        };
      }

      const rawData = plan.criteria_data[activeParam.key];
      const baseline = rawData.baseline ? parseFloat(rawData.baseline) : 0;
      const yr1 = rawData.yr1 ? parseFloat(rawData.yr1) : 0;
      const yr2 = rawData.yr2 ? parseFloat(rawData.yr2) : 0;
      const yr3 = rawData.yr3 ? parseFloat(rawData.yr3) : 0;

      // Check if all values are 0 (likely empty/unfilled)
      if (baseline === 0 && yr1 === 0 && yr2 === 0 && yr3 === 0) {
        return {
          chartData: [],
          stats: null,
          planStatus: plan.status,
          hasNoPlan: true,
          unit: activeParam.unit
        };
      }

      const chartData = [
        { name: 'Baseline', value: baseline },
        { name: 'Year 1 Target', value: yr1 },
        { name: 'Year 2 Target', value: yr2 },
        { name: 'Year 3 Target', value: yr3 },
      ];

      return {
        chartData,
        stats: {
          baseline,
          yr1,
          yr2,
          yr3,
        },
        planStatus: plan.status,
        hasNoPlan: false,
        unit: activeParam.unit
      };
    }
  }, [selectedCollege, activeParam, criteriaTrends, collegePlans]);

  // Selected college object for displaying the name
  const selectedCollegeObj = useMemo(() => {
    return colleges.find(c => String(c.code) === String(selectedCollege));
  }, [colleges, selectedCollege]);

  return (
    <div className={styles.chartCard} style={{ gridColumn: 'span 3', width: '100%', position: 'relative' }}>
      {/* Header with filters */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div className={styles.chartLabel}>STATEWIDE ROADMAP PROJECTIONS</div>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a', margin: '4px 0 0' }}>
              3-Year Target Aggregates & Trajectories
            </h3>
            {selectedCollege !== 'all' && selectedCollegeObj && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', fontSize: '12.5px', color: '#ea580c', fontWeight: '600' }}>
                <Building2 size={14} />
                <span>{selectedCollegeObj.name}</span>
                <span style={{ 
                  fontSize: '11px', 
                  padding: '2px 8px', 
                  borderRadius: '12px', 
                  background: planStatus === 'submitted' ? '#dcfce7' : '#fef9c3', 
                  color: planStatus === 'submitted' ? '#15803d' : '#854d0e',
                  textTransform: 'capitalize',
                  fontWeight: '600'
                }}>
                  {planStatus}
                </span>
              </div>
            )}
            {selectedCollege === 'all' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', fontSize: '12.5px', color: '#64748b', fontWeight: '500' }}>
                <TrendingUp size={14} />
                <span>Statewide Aggregated (Average of submissions)</span>
              </div>
            )}
          </div>

          {/* Premium Custom Dropdown Container */}
          <div ref={dropdownRef} style={{ position: 'relative', width: '310px', zIndex: 100 }}>
            {/* Dropdown Trigger */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                padding: '10px 16px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                fontSize: '13px',
                color: '#1e293b',
                fontWeight: '600',
                cursor: 'pointer',
                boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
                transition: 'all 0.2s',
                outline: 'none',
                textAlign: 'left'
              }}
              onMouseOver={(e) => { e.currentTarget.style.borderColor = '#94a3b8'; }}
              onMouseOut={(e) => { if (!isOpen) e.currentTarget.style.borderColor = '#cbd5e1'; }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden', width: '90%' }}>
                {selectedCollege === 'all' ? (
                  <TrendingUp size={15} style={{ color: '#ea580c', flexShrink: 0 }} />
                ) : (
                  <Building2 size={15} style={{ color: '#ea580c', flexShrink: 0 }} />
                )}
                <span style={{ 
                  whiteSpace: 'nowrap', 
                  overflow: 'hidden', 
                  textOverflow: 'ellipsis',
                  flexGrow: 1
                }}>
                  {selectedCollege === 'all' ? 'All Colleges (Statewide Avg)' : (selectedCollegeObj?.name || 'Select College')}
                </span>
              </div>
              <ChevronDown 
                size={15} 
                style={{ 
                  color: '#64748b', 
                  flexShrink: 0,
                  transition: 'transform 0.2s',
                  transform: isOpen ? 'rotate(180deg)' : 'rotate(0)'
                }} 
              />
            </button>

            {/* Custom Dropdown Content */}
            {isOpen && (
              <div style={{
                position: 'absolute',
                top: 'calc(100% + 6px)',
                right: 0,
                width: '100%',
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                overflow: 'hidden',
                animation: 'slideUp 0.15s ease-out'
              }}>
                {/* Embedded Search Box */}
                <div style={{ padding: '8px 12px', borderBottom: '1px solid #f1f5f9', background: '#f8fafc' }}>
                  <div style={{ position: 'relative' }}>
                    <Search size={14} style={{ position: 'absolute', left: '10px', top: '9px', color: '#94a3b8' }} />
                    <input
                      type="text"
                      placeholder="Search college or district..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        width: '100%',
                        padding: '8px 12px 8px 30px',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        fontSize: '12.5px',
                        color: '#334155',
                        background: '#ffffff',
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                </div>

                {/* Dropdown Options List */}
                <div style={{ maxHeight: '220px', overflowY: 'auto', padding: '6px' }}>
                  {/* Aggregated Statewide option (Only if no search filter matches or query is empty) */}
                  {searchQuery === '' && (
                    <button
                      onClick={() => {
                        setSelectedCollege('all');
                        setIsOpen(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: '6px',
                        border: 'none',
                        background: selectedCollege === 'all' ? '#fff7ed' : 'transparent',
                        color: selectedCollege === 'all' ? '#ea580c' : '#334155',
                        fontSize: '13px',
                        fontWeight: selectedCollege === 'all' ? '600' : '500',
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'background 0.15s',
                        outline: 'none'
                      }}
                      onMouseOver={(e) => { if (selectedCollege !== 'all') e.currentTarget.style.background = '#f1f5f9'; }}
                      onMouseOut={(e) => { if (selectedCollege !== 'all') e.currentTarget.style.background = 'transparent'; }}
                    >
                      <Layers size={14} style={{ color: selectedCollege === 'all' ? '#ea580c' : '#64748b' }} />
                      All Colleges (Statewide Avg)
                    </button>
                  )}

                  {/* Individual Colleges options */}
                  {filteredColleges.map((c) => {
                    const isSelected = String(selectedCollege) === String(c.code);
                    return (
                      <button
                        key={c.code}
                        onClick={() => {
                          setSelectedCollege(c.code);
                          setIsOpen(false);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          width: '100%',
                          padding: '8px 12px',
                          borderRadius: '6px',
                          border: 'none',
                          background: isSelected ? '#fff7ed' : 'transparent',
                          color: isSelected ? '#ea580c' : '#334155',
                          fontSize: '13px',
                          fontWeight: isSelected ? '600' : '500',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'background 0.15s',
                          marginTop: '2px',
                          outline: 'none'
                        }}
                        onMouseOver={(e) => { if (!isSelected) e.currentTarget.style.background = '#f1f5f9'; }}
                        onMouseOut={(e) => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
                      >
                        <Building2 size={14} style={{ color: isSelected ? '#ea580c' : '#64748b', flexShrink: 0 }} />
                        <span style={{ 
                          whiteSpace: 'nowrap', 
                          overflow: 'hidden', 
                          textOverflow: 'ellipsis',
                          flexGrow: 1
                        }}>
                          {c.name}
                        </span>
                        <span style={{ 
                          fontSize: '10px', 
                          color: isSelected ? '#ea580c' : '#64748b',
                          background: isSelected ? '#ffedd5' : '#f1f5f9',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          flexShrink: 0,
                          fontWeight: '600'
                        }}>
                          {c.district}
                        </span>
                      </button>
                    );
                  })}

                  {filteredColleges.length === 0 && (
                    <div style={{ padding: '16px', textAlign: 'center', color: '#94a3b8', fontSize: '12px' }}>
                      No colleges found matching "{searchQuery}"
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Parameter Tabs */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
          {PARAMETERS.map((param) => {
            const isActive = selectedParam === param.id;
            return (
              <button
                key={param.id}
                onClick={() => setSelectedParam(param.id)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: '600',
                  border: '1px solid',
                  borderColor: isActive ? '#ea580c' : '#e2e8f0',
                  background: isActive ? '#fff7ed' : '#ffffff',
                  color: isActive ? '#ea580c' : '#64748b',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: isActive ? '0 1px 2px rgba(234, 88, 12, 0.05)' : 'none',
                  outline: 'none'
                }}
              >
                {param.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chart and Stats Area */}
      {hasNoPlan ? (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '48px 24px',
          background: '#f8fafc',
          borderRadius: '12px',
          border: '1px dashed #cbd5e1',
          textAlign: 'center',
          minHeight: '260px'
        }}>
          <AlertCircle size={36} style={{ color: '#f97316', marginBottom: '14px' }} />
          <h4 style={{ fontSize: '15px', fontWeight: '700', color: '#334155', margin: '0 0 6px' }}>
            {selectedCollege === 'all' ? 'No data available' : 'No Annual Action Plan Submitted'}
          </h4>
          <p style={{ fontSize: '13px', color: '#64748b', maxWidth: '380px', margin: '0 0 16px', lineHeight: '1.5' }}>
            {selectedCollege === 'all'
              ? 'No records found for the selected period.'
              : `${selectedCollegeObj ? selectedCollegeObj.name : 'This institution'} has not submitted an Annual Action Plan for this academic year yet, or has left this metric blank.`}
          </p>
          {selectedCollege !== 'all' && (
            <button
              onClick={() => { setSelectedCollege('all'); setSearchQuery(''); }}
              style={{
                padding: '8px 16px',
                background: '#ea580c',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer',
                boxShadow: '0 2px 4px rgba(234, 88, 12, 0.2)',
                transition: 'background 0.2s',
                outline: 'none'
              }}
              onMouseOver={(e) => e.target.style.background = '#d97706'}
              onMouseOut={(e) => e.target.style.background = '#ea580c'}
            >
              Reset to Statewide Averages
            </button>
          )}
        </div>
      ) : (
        <>
          <div style={{ padding: '8px 4px 0 0' }}>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={chartData} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorValueRoadmap" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ea580c" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#ea580c" stopOpacity={0.01}/>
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
                <Tooltip content={<CustomTooltip unit={unit} />} />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#ea580c"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorValueRoadmap)"
                  activeDot={{ r: 6, strokeWidth: 0, fill: '#ea580c' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Dynamic Bottom Metric Cards */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-around', 
            flexWrap: 'wrap', 
            gap: '12px', 
            padding: '20px', 
            borderTop: '1px solid #f1f5f9', 
            marginTop: '20px', 
            background: '#f8fafc',
            borderRadius: '8px'
          }}>
            <div style={{ textAlign: 'center', minWidth: '100px' }}>
              <span style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '600' }}>Baseline</span>
              <h4 style={{ fontSize: '18px', margin: '4px 0 0', fontWeight: '800', color: '#1e293b' }}>
                {stats?.baseline} <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '500' }}>{unit}</span>
              </h4>
            </div>
            <div style={{ textAlign: 'center', minWidth: '100px' }}>
              <span style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '600' }}>
                {selectedCollege === 'all' ? 'Year 1 Avg' : 'Year 1 Target'}
              </span>
              <h4 style={{ fontSize: '18px', margin: '4px 0 0', fontWeight: '800', color: '#1e293b' }}>
                {stats?.yr1} <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '500' }}>{unit}</span>
              </h4>
            </div>
            <div style={{ textAlign: 'center', minWidth: '100px' }}>
              <span style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '600' }}>
                {selectedCollege === 'all' ? 'Year 2 Avg' : 'Year 2 Target'}
              </span>
              <h4 style={{ fontSize: '18px', margin: '4px 0 0', fontWeight: '800', color: '#1e293b' }}>
                {stats?.yr2} <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '500' }}>{unit}</span>
              </h4>
            </div>
            <div style={{ textAlign: 'center', minWidth: '100px' }}>
              <span style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '600' }}>Year 3 Target</span>
              <h4 style={{ fontSize: '18px', margin: '4px 0 0', fontWeight: '800', color: '#1e293b' }}>
                {stats?.yr3} <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '500' }}>{unit}</span>
              </h4>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default RoadmapProjectionsChart;
