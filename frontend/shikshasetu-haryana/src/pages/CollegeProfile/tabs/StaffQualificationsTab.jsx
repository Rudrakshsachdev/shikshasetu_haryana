import React from "react";
import styles from "../CollegeProfileForm.module.css";

const StaffQualificationsTab = ({ data, onChange, readOnly }) => {
  const handleChange = (employmentType, qualification, role, gender, value) => {
    // employmentType: 'permanent', 'temporary'
    // qualification: 'dsclitt', 'phd', 'mphil', 'pgNet'
    // role: 'professor', 'associate', 'assistant'
    // gender: 'm', 'f'
    
    let updated = { ...(data?.staff_qualifications || {}) };
    updated[employmentType] = { ...(updated[employmentType] || {}) };
    updated[employmentType][qualification] = { ...(updated[employmentType][qualification] || {}) };
    updated[employmentType][qualification][role] = { 
      ...(updated[employmentType][qualification][role] || {}), 
      [gender]: value 
    };
    
    onChange({ ...data, staff_qualifications: updated });
  };

  const getValue = (employmentType, qualification, role, gender) => {
    return data?.staff_qualifications?.[employmentType]?.[qualification]?.[role]?.[gender] || "";
  };

  const calculateTotal = (employmentType, qualification) => {
    const qData = data?.staff_qualifications?.[employmentType]?.[qualification] || {};
    let total = 0;
    ['professor', 'associate', 'assistant'].forEach(role => {
      ['m', 'f'].forEach(gender => {
        const val = parseInt(qData[role]?.[gender]) || 0;
        total += val;
      });
    });
    return total === 0 ? "" : total;
  };

  const renderSection = (employmentType, title) => (
    <>
      <tr>
        <th colSpan="8" className={styles.sectionSubhead}>{title}</th>
      </tr>
      {[
        { id: 'dsclitt', label: 'D.Sc. / D.Litt.' },
        { id: 'phd', label: 'Ph.D.' },
        { id: 'mphil', label: 'M.Phil.' },
        { id: 'pgNet', label: 'PG / NET' }
      ].map(qual => (
        <tr key={qual.id}>
          <td className={styles.tdLabel}>{qual.label}</td>
          <td><input type="number" value={getValue(employmentType, qual.id, 'professor', 'm')} onChange={(e) => handleChange(employmentType, qual.id, 'professor', 'm', e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" name={`staff_qualifications.${employmentType}.${qual.id}.professor.m`} /></td>
          <td><input type="number" value={getValue(employmentType, qual.id, 'professor', 'f')} onChange={(e) => handleChange(employmentType, qual.id, 'professor', 'f', e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" name={`staff_qualifications.${employmentType}.${qual.id}.professor.f`} /></td>
          <td><input type="number" value={getValue(employmentType, qual.id, 'associate', 'm')} onChange={(e) => handleChange(employmentType, qual.id, 'associate', 'm', e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" name={`staff_qualifications.${employmentType}.${qual.id}.associate.m`} /></td>
          <td><input type="number" value={getValue(employmentType, qual.id, 'associate', 'f')} onChange={(e) => handleChange(employmentType, qual.id, 'associate', 'f', e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" name={`staff_qualifications.${employmentType}.${qual.id}.associate.f`} /></td>
          <td><input type="number" value={getValue(employmentType, qual.id, 'assistant', 'm')} onChange={(e) => handleChange(employmentType, qual.id, 'assistant', 'm', e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" name={`staff_qualifications.${employmentType}.${qual.id}.assistant.m`} /></td>
          <td><input type="number" value={getValue(employmentType, qual.id, 'assistant', 'f')} onChange={(e) => handleChange(employmentType, qual.id, 'assistant', 'f', e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" name={`staff_qualifications.${employmentType}.${qual.id}.assistant.f`} /></td>
          <td className={styles.textCenter} style={{ fontWeight: 'bold', background: '#f8fafc' }}>
            {calculateTotal(employmentType, qual.id)}
          </td>
        </tr>
      ))}
    </>
  );

  return (
    <div className={styles.tabContent}>
      <h2 className={styles.tabTitle}>Qualifications of Teaching Staff</h2>
      <p className={styles.tabSubtitle} style={{ marginBottom: '1.5rem' }}>Provide the highest qualification breakdown for active teaching staff. Group teachers under their highest qualification only (e.g. if a teacher has a Ph.D., count them only under Ph.D., not under PG/NET).</p>
      
      <div className={styles.tableContainer}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th rowSpan="2" style={{ width: "20%" }}>Highest Qualification</th>
              <th colSpan="2" className={styles.textCenter}>Professor</th>
              <th colSpan="2" className={styles.textCenter}>Associate Professor</th>
              <th colSpan="2" className={styles.textCenter}>Assistant Professor</th>
              <th rowSpan="2" className={styles.textCenter} style={{ width: "10%" }}>Total</th>
            </tr>
            <tr>
              <th className={styles.textCenter}>Male</th>
              <th className={styles.textCenter}>Female</th>
              <th className={styles.textCenter}>Male</th>
              <th className={styles.textCenter}>Female</th>
              <th className={styles.textCenter}>Male</th>
              <th className={styles.textCenter}>Female</th>
            </tr>
          </thead>
          <tbody>
            {renderSection("permanent", "Permanent Teachers")}
            {renderSection("temporary", "Temporary Teachers")}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StaffQualificationsTab;
