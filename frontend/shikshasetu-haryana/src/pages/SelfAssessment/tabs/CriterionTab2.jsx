import React from "react";
import styles from "../SelfAssessmentForm.module.css";

const CriterionTab2 = ({ data, onChange, readOnly, scores }) => {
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

  const render3YearInput = (criterion, placeholder = "", isText = false) => (
    <div className={styles.row}>
      {[3, 4, 5].map(y => (
        <div key={y}>
          <small>Year {y}</small>
          <input 
            type={isText ? "text" : "number"} 
            value={data[criterion]?.[`y${y}`] || ""} 
            onChange={(e) => handleObjChange(criterion, `y${y}`, e.target.value)} 
            disabled={readOnly}
            className={styles.tableInput}
            placeholder={placeholder}
          />
        </div>
      ))}
    </div>
  );

  return (
    <div className={styles.tabContent}>
      <h2 className={styles.tabTitle}>CRITERION 2 — Teaching-Learning and Evaluation</h2>
      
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
              <td className={styles.textCenter}>5</td>
              <td>
                <div>Percentage of students completed internships (For last 3 Academic Sessions)</div>
                <span className={styles.fieldHelpText}>Include internships, field projects, and industrial visits completed by students.</span>
              </td>
              <td>
                <span className={styles.benchmarkTarget}>&ge; 35% (latest year)</span>
              </td>
              <td>{render3YearInput("c5", "%", true)}</td>
              <td className={styles.textCenter}>
                {renderScoreBadge(scores?.metricScores?.["1.3.2"])}
              </td>
            </tr>
            <tr>
              <td className={styles.textCenter}>6</td>
              <td>
                <div>Enrolment percentage of last three Academic Sessions</div>
                <span className={styles.fieldHelpText}>Compute percentage as: (Total admitted / Total sanctioned strength) * 100.</span>
              </td>
              <td>
                <span className={styles.benchmarkTarget}>&ge; 80% average</span>
              </td>
              <td>{render3YearInput("c6", "%", true)}</td>
              <td className={styles.textCenter}>
                {renderScoreBadge(scores?.metricScores?.["2.1.1"])}
              </td>
            </tr>
            <tr>
              <td className={styles.textCenter}>7</td>
              <td>
                <div>Percentage of seats filled against seats reserved for various categories (SC, ST, OBC etc.) during last three years</div>
                <span className={styles.fieldHelpText}>Compare admitted students in reserved categories against the maximum state reservation quota allocations.</span>
              </td>
              <td>
                <span className={styles.benchmarkTarget}>&ge; 80% average</span>
              </td>
              <td>{render3YearInput("c7", "%", true)}</td>
              <td className={styles.textCenter}>
                {renderScoreBadge(scores?.metricScores?.["2.1.2"])}
              </td>
            </tr>
            <tr>
              <td className={styles.textCenter}>8</td>
              <td>
                <div>Student – Full time Teacher Ratio (Data for the latest completed academic year)</div>
                <span className={styles.fieldHelpText}>E.g., 20:1. Compute ratio using total enrolled students divided by full-time equivalent teachers.</span>
              </td>
              <td>
                <span className={styles.benchmarkTarget}>&lt; 20:1 ratio</span>
              </td>
              <td>{render3YearInput("c8", "Ratio", true)}</td>
              <td className={styles.textCenter}>
                {renderScoreBadge(scores?.metricScores?.["2.2.1"])}
              </td>
            </tr>
            <tr>
              <td className={styles.textCenter}>9</td>
              <td>
                <div>Number of courses offered via national platforms such as SWAYAM, DIKSHA, and other e-learning tools</div>
                <span className={styles.fieldHelpText}>Count official online platform courses integrated into current credit curriculums.</span>
              </td>
              <td>
                <span className={styles.benchmarkTarget}>N/A</span>
              </td>
              <td>
                <div className={styles.row}>
                  {[1, 2, 3, 4, 5].map(y => (
                    <div key={y}>
                      <small>Year {y}</small>
                      <input 
                        type="number" 
                        value={data.c9?.[`y${y}`] || ""} 
                        onChange={(e) => handleObjChange("c9", `y${y}`, e.target.value)} 
                        disabled={readOnly}
                        className={styles.tableInput}
                      />
                    </div>
                  ))}
                </div>
              </td>
              <td className={styles.textCenter}>
                <span className={styles.scoreBadge} style={{ background: '#f1f5f9', color: '#64748b' }}>—</span>
              </td>
            </tr>
            <tr>
              <td className={styles.textCenter}>10</td>
              <td>
                <div>Percentage of full-time teachers against sanctioned posts during the last three years</div>
                <span className={styles.fieldHelpText}>Formula: (Total active full-time teachers / Total government sanctioned posts) * 100.</span>
              </td>
              <td>
                <span className={styles.benchmarkTarget}>&ge; 75% average</span>
              </td>
              <td>{render3YearInput("c10", "%", true)}</td>
              <td className={styles.textCenter}>
                {renderScoreBadge(scores?.metricScores?.["2.4.1"])}
              </td>
            </tr>
            <tr>
              <td className={styles.textCenter}>11</td>
              <td>
                <div>Percentage of full time teachers with NET/SET/SLET/Ph.D./D.Sc./D.Litt. during last three years</div>
                <span className={styles.fieldHelpText}>Enter percentage of teaching staff holding recognized state or national eligibility doctorates.</span>
              </td>
              <td>
                <span className={styles.benchmarkTarget}>&ge; 75% average</span>
              </td>
              <td>{render3YearInput("c11", "%", true)}</td>
              <td className={styles.textCenter}>
                {renderScoreBadge(scores?.metricScores?.["2.4.2"])}
              </td>
            </tr>
            <tr>
              <td className={styles.textCenter}>12</td>
              <td>
                <div>Have Programme Outcomes (POs) and Course Outcomes (COs) for all Programmes offered by the institution been stated and displayed</div>
                <span className={styles.fieldHelpText}>Indicate if your syllabi outcomes are publicly visible on the college website homepage or notice boards.</span>
              </td>
              <td>
                <span className={styles.benchmarkTarget}>N/A</span>
              </td>
              <td>
                <select 
                  value={data.c12 || ""} 
                  onChange={(e) => handleChange("c12", e.target.value)}
                  disabled={readOnly}
                  className={styles.tableSelect}
                >
                  <option value="">Select...</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </td>
              <td className={styles.textCenter}>
                <span className={styles.scoreBadge} style={{ background: '#f1f5f9', color: '#64748b' }}>—</span>
              </td>
            </tr>
            <tr>
              <td className={styles.textCenter}>13</td>
              <td>
                <div>Does the institution have a mechanism to evaluate attainment of POs and COs?</div>
                <span className={styles.fieldHelpText}>Select 'Yes' if you have established an IQAC assessment rubric to audit student terminal performance.</span>
              </td>
              <td>
                <span className={styles.benchmarkTarget}>N/A</span>
              </td>
              <td>
                <select 
                  value={data.c13 || ""} 
                  onChange={(e) => handleChange("c13", e.target.value)}
                  disabled={readOnly}
                  className={styles.tableSelect}
                >
                  <option value="">Select...</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </td>
              <td className={styles.textCenter}>
                <span className={styles.scoreBadge} style={{ background: '#f1f5f9', color: '#64748b' }}>—</span>
              </td>
            </tr>
            <tr>
              <td className={styles.textCenter}>14</td>
              <td>
                <div>Pass percentage of Students during last three years</div>
                <span className={styles.fieldHelpText}>Report: (Number of final year students passed / Number of final year students appeared) * 100.</span>
              </td>
              <td>
                <span className={styles.benchmarkTarget}>&ge; 90% average</span>
              </td>
              <td>{render3YearInput("c14", "%", true)}</td>
              <td className={styles.textCenter}>
                {renderScoreBadge(scores?.metricScores?.["2.6.3"])}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CriterionTab2;
