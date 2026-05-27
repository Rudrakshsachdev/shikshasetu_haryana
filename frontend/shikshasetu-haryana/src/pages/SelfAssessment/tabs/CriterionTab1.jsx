import React from "react";
import styles from "../SelfAssessmentForm.module.css";

const CriterionTab1 = ({ data, onChange, readOnly, scores }) => {
  const handleChange = (key, value) => {
    onChange({ ...data, [key]: value });
  };

  const handleObjChange = (key, subKey, value) => {
    const obj = data[key] || {};
    onChange({ ...data, [key]: { ...obj, [subKey]: value } });
  };

  const renderScoreBadge = (score) => {
    if (score === undefined || score === null) return <span className={`${styles.scoreBadge} ${styles.score_0}`}>—</span>;
    return (
      <span className={`${styles.scoreBadge} ${styles[`score_${score}`]}`} title={`Score: ${score}/4`}>
        {score} / 4
      </span>
    );
  };

  return (
    <div className={styles.tabContent}>
      <h2 className={styles.tabTitle}>CRITERION 1 — Curricular and NEP Aspects</h2>
      
      <div className={styles.tableContainer}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th style={{ width: "5%" }}>S.No.</th>
              <th style={{ width: "35%" }}>Description</th>
              <th style={{ width: "20%" }}>Benchmark Target</th>
              <th style={{ width: "30%" }}>Data Input</th>
              <th style={{ width: "10%" }}>Score</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className={styles.textCenter}>1</td>
              <td>
                <div>% of UG and PG Programmes aligned as per Credit and Curriculum Framework of UGC</div>
                <span className={styles.fieldHelpText}>Calculate based on total active degree programmes conforming to NEP/UGC 2023 credit-based frames.</span>
              </td>
              <td>
                <span className={styles.benchmarkTarget}>N/A</span>
              </td>
              <td>
                <input 
                  type="text" 
                  value={data.c1 || ""} 
                  onChange={(e) => handleChange("c1", e.target.value)} 
                  disabled={readOnly}
                  className={styles.tableInput}
                  placeholder="e.g. 100%"
                />
              </td>
              <td className={styles.textCenter}>
                <span className={styles.scoreBadge} style={{ background: '#f1f5f9', color: '#64748b' }}>—</span>
              </td>
            </tr>
            <tr>
              <td className={styles.textCenter}>2</td>
              <td>
                <div>Number of Add-on/Certificate/Value added programs offered where students benefitted during last three years</div>
                <span className={styles.fieldHelpText}>Report distinct non-degree certification programs conducted. Add a new row for each academic session.</span>
              </td>
              <td>
                <span className={styles.benchmarkTarget}>&ge; 25 programs (last 5 years)</span>
              </td>
              <td>
                <div className={styles.row}>
                  {[1, 2, 3, 4, 5].map(y => (
                    <div key={y}>
                      <small>Year {y}</small>
                      <input 
                        type="number" 
                        value={data.c2?.[`y${y}`] || ""} 
                        onChange={(e) => handleObjChange("c2", `y${y}`, e.target.value)} 
                        disabled={readOnly}
                        className={styles.tableInput}
                      />
                    </div>
                  ))}
                </div>
              </td>
              <td className={styles.textCenter}>
                {renderScoreBadge(scores?.metricScores?.["1.2.1"])}
              </td>
            </tr>
            <tr>
              <td className={styles.textCenter}>3</td>
              <td>
                <div>Percentage of students enrolled in Certificate/Add-on/Value added programs as against total number of students during last three years</div>
                <span className={styles.fieldHelpText}>Calculate as: (Number of students enrolled in value-added programs / Total students enrolled) * 100 for each year.</span>
              </td>
              <td>
                <span className={styles.benchmarkTarget}>&ge; 50% average (last 5 years)</span>
              </td>
              <td>
                <div className={styles.row}>
                  {[1, 2, 3, 4, 5].map(y => (
                    <div key={y}>
                      <small>Year {y} (%)</small>
                      <input 
                        type="text" 
                        value={data.c3?.[`y${y}`] || ""} 
                        onChange={(e) => handleObjChange("c3", `y${y}`, e.target.value)} 
                        disabled={readOnly}
                        className={styles.tableInput}
                      />
                    </div>
                  ))}
                </div>
              </td>
              <td className={styles.textCenter}>
                {renderScoreBadge(scores?.metricScores?.["1.2.2"])}
              </td>
            </tr>
            <tr>
              <td className={styles.textCenter}>4</td>
              <td>
                <div>List of Ability Enhancement/Value added/Skill Enhancement Courses being offered by the Institute</div>
                <span className={styles.fieldHelpText}>Upload your comprehensive course syllabus list under the Supporting Documents module tab.</span>
              </td>
              <td>
                <span className={styles.benchmarkTarget}>N/A</span>
              </td>
              <td>
                <button type="button" className={styles.addBtn} disabled={true}>
                  Upload in Document Module
                </button>
                {data.c4 && <small className={styles.success}>Uploaded</small>}
              </td>
              <td className={styles.textCenter}>
                <span className={styles.scoreBadge} style={{ background: '#f1f5f9', color: '#64748b' }}>—</span>
              </td>
            </tr>
            <tr>
              <td className={styles.textCenter}>4.1</td>
              <td>
                <div>Feedback collected from stakeholders (Metric 1.4.1)</div>
                <span className={styles.fieldHelpText}>Select the level that matches your stakeholder feedback state.</span>
              </td>
              <td>
                <span className={styles.benchmarkTarget}>Level A (Analysed, action taken & hosted)</span>
              </td>
              <td>
                <select
                  value={data.c1_4_1 || ""}
                  onChange={(e) => handleChange("c1_4_1", e.target.value)}
                  disabled={readOnly}
                  className={styles.qualitativeSelect}
                >
                  <option value="">Select option...</option>
                  <option value="A">Level A — Feedback collected, analysed, action taken AND hosted on website</option>
                  <option value="B">Level B — Feedback collected, analysed, action taken</option>
                  <option value="C">Level C — Feedback collected and analysed</option>
                  <option value="D">Level D — Feedback collected from at least 2 stakeholders</option>
                  <option value="E">Level E — Feedback not collected</option>
                </select>
              </td>
              <td className={styles.textCenter}>
                {renderScoreBadge(scores?.metricScores?.["1.4.1"])}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CriterionTab1;

