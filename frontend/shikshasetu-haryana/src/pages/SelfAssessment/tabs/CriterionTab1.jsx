import React from "react";
import styles from "../SelfAssessmentForm.module.css";

const CriterionTab1 = ({ data, onChange, readOnly }) => {
  const handleChange = (key, value) => {
    onChange({ ...data, [key]: value });
  };

  const handleObjChange = (key, subKey, value) => {
    const obj = data[key] || {};
    onChange({ ...data, [key]: { ...obj, [subKey]: value } });
  };

  return (
    <div className={styles.tabContent}>
      <h2 className={styles.tabTitle}>CRITERION 1 — Curricular and NEP Aspects</h2>
      
      <div className={styles.tableContainer}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th style={{ width: "5%" }}>S.No.</th>
              <th style={{ width: "45%" }}>Description</th>
              <th>Data Input</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className={styles.textCenter}>1</td>
              <td>% of UG and PG Programmes aligned as per Credit and Curriculum Framework of UGC</td>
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
            </tr>
            <tr>
              <td className={styles.textCenter}>2</td>
              <td>Number of Add-on/Certificate/Value added programs offered where students benefitted during last three years</td>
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
            </tr>
            <tr>
              <td className={styles.textCenter}>3</td>
              <td>Percentage of students enrolled in Certificate/Add-on/Value added programs as against total number of students during last three years</td>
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
            </tr>
            <tr>
              <td className={styles.textCenter}>4</td>
              <td>List of Ability Enhancement/Value added/Skill Enhancement Courses being offered by the Institute</td>
              <td>
                <button type="button" className={styles.addBtn} disabled={true}>
                  Upload in Document Module
                </button>
                {data.c4 && <small className={styles.success}>Uploaded</small>}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CriterionTab1;
