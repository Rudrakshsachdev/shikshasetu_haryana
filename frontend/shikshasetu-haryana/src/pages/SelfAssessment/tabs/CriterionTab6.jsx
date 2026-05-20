import React from "react";
import styles from "../SelfAssessmentForm.module.css";

const CriterionTab6 = ({ data, onChange, readOnly }) => {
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
      <h2 className={styles.tabTitle}>CRITERION 6 — Governance, Leadership and Management</h2>
      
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
              <td className={styles.textCenter}>40</td>
              <td>
                <div>Attach the Vision and Mission Statement of Institute</div>
                <span className={styles.fieldHelpText}>Upload the approved institutional vision and mission statement. Must be officially validated by the governing body.</span>
              </td>
              <td>
                <button type="button" className={styles.addBtn} disabled={true}>
                  Upload in Document Module
                </button>
                {data.c40 && <small className={styles.success}>Uploaded</small>}
              </td>
            </tr>
            <tr>
              <td className={styles.textCenter}>41</td>
              <td>
                <div>Does the institution have an Institutional Development Plan aligned to NEP implementation, sustained institutional growth, decentralization, participation in governance and short/long term Institutional Perspective Plan?</div>
                <span className={styles.fieldHelpText}>Indicate availability of the IDP detailing step-by-step implementation milestones for NEP 2020.</span>
              </td>
              <td>{render3YearSelect("c41")}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>42</td>
              <td>
                <div>Does the Institute implement e-governance in areas of: 1. Administration 2. Finance and Accounts 3. Student Admission and Support 4. Examination</div>
                <span className={styles.fieldHelpText}>Select 'Yes' if enterprise resource planning (ERP) or equivalent state portals are used for administrative/financial workflows.</span>
              </td>
              <td>{render5YearSelect("c42")}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>43</td>
              <td>
                <div>Does the institution have performance appraisal system, effective welfare measures for teaching and non-teaching staff and avenues for career development/progression</div>
                <span className={styles.fieldHelpText}>Ensure documentation regarding annual appraisal formats, staff welfare schemes, and career advancement paths are active.</span>
              </td>
              <td>{render5YearSelect("c43")}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>44</td>
              <td>
                <div>Percentage of teachers provided with financial support to attend conferences/workshops and towards membership fee of professional bodies during last three years</div>
                <span className={styles.fieldHelpText}>Calculate the percentage based on the total teaching staff count who received official institute travel grants/reimbursements.</span>
              </td>
              <td>{render5YearInput("c44", true)}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>45</td>
              <td>
                <div>Percentage of teaching and non-teaching staff participating in Faculty Development Programmes (FDP), professional development/administrative training programs during last three years</div>
                <span className={styles.fieldHelpText}>Provide combined percentage of staff completing at least one approved week-long FDP, orientation, or refresher course.</span>
              </td>
              <td>{render3YearInput("c45", true)}</td>
            </tr>
            <tr>
              <td className={styles.textCenter}>46</td>
              <td>
                <div>Does the Institution have strategies for mobilization and optimal utilization of resources and funds from various sources</div>
                <span className={styles.fieldHelpText}>Confirm institutional strategies for mobilizing research grants, corporate sponsorships, and alumni contributions.</span>
              </td>
              <td>{render5YearSelect("c46")}</td>
            </tr>
            <tr>
              <td className={styles.textCenter} rowSpan={4}>47</td>
              <td>
                <div>Does the Institute have an Internal Quality Assurance Cell (IQAC) for institutionalizing quality assurance strategies: 1. Regular meeting of IQAC; Feedback collected, analysed and used for improvements</div>
                <span className={styles.fieldHelpText}>Provide status of regular IQAC planning sessions, action-taken report logs, and stakeholder feedback reviews.</span>
              </td>
              <td>{render5YearSelect("c47_sub1")}</td>
            </tr>
            <tr>
              <td>
                <div>2. Collaborative quality initiatives with other institutions/membership of international networks</div>
                <span className={styles.fieldHelpText}>Confirm joint seminars, knowledge exchange meets, or faculty development collaborations with sister institutions.</span>
              </td>
              <td>{render5YearSelect("c47_sub2")}</td>
            </tr>
            <tr>
              <td>
                <div>3. Participation in NIRF</div>
                <span className={styles.fieldHelpText}>Confirm if the college registered and submitted the data profile on the national institutional ranking framework portal.</span>
              </td>
              <td>{render5YearSelect("c47_sub3")}</td>
            </tr>
            <tr>
              <td>
                <div>4. Any other quality audit/accreditation recognized by state, national or international agencies such as NAAC, NBA, ISO Certification etc.</div>
                <span className={styles.fieldHelpText}>Enter acronym (e.g. NAAC, ISO) for completed external audits. Leave blank if none were held.</span>
              </td>
              <td>
                <div className={styles.row}>
                  {[1, 2, 3, 4, 5].map(y => (
                    <div key={y}>
                      <small>Year {y}</small>
                      <input 
                        type="text" 
                        value={data.c47_sub4?.[`y${y}`] || ""} 
                        onChange={(e) => handleObjChange("c47_sub4", `y${y}`, e.target.value)} 
                        disabled={readOnly}
                        className={styles.tableInput}
                        placeholder="e.g. NAAC"
                      />
                    </div>
                  ))}
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CriterionTab6;
