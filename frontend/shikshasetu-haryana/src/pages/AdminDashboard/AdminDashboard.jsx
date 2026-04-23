import React, { useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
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
  adminSummary,
  collegesTable,
  collegeComparisonData,
  filterOptions,
  growthTrendsData,
} from "../../data/dashboardData";
import styles from "./AdminDashboard.module.css";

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
              <Bar dataKey="students" fill="#c8102e" radius={[5, 5, 0, 0]} />
              <Bar dataKey="faculty" fill="#111827" radius={[5, 5, 0, 0]} />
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
                stroke="#c8102e"
                strokeWidth={3}
                dot={{ r: 3 }}
              />
              <Line
                yAxisId="right"
                dataKey="students"
                stroke="#1f2937"
                strokeWidth={3}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>
    </DashboardLayout>
  );
};

export default AdminDashboard;
