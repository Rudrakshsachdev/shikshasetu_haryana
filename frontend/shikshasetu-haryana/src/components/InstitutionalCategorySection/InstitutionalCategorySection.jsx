import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { Info } from "lucide-react";
import styles from "./InstitutionalCategorySection.module.css";

const data = [
  { name: "Government", value: 68, color: "#2563eb" },
  { name: "Government-Aided", value: 32, color: "#10b981" },
  { name: "Private", value: 15, color: "#f59e0b" },
  { name: "Autonomous", value: 5, color: "#8b5cf6" },
];

const totalValue = data.reduce((sum, item) => sum + item.value, 0);

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const item = payload[0];
    const percentage = ((item.value / totalValue) * 100).toFixed(1);
    return (
      <div className={styles.customTooltip}>
        <p className={styles.tooltipName} style={{ color: item.payload.color }}>
          {item.name}
        </p>
        <p className={styles.tooltipValue}>
          <strong>{item.value}</strong> Colleges ({percentage}%)
        </p>
      </div>
    );
  }
  return null;
};

const InstitutionalCategorySection = () => {
  return (
    <section className={styles.categorySection}>
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.titleArea}>
              <h2 className={styles.title}>Institutional Category & Type Distribution</h2>
              <p className={styles.subtitle}>
                Overview of colleges participating in the Model Sanskriti scheme by management category.
              </p>
            </div>
            <div className={styles.infoBadge}>
              <Info size={16} /> Inclusive Scheme
            </div>
          </div>

          <div className={styles.contentGrid}>
            {/* Chart Column */}
            <div className={styles.chartCol}>
              <div className={styles.chartContainer}>
                <ResponsiveContainer width="100%" height={320}>
                  <PieChart>
                    <Pie
                      data={data}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={110}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      verticalAlign="bottom"
                      height={40}
                      iconType="circle"
                      iconSize={10}
                      className={styles.legendWrapper}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Centered text in donut */}
                <div className={styles.centerText}>
                  <span className={styles.centerCount}>{totalValue}</span>
                  <span className={styles.centerLabel}>Total Colleges</span>
                </div>
              </div>
            </div>

            {/* Statistics Detail Column */}
            <div className={styles.statsCol}>
              <h3 className={styles.statsTitle}>Participation Breakdown</h3>
              <div className={styles.statsList}>
                {data.map((item, idx) => {
                  const pct = ((item.value / totalValue) * 100).toFixed(1);
                  return (
                    <div key={idx} className={styles.statRow}>
                      <div className={styles.statLabelGroup}>
                        <span
                          className={styles.colorIndicator}
                          style={{ backgroundColor: item.color }}
                        />
                        <span className={styles.typeName}>{item.name}</span>
                      </div>
                      <div className={styles.statValueGroup}>
                        <span className={styles.typeCount}>{item.value}</span>
                        <span className={styles.typePct}>{pct}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className={styles.disclaimer}>
                * Based on the official database records verified by DHE Haryana.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default InstitutionalCategorySection;
