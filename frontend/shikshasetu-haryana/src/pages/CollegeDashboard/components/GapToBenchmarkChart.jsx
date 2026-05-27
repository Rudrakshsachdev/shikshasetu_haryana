import React, { useState, useMemo } from 'react';
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import styles from '../CollegeDashboard.module.css';

const GapToBenchmarkChart = ({ roadmapList = [] }) => {
  // Default to Criterion 8 (Student-Teacher Ratio) or the first available criterion
  const defaultCriteriaId = useMemo(() => {
    const hasRatio = roadmapList.some(r => r.criteria_id === 8);
    return hasRatio ? 8 : (roadmapList[0]?.criteria_id || 1);
  }, [roadmapList]);

  const [selectedId, setSelectedId] = useState(defaultCriteriaId);

  // Sync selected ID if roadmap list loads and default changes
  React.useEffect(() => {
    if (defaultCriteriaId) {
      setSelectedId(defaultCriteriaId);
    }
  }, [defaultCriteriaId]);

  // Selected criterion details
  const selectedItem = useMemo(() => {
    return roadmapList.find(r => r.criteria_id === Number(selectedId));
  }, [roadmapList, selectedId]);

  // Prepare chart data
  const chartData = useMemo(() => {
    if (!selectedItem) return [];

    const parseVal = (val) => {
      if (val === undefined || val === null || val === '') return 0;
      const num = parseFloat(val);
      return isNaN(num) ? 0 : num;
    };

    return [
      {
        year: 'Baseline',
        Value: parseVal(selectedItem.baseline),
        Benchmark: parseVal(selectedItem.benchmark_value)
      },
      {
        year: 'Year 1 Target',
        Value: parseVal(selectedItem.yr1),
        Benchmark: parseVal(selectedItem.benchmark_value)
      },
      {
        year: 'Year 2 Target',
        Value: parseVal(selectedItem.yr2),
        Benchmark: parseVal(selectedItem.benchmark_value)
      },
      {
        year: 'Year 3 Target',
        Value: parseVal(selectedItem.yr3),
        Benchmark: parseVal(selectedItem.benchmark_value)
      }
    ];
  }, [selectedItem]);

  if (!roadmapList.length || !selectedItem) {
    return (
      <div className={styles.chartCard} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '340px' }}>
        <p style={{ color: '#94a3b8', fontSize: '14px' }}>No target roadmap data available.</p>
      </div>
    );
  }

  const unitSuffix = selectedItem.unit === '%' ? '%' : selectedItem.unit === 'ratio' ? ':1' : ` ${selectedItem.unit}`;

  return (
    <div className={styles.chartCard} style={{ minHeight: '340px', display: 'flex', flexDirection: 'column' }}>
      <div className={styles.chartCardHeader} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
        <div>
          <div className={styles.chartLabel}>GAP-TO-BENCHMARK TIMELINE</div>
          <h4 className={styles.chartTitle} style={{ margin: 0, fontSize: '15px', fontWeight: '700', color: '#1e293b' }}>
            Target vs Statutory Benchmark
          </h4>
        </div>
        
        {/* Criteria selector dropdown */}
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(Number(e.target.value))}
          style={{
            padding: '6px 12px',
            borderRadius: '6px',
            border: '1px solid #cbd5e1',
            background: '#ffffff',
            fontSize: '12.5px',
            color: '#334155',
            fontWeight: '600',
            outline: 'none',
            cursor: 'pointer',
            maxWidth: '200px'
          }}
        >
          {roadmapList.map(item => (
            <option key={item.criteria_id} value={item.criteria_id}>
              c{item.criteria_id}: {item.label}
            </option>
          ))}
        </select>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', marginBottom: '14px', border: '1px solid #e2e8f0' }}>
        <div>
          <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.04em' }}>Statutory target</span>
          <div style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a' }}>
            {selectedItem.benchmark_display}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.04em' }}>Current Gap</span>
          <div style={{ fontSize: '14px', fontWeight: '800', color: selectedItem.status_baseline === 'green' ? '#10b981' : '#ef4444' }}>
            {selectedItem.status_baseline === 'green' ? 'Benchmark Achieved' : (selectedItem.gap_display || 'Not Met')}
          </div>
        </div>
      </div>

      <div style={{ flex: 1, minHeight: '200px' }}>
        <ResponsiveContainer width="100%" height={220}>
          <ComposedChart data={chartData} margin={{ top: 10, right: 10, bottom: 0, left: -15 }}>
            <defs>
              <linearGradient id="colorValueGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ea580c" stopOpacity={0.85}/>
                <stop offset="95%" stopColor="#ea580c" stopOpacity={0.2}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis
              dataKey="year"
              stroke="#94a3b8"
              fontSize={11.5}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#94a3b8"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `${v}${selectedItem.unit === '%' ? '%' : ''}`}
            />
            <Tooltip
              formatter={(value, name) => [`${value}${unitSuffix}`, name]}
              contentStyle={{
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '12.5px',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
              }}
            />
            <Legend
              verticalAlign="bottom"
              height={36}
              iconSize={10}
              wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
            />
            <Bar
              dataKey="Value"
              fill="url(#colorValueGrad)"
              barSize={32}
              radius={[4, 4, 0, 0]}
              stroke="#ea580c"
              strokeWidth={1.5}
            />
            <Line
              type="monotone"
              dataKey="Benchmark"
              stroke="#ef4444"
              strokeWidth={3}
              dot={{ r: 4, stroke: '#ef4444', strokeWidth: 2.5, fill: '#ffffff' }}
              name="Statutory Benchmark"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default GapToBenchmarkChart;
