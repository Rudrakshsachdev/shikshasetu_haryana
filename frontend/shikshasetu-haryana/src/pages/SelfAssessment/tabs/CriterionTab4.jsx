import React from "react";
import styles from "../SelfAssessmentForm.module.css";

const CriterionTab4 = ({ data, onChange, readOnly }) => {
  const handleChange = (key, value) => {
    onChange({ ...data, [key]: value });
  };

  const handleObjChange = (key, subKey, value) => {
    const obj = data[key] || {};
    onChange({ ...data, [key]: { ...obj, [subKey]: value } });
  };

  const render3YearInput = (criterion, isText = false) => (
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
          />
        </div>
      ))}
    </div>
  );

  const render2YearInput = (criterion, isText = false) => (
    <div className={styles.row}>
      {[4, 5].map(y => (
        <div key={y}>
          <small>Year {y}</small>
          <input 
            type={isText ? "text" : "number"} 
            value={data[criterion]?.[`y${y}`] || ""} 
            onChange={(e) => handleObjChange(criterion, `y${y}`, e.target.value)} 
            disabled={readOnly}
            className={styles.tableInput}
          />
        </div>
      ))}
    </div>
  );

  return (
    <div className={styles.tabContent}>
      <h2 className={styles.tabTitle}>CRITERION 4 — Infrastructure and Learning Resources</h2>
      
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
              <td className={styles.textCenter} rowSpan={2}>23</td>
              <td rowSpan={2}>Number of extension and outreach programs conducted through NSS/NCC etc. during last three years</td>
              <td>
                <div style={{ marginBottom: "10px" }}>
                  <strong>NCC:</strong>
                  {render3YearInput("c23_ncc")}
                </div>
              </td>
            </tr>
            <tr>
              <td>
                <div>
                  <strong>NSS:</strong>
                  {render3YearInput("c23_nss")}
                </div>
              </td>
            </tr>
            <tr>
              <td className={styles.textCenter}>24</td>
              <td>Number of MoUs, collaborations/linkages for Faculty exchange, Student exchange, Internship etc. during last three years</td>
              <td>{render3YearInput("c24")}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>25</td>
              <td>Provide list of available infrastructure and other facilities for teaching-learning and facilities for Cultural and sports activities</td>
              <td>{render3YearInput("c25")}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>26</td>
              <td>Percentage of expenditure, excluding salary, for infrastructure augmentation during last three years (INR in Lakhs)</td>
              <td>{render3YearInput("c26", true)}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>27</td>
              <td>Percentage of expenditure, excluding salary, for Laboratory/Machines during last three years (INR in Lakhs)</td>
              <td>{render3YearInput("c27", true)}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>28</td>
              <td>Number of books, subscriptions to e-resources and journals in library</td>
              <td>
                <div style={{ marginBottom: "10px" }}>
                  {render3YearInput("c28")}
                </div>
                <div>
                  <small>Note</small>
                  <textarea 
                    value={data.c28?.note || ""} 
                    onChange={(e) => handleObjChange("c28", "note", e.target.value)} 
                    disabled={readOnly}
                    className={styles.textarea}
                    placeholder="e.g. National Digital Library of India free subscription"
                  />
                </div>
              </td>
            </tr>
            <tr>
              <td className={styles.textCenter}>29</td>
              <td>Bandwidth of Internet Lease line available in institute and Student–Computer ratio</td>
              <td>{render2YearInput("c29", true)}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>30</td>
              <td>Percentage of expenditure incurred on maintenance of infrastructure excluding salary during last three years (INR in Lakhs)</td>
              <td>{render2YearInput("c30", true)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CriterionTab4;
