import React from "react";
import styles from "../SelfAssessmentForm.module.css";

const CriterionTab7 = ({ data, onChange, readOnly, scores }) => {
  const handleChange = (key, value) => {
    onChange({ ...data, [key]: value });
  };

  const handleObjChange = (key, subKey, value) => {
    const obj = data[key] || {};
    onChange({ ...data, [key]: { ...obj, [subKey]: value } });
  };

  const handleChecklistChange = (key, optionValue, checked) => {
    const currentStr = data[key] || "";
    let currentList = currentStr.split(",").map(x => x.trim()).filter(Boolean);
    if (checked) {
      if (!currentList.includes(optionValue)) currentList.push(optionValue);
    } else {
      currentList = currentList.filter(x => x !== optionValue);
    }
    onChange({ ...data, [key]: currentList.join(",") });
  };

  const isChecked = (key, optionValue) => {
    const currentStr = data[key] || "";
    return currentStr.split(",").map(x => x.trim()).includes(optionValue);
  };

  const renderScoreBadge = (score) => {
    if (score === undefined || score === null) return <span className={`${styles.scoreBadge} ${styles.score_0}`}>—</span>;
    return (
      <span className={`${styles.scoreBadge} ${styles[`score_${score}`]}`} title={`Score: ${score}/4`}>
        {score} / 4
      </span>
    );
  };

  const render5YearSelect = (criterion) => (
    <div className={styles.row}>
      {[1, 2, 3, 4, 5].map(y => (
        <div key={y}>
          <small>Year {y}</small>
          <select 
            value={data[criterion]?.[`y${y}`] || ""} 
            onChange={(e) => handleObjChange(criterion, `y${y}`, e.target.value)} 
            disabled={readOnly}
            className={styles.tableSelect}
          >
            <option value="">Select...</option>
            <option value="Yes">Yes</option>
            <option value="No">No</option>
          </select>
        </div>
      ))}
    </div>
  );

  return (
    <div className={styles.tabContent}>
      <h2 className={styles.tabTitle}>CRITERION 7 — Institutional Values and Best Practices</h2>
      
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
              <td className={styles.textCenter}>48</td>
              <td>
                <div>Does the Institution have initiated the Gender Audit and measures for the promotion of gender equity during last three years?</div>
                <span className={styles.fieldHelpText}>Verify initiation of annual gender audit reports, self-defense classes, counseling rooms, and equity programs.</span>
              </td>
              <td>
                <span className={styles.benchmarkTarget}>N/A</span>
              </td>
              <td>{render5YearSelect("c48")}</td>
              <td className={styles.textCenter}>
                <span className={styles.scoreBadge} style={{ background: '#f1f5f9', color: '#64748b' }}>—</span>
              </td>
            </tr>
            <tr>
              <td className={styles.textCenter}>49</td>
              <td>
                <div>Does the Institution have facilities and initiatives for: 1. Alternate sources of energy and energy conservation measures 2. Management of various types of degradable and non-degradable waste 3. Water conservation 4. Green campus initiatives 5. Disabled-friendly, barrier free environment</div>
                <span className={styles.fieldHelpText}>Identify active solar grid setups, rain water harvesting tanks, LED lighting installations, or wheelchair ramps on campus.</span>
              </td>
              <td>
                <span className={styles.benchmarkTarget}>N/A</span>
              </td>
              <td>{render5YearSelect("c49")}</td>
              <td className={styles.textCenter}>
                <span className={styles.scoreBadge} style={{ background: '#f1f5f9', color: '#64748b' }}>—</span>
              </td>
            </tr>
            <tr>
              <td className={styles.textCenter}>49.1</td>
              <td>
                <div>Institutional Facilities checklist (Metric 7.1.2)</div>
                <span className={styles.fieldHelpText}>Check all facilities active at your institution during the latest academic year.</span>
              </td>
              <td>
                <span className={styles.benchmarkTarget}>Level A (All 5 active)</span>
              </td>
              <td>
                <div className={styles.qualitativeChecklist}>
                  <label className={styles.checklistOption}>
                    <input 
                      type="checkbox" 
                      checked={isChecked("c7_1_2", "energy")} 
                      onChange={(e) => handleChecklistChange("c7_1_2", "energy", e.target.checked)}
                      disabled={readOnly}
                    />
                    Alternate sources of energy & conservation
                  </label>
                  <label className={styles.checklistOption}>
                    <input 
                      type="checkbox" 
                      checked={isChecked("c7_1_2", "waste")} 
                      onChange={(e) => handleChecklistChange("c7_1_2", "waste", e.target.checked)}
                      disabled={readOnly}
                    />
                    Degradable & non-degradable waste management
                  </label>
                  <label className={styles.checklistOption}>
                    <input 
                      type="checkbox" 
                      checked={isChecked("c7_1_2", "water")} 
                      onChange={(e) => handleChecklistChange("c7_1_2", "water", e.target.checked)}
                      disabled={readOnly}
                    />
                    Water conservation (harvesting, etc.)
                  </label>
                  <label className={styles.checklistOption}>
                    <input 
                      type="checkbox" 
                      checked={isChecked("c7_1_2", "green")} 
                      onChange={(e) => handleChecklistChange("c7_1_2", "green", e.target.checked)}
                      disabled={readOnly}
                    />
                    Green campus initiatives
                  </label>
                  <label className={styles.checklistOption}>
                    <input 
                      type="checkbox" 
                      checked={isChecked("c7_1_2", "disabled")} 
                      onChange={(e) => handleChecklistChange("c7_1_2", "disabled", e.target.checked)}
                      disabled={readOnly}
                    />
                    Disabled-friendly, barrier-free environment
                  </label>
                </div>
              </td>
              <td className={styles.textCenter}>
                {renderScoreBadge(scores?.metricScores?.["7.1.2"])}
              </td>
            </tr>
            <tr>
              <td className={styles.textCenter}>50</td>
              <td>
                <div>Does the Quality audits on environment and energy regularly undertaken by the Institution through: 1. Green audit / Environment audit 2. Energy audit 3. Clean and green campus initiatives 4. Beyond the campus environmental promotion and sustainability activities</div>
                <span className={styles.fieldHelpText}>Select 'Yes' if certified third-party green, energy, or environmental audits have been conducted with official certificates.</span>
              </td>
              <td>
                <span className={styles.benchmarkTarget}>N/A</span>
              </td>
              <td>{render5YearSelect("c50")}</td>
              <td className={styles.textCenter}>
                <span className={styles.scoreBadge} style={{ background: '#f1f5f9', color: '#64748b' }}>—</span>
              </td>
            </tr>
            <tr>
              <td className={styles.textCenter}>50.1</td>
              <td>
                <div>Environmental Quality Audits checklist (Metric 7.1.3)</div>
                <span className={styles.fieldHelpText}>Check all quality audits regularly undertaken by the Institution.</span>
              </td>
              <td>
                <span className={styles.benchmarkTarget}>Level A (All 4 active)</span>
              </td>
              <td>
                <div className={styles.qualitativeChecklist}>
                  <label className={styles.checklistOption}>
                    <input 
                      type="checkbox" 
                      checked={isChecked("c7_1_3", "green_audit")} 
                      onChange={(e) => handleChecklistChange("c7_1_3", "green_audit", e.target.checked)}
                      disabled={readOnly}
                    />
                    Green audit / Environment audit
                  </label>
                  <label className={styles.checklistOption}>
                    <input 
                      type="checkbox" 
                      checked={isChecked("c7_1_3", "energy_audit")} 
                      onChange={(e) => handleChecklistChange("c7_1_3", "energy_audit", e.target.checked)}
                      disabled={readOnly}
                    />
                    Energy audit
                  </label>
                  <label className={styles.checklistOption}>
                    <input 
                      type="checkbox" 
                      checked={isChecked("c7_1_3", "clean_campus")} 
                      onChange={(e) => handleChecklistChange("c7_1_3", "clean_campus", e.target.checked)}
                      disabled={readOnly}
                    />
                    Clean and green campus initiatives
                  </label>
                  <label className={styles.checklistOption}>
                    <input 
                      type="checkbox" 
                      checked={isChecked("c7_1_3", "beyond_campus")} 
                      onChange={(e) => handleChecklistChange("c7_1_3", "beyond_campus", e.target.checked)}
                      disabled={readOnly}
                    />
                    Beyond-campus environmental promotion
                  </label>
                </div>
              </td>
              <td className={styles.textCenter}>
                {renderScoreBadge(scores?.metricScores?.["7.1.3"])}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CriterionTab7;
