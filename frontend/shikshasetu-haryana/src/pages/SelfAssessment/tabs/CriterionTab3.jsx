import React from "react";
import styles from "../SelfAssessmentForm.module.css";

const CriterionTab3 = ({ data, onChange, readOnly }) => {
  const handleChange = (key, value) => {
    onChange({ ...data, [key]: value });
  };

  const handleObjChange = (key, subKey, value) => {
    const obj = data[key] || {};
    onChange({ ...data, [key]: { ...obj, [subKey]: value } });
  };

  const render5YearInput = (criterion, isText = false) => (
    <div className={styles.row}>
      {[1, 2, 3, 4, 5].map(y => (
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

  return (
    <div className={styles.tabContent}>
      <h2 className={styles.tabTitle}>CRITERION 3 — Research Innovation and Extension</h2>
      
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
              <td className={styles.textCenter}>15</td>
              <td>
                <div>Grants received from Government and non-governmental agencies for research projects/endowments in the institution during last three years (INR in Lakhs)</div>
                <span className={styles.fieldHelpText}>State total grant funding received for research initiatives. Exclude general administrative development funds.</span>
              </td>
              <td>{render5YearInput("c15", true)}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>16</td>
              <td>
                <div>Does the Institute have an established IPR cell/Incubation centre</div>
                <span className={styles.fieldHelpText}>Specify if active Intellectual Property Rights (IPR) assistance or startup incubators are operating.</span>
              </td>
              <td>
                <input 
                  type="text" 
                  value={data.c16 || ""} 
                  onChange={(e) => handleChange("c16", e.target.value)} 
                  disabled={readOnly}
                  className={styles.tableInput}
                  placeholder="e.g. Yes-IPR"
                />
              </td>
            </tr>
            <tr>
              <td className={styles.textCenter}>17</td>
              <td>
                <div>Number of workshops/seminars/conferences including on Research Methodology, Intellectual Property Rights (IPR) and entrepreneurship conducted during the last three years</div>
                <span className={styles.fieldHelpText}>Count academic conferences or seminars organized explicitly for research training or startup promotion.</span>
              </td>
              <td>{render5YearInput("c17")}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>18</td>
              <td>
                <div>Number of research papers published per teacher in indexed Journals during the last three years</div>
                <span className={styles.fieldHelpText}>Formula: Total papers published in UGC-CARE or Scopus / Total number of full-time teachers.</span>
              </td>
              <td>{render3YearInput("c18")}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>19</td>
              <td>
                <div>Number of IPR filed/sanctioned during last three years</div>
                <span className={styles.fieldHelpText}>Count legal patents, design registrations, or copyrights filed under the institution's official title.</span>
              </td>
              <td>{render5YearInput("c19", true)}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>20</td>
              <td>
                <div>Number of books and chapters in edited volumes/books published and papers published in national/international conference proceedings per teacher during last three years</div>
                <span className={styles.fieldHelpText}>Count published book chapters or academic proceeding indices officially registered with ISBN numbers.</span>
              </td>
              <td>{render3YearInput("c20")}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>21</td>
              <td>
                <div>Number of Start-Up/Company Registration by Students of the institution in last three years</div>
                <span className={styles.fieldHelpText}>Count valid company registrations or MSME certifications founded by active students or immediate alumni.</span>
              </td>
              <td>{render5YearInput("c21")}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>22</td>
              <td>
                <div>List of Extension activities in the neighborhood community during last three years</div>
                <span className={styles.fieldHelpText}>Upload activity reports and student participant rosters for NCC/NSS local outreach camps.</span>
              </td>
              <td>
                <div style={{ display: "flex", gap: "10px" }}>
                  <button type="button" className={styles.addBtn} disabled={true}>
                    Upload NCC List
                  </button>
                  <button type="button" className={styles.addBtn} disabled={true}>
                    Upload NSS List
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CriterionTab3;
