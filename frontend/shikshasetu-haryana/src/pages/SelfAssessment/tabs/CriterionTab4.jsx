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
              <td rowSpan={2}>
                <div>Number of extension and outreach programs conducted through NSS/NCC etc. during last three years</div>
                <span className={styles.fieldHelpText}>Enter the separate year-wise count of official camps conducted by NCC and NSS divisions respectively.</span>
              </td>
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
              <td>
                <div>Number of MoUs, collaborations/linkages for Faculty exchange, Student exchange, Internship etc. during last three years</div>
                <span className={styles.fieldHelpText}>Count active memorandum of understanding agreements and academic linkages established with external bodies.</span>
              </td>
              <td>{render3YearInput("c24")}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>25</td>
              <td>
                <div>Provide list of available infrastructure and other facilities for teaching-learning and facilities for Cultural and sports activities</div>
                <span className={styles.fieldHelpText}>Report Smart classrooms, sports structures, gyms, auditoriums, or seminar halls count.</span>
              </td>
              <td>{render3YearInput("c25")}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>26</td>
              <td>
                <div>Percentage of expenditure, excluding salary, for infrastructure augmentation during last three years (INR in Lakhs)</div>
                <span className={styles.fieldHelpText}>Report annual capital budgets dedicated to construction of physical rooms or campus expansions.</span>
              </td>
              <td>{render3YearInput("c26", true)}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>27</td>
              <td>
                <div>Percentage of expenditure, excluding salary, for Laboratory/Machines during last three years (INR in Lakhs)</div>
                <span className={styles.fieldHelpText}>Enter funds used for purchasing scientific equipments, computers, mechanical devices, or lab tools.</span>
              </td>
              <td>{render3YearInput("c27", true)}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>28</td>
              <td>
                <div>Number of books, subscriptions to e-resources and journals in library</div>
                <span className={styles.fieldHelpText}>Enter total library volumes cataloged. Add details on e-books or digital database accesses in the note.</span>
              </td>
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
              <td>
                <div>Bandwidth of Internet Lease line available in institute and Student–Computer ratio</div>
                <span className={styles.fieldHelpText}>Report active leased line speed (e.g. 100 Mbps) and computer sharing ratio (e.g. 5:1).</span>
              </td>
              <td>{render2YearInput("c29", true)}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>30</td>
              <td>
                <div>Percentage of expenditure incurred on maintenance of infrastructure excluding salary during last three years (INR in Lakhs)</div>
                <span className={styles.fieldHelpText}>State annual operational maintenance and recurring utility repair expenditures (excluding staff salaries).</span>
              </td>
              <td>{render2YearInput("c30", true)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CriterionTab4;
