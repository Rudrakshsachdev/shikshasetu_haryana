import React, { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Cell,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Bar,
  BarChart,
} from "recharts";
import DashboardLayout from "../../layouts/DashboardLayout";
import ChartCard from "../../components/dashboard/ChartCard/ChartCard";
import SummaryCard from "../../components/dashboard/SummaryCard/SummaryCard";
import DataTable from "../../components/dashboard/DataTable/DataTable";
import {
  adminSidebarItems,
  adminInsights,
  adminMonthlyReportsData,
  adminSummary,
  adminStatusDistribution,
  collegesTable,
  collegeComparisonData,
  districtPerformanceData,
  filterOptions,
  growthTrendsData,
} from "../../data/dashboardData";
import styles from "./AdminDashboard.module.css";

const STATUS_COLORS = ["#f47920", "#0d1b2a", "#9ca3af"];

const columns = [
  { key: "name", label: "Name" },
  { key: "students", label: "Students" },
  { key: "programs", label: "Programs" },
  { key: "status", label: "Status" },
];

const AdminDashboard = () => {
  const [filters, setFilters] = useState({
    studentStrength: "",
    programs: "",
    accreditation: "",
  });

  const filteredRows = useMemo(() => {
    return collegesTable.filter((row) => {
      const byStrength =
        !filters.studentStrength ||
        (filters.studentStrength === "Under 3000" && row.students < 3000) ||
        (filters.studentStrength === "3000-5000" &&
          row.students >= 3000 &&
          row.students <= 5000) ||
        (filters.studentStrength === "Above 5000" && row.students > 5000);

      const byPrograms =
        !filters.programs ||
        (filters.programs === "Below 15" && row.programs < 15) ||
        (filters.programs === "15-20" &&
          row.programs >= 15 &&
          row.programs <= 20) ||
        (filters.programs === "Above 20" && row.programs > 20);

      const byAccreditation =
        !filters.accreditation ||
        ["A++", "A+", "A", "B++"].includes(filters.accreditation);

      return byStrength && byPrograms && byAccreditation;
    });
  }, [filters]);

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <DashboardLayout
      sidebarItems={adminSidebarItems}
      sidebarTitle="Admin Command"
      topbarTitle="Directorate Admin"
      topbarMode="admin"
    >
      <section className={styles.pageHeaderCard}>
        <div>
          <p className={styles.pageKicker}>State Compliance Control Room</p>
          <h2>Higher Education Institutional Performance Dashboard</h2>
          <p>
            Unified oversight for compliance, reporting discipline, and
            district-level progress.
          </p>
        </div>
        <div className={styles.headerMetrics}>
          <span className={styles.metricChip}>Cycle: Q2 2026</span>
          <span className={styles.metricChip}>Last Updated: 09:40 AM</span>
          <span className={`${styles.metricChip} ${styles.metricChipAccent}`}>
            Compliance Watch Active
          </span>
        </div>
      </section>

      <section className={styles.summaryGrid}>
        {adminSummary.map((card) => (
          <SummaryCard key={card.title} {...card} />
        ))}
      </section>

      <section className={styles.contentGrid}>
        <div className={styles.tableSection}>
          <div className={styles.sectionHeader}>
            <h2>College Performance Registry</h2>
            <p>Consolidated institutional metrics for compliance eligibility</p>
          </div>
          <DataTable columns={columns} rows={filteredRows} />
        </div>

        <aside className={styles.filterPanel}>
          <h3>Filters</h3>
          <div className={styles.filterFields}>
            <label>
              Student Strength
              <select
                name="studentStrength"
                value={filters.studentStrength}
                onChange={handleFilterChange}
              >
                <option value="">All</option>
                {filterOptions.studentStrength.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Number of Programs
              <select
                name="programs"
                value={filters.programs}
                onChange={handleFilterChange}
              >
                <option value="">All</option>
                {filterOptions.programs.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Accreditation
              <select
                name="accreditation"
                value={filters.accreditation}
                onChange={handleFilterChange}
              >
                <option value="">All</option>
                {filterOptions.accreditation.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </aside>
      </section>

      <section className={styles.insightGrid}>
        <ChartCard
          title="Compliance Status Mix"
          subtitle="Overall college eligibility split"
        >
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={adminStatusDistribution}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={56}
                outerRadius={92}
                paddingAngle={2}
              >
                {adminStatusDistribution.map((item, index) => (
                  <Cell
                    key={item.name}
                    fill={STATUS_COLORS[index % STATUS_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Monthly Report Processing"
          subtitle="Submitted vs approved reports"
        >
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={adminMonthlyReportsData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey="submitted"
                stroke="#f47920"
                fill="rgba(244, 121, 32, 0.18)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="approved"
                stroke="#0d1b2a"
                fill="rgba(13, 27, 42, 0.14)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <section className={styles.insightPanel}>
          <header className={styles.insightHeader}>
            <h3>Executive Insights</h3>
            <p>Actionable highlights for this cycle</p>
          </header>
          <div className={styles.insightList}>
            {adminInsights.map((item) => (
              <article
                key={item.title}
                className={`${styles.insightItem} ${styles[item.tone]}`}
              >
                <h4>{item.title}</h4>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>
      </section>

      <section className={styles.chartGrid}>
        <ChartCard
          title="Inter-College Comparison"
          subtitle="Students and faculty load overview"
        >
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={collegeComparisonData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="students" fill="#f47920" radius={[5, 5, 0, 0]} />
              <Bar dataKey="faculty" fill="#0d1b2a" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Growth Trends"
          subtitle="State-wide growth across years"
        >
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={growthTrendsData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip />
              <Legend />
              <Line
                yAxisId="left"
                dataKey="colleges"
                stroke="#f47920"
                strokeWidth={3}
                dot={{ r: 3 }}
              />
              <Line
                yAxisId="right"
                dataKey="students"
                stroke="#0d1b2a"
                strokeWidth={3}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="District Compliance Performance"
          subtitle="Composite compliance score by district"
        >
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={districtPerformanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="district" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="score" fill="#0d1b2a" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>
    </DashboardLayout>
  );
};

export default AdminDashboard;
