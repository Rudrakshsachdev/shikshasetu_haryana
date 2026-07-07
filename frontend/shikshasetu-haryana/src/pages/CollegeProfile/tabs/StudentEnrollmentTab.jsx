import React from "react";
import styles from "../CollegeProfileForm.module.css";

const StudentEnrollmentTab = ({ data, onChange, readOnly }) => {
  const handleChange = (level, origin, value) => {
    // level: 'diploma', 'ug', 'pg', 'phd'
    // origin: 'sameState', 'otherStates', 'nri', 'foreign'
    
    let updated = { ...(data?.student_enrollment || {}) };
    updated[level] = { ...(updated[level] || {}) };
    updated[level][origin] = value;
    
    onChange({ ...data, student_enrollment: updated });
  };

  const getValue = (level, origin) => {
    return data?.student_enrollment?.[level]?.[origin] || "";
  };

  const calculateRowTotal = (origin) => {
    let total = 0;
    ['diploma', 'ug', 'pg', 'phd'].forEach(level => {
      total += parseInt(getValue(level, origin)) || 0;
    });
    return total === 0 ? "" : total;
  };

  const renderRow = (origin, label) => (
    <tr>
      <td className={styles.tdLabel}>{label}</td>
      <td><input type="number" value={getValue('diploma', origin)} onChange={(e) => handleChange('diploma', origin, e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" name={`student_enrollment.diploma.${origin}`} /></td>
      <td><input type="number" value={getValue('ug', origin)} onChange={(e) => handleChange('ug', origin, e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" name={`student_enrollment.ug.${origin}`} /></td>
      <td><input type="number" value={getValue('pg', origin)} onChange={(e) => handleChange('pg', origin, e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" name={`student_enrollment.pg.${origin}`} /></td>
      <td><input type="number" value={getValue('phd', origin)} onChange={(e) => handleChange('phd', origin, e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" name={`student_enrollment.phd.${origin}`} /></td>
      <td className={styles.textCenter} style={{ background: '#f8fafc', fontWeight: 'bold' }}>
        {calculateRowTotal(origin)}
      </td>
    </tr>
  );

  return (
    <div className={styles.tabContent}>
      <h2 className={styles.tabTitle}>Student Enrollment Details</h2>
      <p className={styles.tabSubtitle}>Provide active student enrollment counts for the current year. Group students by level of study and regional domicile (same state vs other states/foreign/NRI) as per official enrollment rosters.</p>
      
      <div className={styles.tableContainer}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th style={{ width: "30%" }}>Type of Students</th>
              <th className={styles.textCenter} style={{ width: "14%" }}>Diploma</th>
              <th className={styles.textCenter} style={{ width: "14%" }}>UG</th>
              <th className={styles.textCenter} style={{ width: "14%" }}>PG</th>
              <th className={styles.textCenter} style={{ width: "14%" }}>Ph.D. / M.Phil.</th>
              <th className={styles.textCenter} style={{ width: "14%" }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {renderRow('sameState', 'Students from the same state where the college is located')}
            {renderRow('otherStates', 'Students from other states of India')}
            {renderRow('nri', 'NRI students')}
            {renderRow('foreign', 'Foreign students')}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentEnrollmentTab;
