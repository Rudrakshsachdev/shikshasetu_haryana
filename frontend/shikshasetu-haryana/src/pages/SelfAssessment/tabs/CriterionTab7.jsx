import React from "react";
import styles from "../SelfAssessmentForm.module.css";

const CriterionTab7 = ({ data, onChange, readOnly }) => {
  const handleChange = (key, value) => {
    onChange({ ...data, [key]: value });
  };

  const handleObjChange = (key, subKey, value) => {
    const obj = data[key] || {};
    onChange({ ...data, [key]: { ...obj, [subKey]: value } });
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
              <th style={{ width: "45%" }}>Description</th>
              <th>Data Input</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className={styles.textCenter}>48</td>
              <td>
                <div>Does the Institution have initiated the Gender Audit and measures for the promotion of gender equity during last three years?</div>
                <span className={styles.fieldHelpText}>Verify initiation of annual gender audit reports, self-defense classes, counseling rooms, and equity programs.</span>
              </td>
              <td>{render5YearSelect("c48")}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>49</td>
              <td>
                <div>Does the Institution have facilities and initiatives for: 1. Alternate sources of energy and energy conservation measures 2. Management of various types of degradable and non-degradable waste 3. Water conservation 4. Green campus initiatives 5. Disabled-friendly, barrier free environment</div>
                <span className={styles.fieldHelpText}>Identify active solar grid setups, rain water harvesting tanks, LED lighting installations, or wheelchair ramps on campus.</span>
              </td>
              <td>{render5YearSelect("c49")}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>50</td>
              <td>
                <div>Does the Quality audits on environment and energy regularly undertaken by the Institution through: 1. Green audit / Environment audit 2. Energy audit 3. Clean and green campus initiatives 4. Beyond the campus environmental promotion and sustainability activities</div>
                <span className={styles.fieldHelpText}>Select 'Yes' if certified third-party green, energy, or environmental audits have been conducted with official certificates.</span>
              </td>
              <td>{render5YearSelect("c50")}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CriterionTab7;
