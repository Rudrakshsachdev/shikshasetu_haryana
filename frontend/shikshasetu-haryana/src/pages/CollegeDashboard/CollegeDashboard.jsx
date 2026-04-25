import React from "react";
import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import DashboardLayout from "../../layouts/DashboardLayout";
import ChartCard from "../../components/dashboard/ChartCard/ChartCard";
import SummaryCard from "../../components/dashboard/SummaryCard/SummaryCard";
import {
  collegeSidebarItems,
  collegeSummary,
  recentActivity,
  studentCategoryDistribution,
  studentsPerProgram,
} from "../../data/dashboardData";
import styles from "./CollegeDashboard.module.css";

const PIE_COLORS = ["#f47920", "#0d1b2a", "#f59e0b", "#9ca3af"];

const CollegeDashboard = () => {
  return (
    <DashboardLayout
      sidebarItems={collegeSidebarItems}
      sidebarTitle="College Portal"
      topbarTitle="Government College, Karnal"
      topbarMode="college"
    >
      <section className={styles.pageHeaderCard}>
        <div>
          <p className={styles.pageKicker}>Institution Compliance Workspace</p>
          <h2>Academic Reporting and Institutional Overview</h2>
          <p>
            Monitor submissions, enrollment distribution, and operational
            updates in one place.
          </p>
        </div>
        <div className={styles.headerMetrics}>
          <span className={styles.metricChip}>Session: 2025-26</span>
          <span className={styles.metricChip}>Status: In Progress</span>
          <span className={`${styles.metricChip} ${styles.metricChipAccent}`}>
            Submission Window Open
          </span>
        </div>
      </section>

      <section className={styles.summaryGrid}>
        {collegeSummary.map((card) => (
          <SummaryCard key={card.title} {...card} />
        ))}
      </section>

      <section className={styles.chartGrid}>
        <ChartCard
          title="Students Per Program"
          subtitle="Current academic session"
        >
          <ResponsiveContainer width="100%" height={270}>
            <BarChart data={studentsPerProgram}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="students" fill="#f47920" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Student Distribution"
          subtitle="Category-wise breakdown"
        >
          <ResponsiveContainer width="100%" height={270}>
            <PieChart>
              <Pie
                data={studentCategoryDistribution}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={95}
                innerRadius={48}
                paddingAngle={3}
              >
                {studentCategoryDistribution.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={PIE_COLORS[index % PIE_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>

      <section className={styles.activityPanel}>
        <div className={styles.activityHeader}>
          <h2>Recent Activity</h2>
          <p>Latest submission and update timeline</p>
        </div>

        <div className={styles.activityList}>
          {recentActivity.map((activity) => (
            <article key={activity.title} className={styles.activityItem}>
              <div>
                <h3>{activity.title}</h3>
                <p>{activity.detail}</p>
              </div>
              <div className={styles.activityMeta}>
                <span className={styles.badge}>{activity.status}</span>
                <small>{activity.time}</small>
              </div>
            </article>
          ))}
        </div>
      </section>
    </DashboardLayout>
  );
};

export default CollegeDashboard;
