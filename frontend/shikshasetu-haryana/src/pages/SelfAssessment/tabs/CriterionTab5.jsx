import React from "react";
import styles from "../SelfAssessmentForm.module.css";

const CriterionTab5 = ({ data, onChange, readOnly }) => {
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

  const render3YearSelect = (criterion) => (
    <div className={styles.row}>
      {[3, 4, 5].map(y => (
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
      <h2 className={styles.tabTitle}>CRITERION 5 — Student Support and Progression</h2>
      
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
              <td className={styles.textCenter}>31</td>
              <td>
                <div>Percentage of students benefited by scholarships and freeships provided by Government, Non-Government agencies and Philanthropists during last three years</div>
                <span className={styles.fieldHelpText}>Provide percentage values of student beneficiaries. Cross-verify with records on the State Scholarship Portal.</span>
              </td>
              <td>{render2YearInput("c31", true)}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>32</td>
              <td>
                <div>Percentage of students benefitted by guidance offered by Training and Placement Cell and placed during last three years</div>
                <span className={styles.fieldHelpText}>Calculate based on total final-year student count. Keep placement offer letters and T&P cell reports ready for audit.</span>
              </td>
              <td>{render2YearInput("c32")}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>33</td>
              <td>
                <div>Percentage of students progressing to higher education during last three years</div>
                <span className={styles.fieldHelpText}>Report progression based on official admission letters for PG, B.Ed, or research programs of graduating students.</span>
              </td>
              <td>{render2YearInput("c33")}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>34</td>
              <td>
                <div>Is there a registered Alumni Association that contributes to the development of the institution through financial and/or other support services</div>
                <span className={styles.fieldHelpText}>Select 'Yes' if the Alumni Association is registered under the Societies Registration Act, with audit statements.</span>
              </td>
              <td>{render5YearSelect("c34")}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>35</td>
              <td>
                <div>Percentage of students benefitted by guidance for competitive examinations and career counselling offered by the Institution during last three years</div>
                <span className={styles.fieldHelpText}>Include participants in specialized coaching classes, civil services preparation, and placement bootcamp activities.</span>
              </td>
              <td>{render3YearInput("c35")}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>36</td>
              <td>
                <div>Percentage of students qualifying in state/national/international level examinations during last three years</div>
                <span className={styles.fieldHelpText}>Count students qualifying in NET, GATE, UPSC, HPSC, or other equivalent state-level recruitment exams.</span>
              </td>
              <td>{render5YearInput("c36", true)}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>37</td>
              <td>
                <div>Number of awards/medals for outstanding performance in sports/cultural activities at University/state/national/international level during last three years</div>
                <span className={styles.fieldHelpText}>Count only individual or team awards won at university level or higher. Exclude internal inter-college level awards.</span>
              </td>
              <td>
                <div style={{ marginBottom: "10px" }}>
                  {render3YearInput("c37")}
                </div>
                <div>
                  <small>Note</small>
                  <textarea 
                    value={data.c37?.note || ""} 
                    onChange={(e) => handleObjChange("c37", "note", e.target.value)} 
                    disabled={readOnly}
                    className={styles.textarea}
                    placeholder="e.g. 78 / Participation in AIIU"
                  />
                </div>
              </td>
            </tr>
            <tr>
              <td className={styles.textCenter}>38</td>
              <td>
                <div>Average number of sports and cultural programs in which students participated during last three years</div>
                <span className={styles.fieldHelpText}>Include participants in annual sports meets, youth festivals, and external cultural representations.</span>
              </td>
              <td>{render3YearInput("c38")}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>39</td>
              <td>
                <div>Has the Institution notified all statutory committees like student grievance/anti-ragging/sexual harassment committees etc. on website/Notice Boards</div>
                <span className={styles.fieldHelpText}>Select 'Yes' only if the committee compositions, contact numbers, and grievance forms are prominently displayed on the homepage.</span>
              </td>
              <td>{render3YearSelect("c39")}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CriterionTab5;
