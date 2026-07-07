import React, { useEffect } from "react";
import styles from "../CollegeProfileForm.module.css";

const StudentAdmissionsTab = ({ data, onChange, readOnly }) => {
  // Ensure we have exactly 3 years initialized
  useEffect(() => {
    if (!data?.student_admissions || data.student_admissions.length === 0) {
      const currentYear = new Date().getFullYear();
      const initial = [
        { year: `${currentYear-2}-${(currentYear-1).toString().slice(2)}`, sc: {}, st: {}, obc: {}, general: {}, others: {} },
        { year: `${currentYear-1}-${currentYear.toString().slice(2)}`, sc: {}, st: {}, obc: {}, general: {}, others: {} },
        { year: `${currentYear}-${(currentYear+1).toString().slice(2)}`, sc: {}, st: {}, obc: {}, general: {}, others: {} }
      ];
      onChange({ ...data, student_admissions: initial });
    }
  }, []);

  const handleChange = (index, category, gender, value) => {
    const updated = [...(data?.student_admissions || [])];
    if (!updated[index]) return;
    
    if (category === 'year') {
      updated[index].year = value;
    } else {
      updated[index][category] = { ...(updated[index][category] || {}), [gender]: value };
    }
    
    onChange({ ...data, student_admissions: updated });
  };

  const getValue = (index, category, gender) => {
    const admissions = data?.student_admissions || [];
    if (!admissions[index]) return "";
    
    if (category === 'year') return admissions[index].year || "";
    return admissions[index][category]?.[gender] || "";
  };

  const calculateTotal = (index, category) => {
    const val1 = parseInt(getValue(index, category, 'male')) || 0;
    const val2 = parseInt(getValue(index, category, 'female')) || 0;
    const total = val1 + val2;
    return total === 0 ? "" : total;
  };

  const calculateGrandTotal = (index, gender) => {
    let total = 0;
    ['sc', 'st', 'obc', 'general', 'others'].forEach(cat => {
      total += parseInt(getValue(index, cat, gender)) || 0;
    });
    return total === 0 ? "" : total;
  };

  const renderYearBlock = (index, label) => (
    <div className={styles.yearBlock}>
      <div className={styles.yearHeader}>
        <h3>{label}</h3>
        <input 
          type="text" 
          value={getValue(index, 'year')} 
          onChange={(e) => handleChange(index, 'year', null, e.target.value)} 
          disabled={readOnly}
          className={styles.input}
          placeholder="e.g. 2022-23"
          style={{ width: "150px" }}
          name={`student_admissions[${index}].year`}
        />
      </div>
      
      <div className={styles.tableContainer}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th style={{ width: "40%" }}>Category</th>
              <th className={styles.textCenter} style={{ width: "20%" }}>Male</th>
              <th className={styles.textCenter} style={{ width: "20%" }}>Female</th>
              <th className={styles.textCenter} style={{ width: "20%" }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {[
              { id: 'sc', label: 'SC' },
              { id: 'st', label: 'ST' },
              { id: 'obc', label: 'OBC' },
              { id: 'general', label: 'General' },
              { id: 'others', label: 'Others' }
            ].map(cat => (
              <tr key={cat.id}>
                <td className={styles.tdLabel}>{cat.label}</td>
                <td><input type="number" value={getValue(index, cat.id, 'male')} onChange={(e) => handleChange(index, cat.id, 'male', e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" name={`student_admissions[${index}].${cat.id}.male`} /></td>
                <td><input type="number" value={getValue(index, cat.id, 'female')} onChange={(e) => handleChange(index, cat.id, 'female', e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" name={`student_admissions[${index}].${cat.id}.female`} /></td>
                <td className={styles.textCenter} style={{ background: '#f8fafc', fontWeight: 'bold' }}>
                  {calculateTotal(index, cat.id)}
                </td>
              </tr>
            ))}
            <tr style={{ background: '#f1f5f9' }}>
              <td className={styles.tdLabel} style={{ fontWeight: 'bold' }}>Total</td>
              <td className={styles.textCenter} style={{ fontWeight: 'bold' }}>{calculateGrandTotal(index, 'male')}</td>
              <td className={styles.textCenter} style={{ fontWeight: 'bold' }}>{calculateGrandTotal(index, 'female')}</td>
              <td className={styles.textCenter} style={{ fontWeight: 'bold' }}>
                {(parseInt(calculateGrandTotal(index, 'male')) || 0) + (parseInt(calculateGrandTotal(index, 'female')) || 0) || ""}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className={styles.tabContent}>
      <h2 className={styles.tabTitle}>Student Admissions (Last 3 Years)</h2>
      <p className={styles.tabSubtitle}>Provide year-wise admission numbers broken down by caste/category quotas. These values will be cross-verified against state reservation portal rosters.</p>
      
      <div className={styles.grid2}>
        {renderYearBlock(0, "Year 1 (Past)")}
        {renderYearBlock(1, "Year 2 (Past)")}
        {renderYearBlock(2, "Year 3 (Current)")}
      </div>
    </div>
  );
};

export default StudentAdmissionsTab;
