import React from 'react';
import { Users, BookOpen, TrendingDown } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import styles from '../CollegeAdminDashboardV2.module.css';

// Static enrollment data for the charts
const PROGRAM_DATA = [
  { name: 'B.A.', value: 82400 },
  { name: 'B.Sc.', value: 71300 },
  { name: 'B.Com.', value: 54200 },
  { name: 'B.Tech.', value: 38700 },
  { name: 'M.A.', value: 22100 },
  { name: 'M.Sc.', value: 18600 },
  { name: 'MBA', value: 12400 },
];

const RESERVATION_DATA = [
  { name: 'General', value: 52, color: '#f97316' },
  { name: 'OBC', value: 25, color: '#3b82f6' },
  { name: 'SC', value: 18, color: '#22c55e' },
  { name: 'ST', value: 4, color: '#eab308' },
  { name: 'Other', value: 1, color: '#a855f7' },
];

const ENROLLMENT_TREND = [
  { year: '2021-22', value: 372000 },
  { year: '2022-23', value: 390000 },
  { year: '2023-24', value: 402000 },
  { year: '2024-25', value: 419000 },
];

const DISTRICT_PARITY = [
  { district: 'Rohtak', value: 51.2, status: 'ABOVE', color: '#16a34a' },
  { district: 'Ambala', value: 47.3, status: 'BELOW', color: '#dc2626' },
  { district: 'Faridabad', value: 45.8, status: 'BELOW', color: '#dc2626' },
  { district: 'Hisar', value: 49.1, status: 'ABOVE', color: '#16a34a' },
  { district: 'Panipat', value: 50.4, status: 'ABOVE', color: '#16a34a' },
  { district: 'Karnal', value: 46.9, status: 'BELOW', color: '#dc2626' },
];

const ProgramTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const data = payload[0].payload;
  return (
    <div className={styles.customTooltip}>
      <p className={styles.tooltipLabel}>{data.name}</p>
      <p className={styles.tooltipRow}>
        Students: <strong>{data.value.toLocaleString()}</strong>
      </p>
    </div>
  );
};

const StudentsTab = () => {
  return (
    <div className={styles.tabContentContainer}>
      {/* Header */}
      <div className={styles.statsOverviewHeader}>
        <div className={styles.filterLeft}>
          <span className={styles.sectionKicker}>ACADEMIC DATA</span>
          <h3 className={styles.sectionMainTitle}>Student Enrollment</h3>
          <p className={styles.sectionSubtitle}>Statewide enrollment statistics for AY 2024–25 across all affiliated institutions.</p>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className={styles.kpiRow}>
        {/* KPI 1 */}
        <div className={styles.kpiCard}>
          <div className={styles.kpiCardAccent} style={{ background: '#f97316' }} />
          <div className={styles.kpiCardIcon} style={{ background: 'rgba(249,115,22,0.1)' }}>
            <Users size={18} style={{ color: '#f97316' }} />
          </div>
          <div className={styles.kpiCardLabel}>TOTAL ENROLLED</div>
          <div className={styles.kpiCardValue}>4,19,000</div>
          <div className={styles.kpiCardDelta}>
            <span style={{ color: '#94a3b8', fontWeight: 400 }}>Active State Registry</span>
          </div>
        </div>

        {/* KPI 2 */}
        <div className={styles.kpiCard}>
          <div className={styles.kpiCardAccent} style={{ background: '#ec4899' }} />
          <div className={styles.kpiCardIcon} style={{ background: 'rgba(236,72,153,0.1)' }}>
            <Users size={18} style={{ color: '#ec4899' }} />
          </div>
          <div className={styles.kpiCardLabel}>FEMALE STUDENTS</div>
          <div className={styles.kpiCardValue}>48.6%</div>
          <div className={styles.kpiCardDelta} style={{ color: '#16a34a' }}>
            <strong>▲ +1.2%</strong> <span style={{ color: '#94a3b8' }}>vs last year</span>
          </div>
        </div>

        {/* KPI 3 */}
        <div className={styles.kpiCard}>
          <div className={styles.kpiCardAccent} style={{ background: '#3b82f6' }} />
          <div className={styles.kpiCardIcon} style={{ background: 'rgba(59,130,246,0.1)' }}>
            <BookOpen size={18} style={{ color: '#3b82f6' }} />
          </div>
          <div className={styles.kpiCardLabel}>SC/ST STUDENTS</div>
          <div className={styles.kpiCardValue}>22.4%</div>
          <div className={styles.kpiCardDelta}>
            <span style={{ color: '#94a3b8', fontWeight: 400 }}>Inclusive parity goal</span>
          </div>
        </div>

        {/* KPI 4 */}
        <div className={styles.kpiCard}>
          <div className={styles.kpiCardAccent} style={{ background: '#22c55e' }} />
          <div className={styles.kpiCardIcon} style={{ background: 'rgba(34,197,94,0.1)' }}>
            <TrendingDown size={18} style={{ color: '#22c55e' }} />
          </div>
          <div className={styles.kpiCardLabel}>DROPOUT RATE</div>
          <div className={styles.kpiCardValue}>4.8%</div>
          <div className={styles.kpiCardDelta} style={{ color: '#16a34a' }}>
            <strong>▼ -0.6%</strong> <span style={{ color: '#94a3b8' }}>improved</span>
          </div>
        </div>
      </div>

      {/* Row 1: Programs & Reservations */}
      <div className={styles.splitGridTwoColumn} style={{ marginBottom: '24px' }}>
        {/* Programs Horizontal Bar */}
        <div className={styles.chartCardSelf}>
          <div className={styles.chartCardHeader}>
            <div>
              <span className={styles.chartLabel}>PROGRAMS</span>
              <h4 className={styles.chartTitle}>Enrollment by program</h4>
            </div>
          </div>
          <div style={{ marginTop: '16px' }}>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart
                data={PROGRAM_DATA}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={true} horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 12, fill: '#64748b', fontWeight: 600 }} axisLine={false} tickLine={false} width={60} />
                <Tooltip content={<ProgramTooltip />} />
                <Bar
                  dataKey="value"
                  fill="#f97316"
                  radius={[0, 4, 4, 0]}
                  barSize={16}
                  name="Students"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Reservation breakdown Donut */}
        <div className={styles.chartCardSelf}>
          <div className={styles.chartCardHeader}>
            <div>
              <span className={styles.chartLabel}>CATEGORY</span>
              <h4 className={styles.chartTitle}>Reservation breakdown</h4>
            </div>
          </div>
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', margin: '20px 0' }}>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={RESERVATION_DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                >
                  {RESERVATION_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            {/* Text inside the Donut Chart */}
            <div className={styles.donutCenterLabel}>
              <span className={styles.donutCenterCount}>4.19L</span>
              <span className={styles.donutCenterSubText}>students</span>
            </div>
          </div>
          <div className={styles.reservationLegendList}>
            {RESERVATION_DATA.map((item) => (
              <div key={item.name} className={styles.resLegendItem}>
                <div className={styles.resLegendLeft}>
                  <span className={styles.resLegendDot} style={{ background: item.color }} />
                  <span className={styles.resLegendLabel}>{item.name}</span>
                </div>
                <span className={styles.resLegendValue}>{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Trend & Gender Parity */}
      <div className={styles.splitGridTwoColumn}>
        {/* Year over Year Area Chart */}
        <div className={styles.chartCardSelf}>
          <div className={styles.chartCardHeader}>
            <div>
              <span className={styles.chartLabel}>TREND</span>
              <h4 className={styles.chartTitle}>Year-over-year enrollment</h4>
            </div>
          </div>
          <div style={{ marginTop: '24px' }}>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={ENROLLMENT_TREND} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="enrollmentTrendColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => `${(val / 100000).toFixed(2)}L`}
                />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#f97316"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#enrollmentTrendColor)"
                  name="Enrolled"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gender Parity */}
        <div className={styles.chartCardSelf}>
          <div className={styles.chartCardHeader}>
            <div>
              <span className={styles.chartLabel}>GENDER PARITY</span>
              <h4 className={styles.chartTitle}>Female enrollment by district</h4>
            </div>
          </div>
          <div className={styles.paritySubKicker}>
            State average: <strong>48.6%</strong>
          </div>

          <div className={styles.genderParityContainer}>
            {/* The vertical benchmark line at 48.6% */}
            <div className={styles.parityBenchmarkLine} style={{ left: '48.6%' }} />

            {DISTRICT_PARITY.map((item) => (
              <div key={item.district} className={styles.parityRow}>
                <div className={styles.parityLabelCol}>
                  <span className={styles.parityDistrictName}>{item.district}</span>
                </div>
                <div className={styles.parityBarCol}>
                  <div className={styles.parityBarBg}>
                    <div
                      className={styles.parityBarFillPink}
                      style={{ width: `${item.value}%` }}
                    />
                  </div>
                </div>
                <div className={styles.parityValueCol}>
                  <span className={styles.parityPctText}>{item.value}%</span>
                  <span
                    className={styles.parityDeltaIndicator}
                    style={{ color: item.color }}
                  >
                    {item.status === 'ABOVE' ? '▲ ABOVE' : '▼ BELOW'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className={styles.parityFooterLegend}>
            <div className={styles.parityLegItem}>
              <span className={styles.pinkPillDot} />
              <span>Female ratio</span>
            </div>
            <div className={styles.parityLegDivider}>|</div>
            <div className={styles.parityLegItem}>
              <span className={styles.avgLineDot} />
              <span>State avg (48.6%)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentsTab;
