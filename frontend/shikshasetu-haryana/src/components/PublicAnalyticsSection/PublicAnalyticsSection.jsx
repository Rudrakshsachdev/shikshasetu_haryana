import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Award, Building2, MapPin, CheckCircle2 } from "lucide-react";
import styles from "./PublicAnalyticsSection.module.css";

// Mock data for Haryana districts
const mockDistrictData = [
  { district: "Gurugram", submitted: 18, pending: 4 },
  { district: "Faridabad", submitted: 14, pending: 6 },
  { district: "Ambala", submitted: 12, pending: 3 },
  { district: "Hisar", submitted: 11, pending: 5 },
  { district: "Rohtak", submitted: 10, pending: 4 },
  { district: "Karnal", submitted: 9, pending: 3 },
  { district: "Panchkula", submitted: 8, pending: 2 },
  { district: "Kurukshetra", submitted: 8, pending: 4 },
  { district: "Panipat", submitted: 7, pending: 3 },
  { district: "Sonipat", submitted: 7, pending: 5 },
  { district: "Yamunanagar", submitted: 6, pending: 4 },
  { district: "Bhiwani", submitted: 5, pending: 3 },
];

const PublicAnalyticsSection = () => {
  // Calculate summary metrics
  const totalSubmitted = mockDistrictData.reduce((sum, item) => sum + item.submitted, 0);
  const totalPending = mockDistrictData.reduce((sum, item) => sum + item.pending, 0);
  const totalColleges = totalSubmitted + totalPending;
  const submissionRate = ((totalSubmitted / totalColleges) * 100).toFixed(1);

  return (
    <section className={styles.analyticsSection}>
      <div className={styles.container}>
        <div className={styles.header}>
          <span className={styles.badge}>Live Statistics</span>
          <h2 className={styles.title}>District-wise Participation & Compliance</h2>
          <p className={styles.subtitle}>
            Real-time status of Annual Action Plan submissions and accreditation progress across institutions in Haryana.
          </p>
        </div>

        {/* KPI Cards */}
        <div className={styles.kpiGrid}>
          <div className={styles.kpiCard}>
            <div className={styles.kpiIconWrapper} style={{ backgroundColor: "rgba(59, 130, 246, 0.1)", color: "#3b82f6" }}>
              <Building2 size={24} />
            </div>
            <div className={styles.kpiInfo}>
              <span className={styles.kpiLabel}>Total Colleges</span>
              <span className={styles.kpiValue}>{totalColleges}</span>
            </div>
          </div>

          <div className={styles.kpiCard}>
            <div className={styles.kpiIconWrapper} style={{ backgroundColor: "rgba(16, 185, 129, 0.1)", color: "#10b981" }}>
              <CheckCircle2 size={24} />
            </div>
            <div className={styles.kpiInfo}>
              <span className={styles.kpiLabel}>Plans Submitted</span>
              <span className={styles.kpiValue}>{totalSubmitted}</span>
            </div>
          </div>

          <div className={styles.kpiCard}>
            <div className={styles.kpiIconWrapper} style={{ backgroundColor: "rgba(245, 158, 11, 0.1)", color: "#f59e0b" }}>
              <Award size={24} />
            </div>
            <div className={styles.kpiInfo}>
              <span className={styles.kpiLabel}>Submission Rate</span>
              <span className={styles.kpiValue}>{submissionRate}%</span>
            </div>
          </div>

          <div className={styles.kpiCard}>
            <div className={styles.kpiIconWrapper} style={{ backgroundColor: "rgba(139, 92, 246, 0.1)", color: "#8b5cf6" }}>
              <MapPin size={24} />
            </div>
            <div className={styles.kpiInfo}>
              <span className={styles.kpiLabel}>Active Districts</span>
              <span className={styles.kpiValue}>{mockDistrictData.length}</span>
            </div>
          </div>
        </div>

        {/* Chart Container */}
        <div className={styles.chartWrapper}>
          <h3 className={styles.chartTitle}>College Participation & Plan Submission Status</h3>
          <div className={styles.responsiveContainerWrapper}>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart
                data={mockDistrictData}
                margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis 
                  dataKey="district" 
                  tick={{ fill: '#4a5568', fontSize: 12, fontWeight: 500 }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={{ stroke: '#cbd5e1' }}
                />
                <YAxis 
                  tick={{ fill: '#4a5568', fontSize: 12 }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={{ stroke: '#cbd5e1' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(255, 255, 255, 0.95)",
                    border: "1px solid #e2e8f0",
                    borderRadius: "12px",
                    boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
                  }}
                  cursor={{ fill: 'rgba(0, 0, 0, 0.02)' }}
                />
                <Legend 
                  verticalAlign="top" 
                  height={40}
                  iconType="circle"
                  formatter={(value) => <span className={styles.legendText}>{value === "submitted" ? "Plans Submitted" : "Pending/Draft"}</span>}
                />
                <Bar 
                  dataKey="submitted" 
                  stackId="a" 
                  fill="url(#submittedGrad)" 
                  radius={[0, 0, 0, 0]} 
                />
                <Bar 
                  dataKey="pending" 
                  stackId="a" 
                  fill="url(#pendingGrad)" 
                  radius={[8, 8, 0, 0]} 
                />
                
                {/* Gradients definition */}
                <defs>
                  <linearGradient id="submittedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                  <linearGradient id="pendingGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#d97706" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PublicAnalyticsSection;
