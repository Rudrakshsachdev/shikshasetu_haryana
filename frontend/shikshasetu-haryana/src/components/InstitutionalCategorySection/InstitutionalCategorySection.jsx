import React, { useState, useEffect } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { Info } from "lucide-react";
import { fetchPublicColleges } from "../../services/api";
import styles from "./InstitutionalCategorySection.module.css";

const InstitutionalCategorySection = () => {
  const [chartData, setChartData] = useState([
    { name: "Government", value: 0, color: "#2563eb" },
    { name: "Government-Aided", value: 0, color: "#10b981" },
    { name: "Private", value: 0, color: "#f59e0b" },
    { name: "Autonomous", value: 0, color: "#8b5cf6" },
  ]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetchPublicColleges();
        const colleges = Array.isArray(response) ? response : (response?.colleges || []);
        let gov = 0;
        let aided = 0;
        let privateColg = 0;
        let auto = 0;

        colleges.forEach((c) => {
          const type = (c.college_type || "").toLowerCase();
          if (type === "government") gov++;
          else if (type === "aided" || type === "government-aided") aided++;
          else if (type === "private") privateColg++;
          else if (type === "autonomous") auto++;
        });

        setChartData([
          { name: "Government", value: gov, color: "#2563eb" },
          { name: "Government-Aided", value: aided, color: "#10b981" },
          { name: "Private", value: privateColg, color: "#f59e0b" },
          { name: "Autonomous", value: auto, color: "#8b5cf6" },
        ]);
      } catch (err) {
        console.error("Failed to load chart data:", err);
      }
    };
    loadData();
  }, []);

  const totalValue = chartData.reduce((sum, item) => sum + item.value, 0);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const item = payload[0];
      const percentage = totalValue > 0 ? ((item.value / totalValue) * 100).toFixed(1) : "0.0";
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
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={110}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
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
                {chartData.map((item, idx) => {
                  const pct = totalValue > 0 ? ((item.value / totalValue) * 100).toFixed(1) : "0.0";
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

