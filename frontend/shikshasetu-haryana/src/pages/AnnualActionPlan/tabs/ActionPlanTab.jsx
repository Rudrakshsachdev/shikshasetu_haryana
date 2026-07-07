import React from "react";
import styles from "../AnnualActionPlanForm.module.css";

const ActionPlanTab = ({ title, subtitle, criteria, data, onChange, readOnly, evaluate, benchmarks = {} }) => {
  const handleObjChange = (key, subKey, value) => {
    const obj = data[key] || {};
    onChange({ ...data, [key]: { ...obj, [subKey]: value } });
  };

  const renderCriteriaInputs = (criterionNum) => {
    const key = `c${criterionNum}`;
    const benchmark = benchmarks[criterionNum];
    const fields = [
      { subKey: "baseline", label: "Baseline" },
      { subKey: "yr1", label: "Year 1 (Mar 2027)" },
      { subKey: "yr2", label: "Year 2 (Mar 2028)" },
      { subKey: "yr3", label: "Year 3 (Mar 2029)" },
    ];

    return (
      <div className={styles.row}>
        {fields.map(({ subKey, label }) => {
          const val = data[key]?.[subKey] || "";
          const color = benchmark ? evaluate(val, benchmark.value, benchmark.type) : "empty";
          const colorClass = 
            color === "green" ? styles.inputGreen :
            color === "red" ? styles.inputRed :
            styles.inputEmpty;

          return (
            <div key={subKey} style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <small style={{ fontSize: "11px", color: "#64748b", fontWeight: "600" }}>{label}</small>
              <input
                type="number"
                value={val}
                onChange={(e) => handleObjChange(key, subKey, e.target.value)}
                disabled={readOnly}
                className={`${styles.tableInput} ${colorClass}`}
                style={{ width: "100%", minWidth: "80px" }}
                name={`criteria_data.${key}.${subKey}`}
              />
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className={styles.tabContent}>
      <h2 className={styles.tabTitle}>{title}</h2>
      {subtitle && <p className={styles.tabSubtitle}>{subtitle}</p>}
      
      <div className={styles.tableContainer}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th style={{ width: "5%" }} className={styles.textCenter}>S.No.</th>
              <th style={{ width: "45%" }}>Description</th>
              <th style={{ width: "50%" }}>Data Input</th>
            </tr>
          </thead>
          <tbody>
            {criteria.map((cNum) => {
              const benchmark = benchmarks[cNum];
              const label = benchmark?.label || `Criterion ${cNum}`;
              const helperText = benchmark?.helper_text || "";
              const display = benchmark?.display || "";

              return (
                <tr key={cNum}>
                  <td className={styles.textCenter} style={{ fontWeight: "700" }}>{cNum}</td>
                  <td>
                    <div style={{ fontWeight: "600", fontSize: "0.95rem", color: "#1e293b" }}>{label}</div>
                    {helperText && <span className={styles.fieldHelpText}>{helperText}</span>}
                    {display && (
                      <span className={styles.benchmarkTag}>
                        Benchmark: {display}
                      </span>
                    )}
                  </td>
                  <td>{renderCriteriaInputs(cNum)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ActionPlanTab;
