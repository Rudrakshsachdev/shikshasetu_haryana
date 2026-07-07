import React from "react";
import styles from "../CollegeProfileForm.module.css";

const StaffPositionsTab = ({ data, onChange, readOnly }) => {
  const handleChange = (category, type, gender, value) => {
    // category: 'sanctioned', 'recruited'
    // type: 'professor', 'associateProfessor', 'assistantProfessor', 'nonTeaching', 'technical'
    // gender: 'male', 'female' (or null if it's just 'vacant')
    
    let updatedPositions = { ...(data?.staff_positions || {}) };
    
    if (category === 'vacant') {
      updatedPositions.vacant = value;
    } else {
      updatedPositions[category] = { ...(updatedPositions[category] || {}) };
      
      if (['professor', 'associateProfessor', 'assistantProfessor'].includes(type)) {
        updatedPositions[category].teaching = { ...(updatedPositions[category].teaching || {}) };
        updatedPositions[category].teaching[type] = { 
          ...(updatedPositions[category].teaching[type] || {}), 
          [gender]: value 
        };
      } else {
        updatedPositions[category][type] = { 
          ...(updatedPositions[category][type] || {}), 
          [gender]: value 
        };
      }
    }
    
    onChange({ ...data, staff_positions: updatedPositions });
  };

  const getValue = (category, type, gender) => {
    const pos = data?.staff_positions || {};
    if (category === 'vacant') return pos.vacant || "";
    
    if (['professor', 'associateProfessor', 'assistantProfessor'].includes(type)) {
      return pos[category]?.teaching?.[type]?.[gender] || "";
    }
    return pos[category]?.[type]?.[gender] || "";
  };

  const renderRow = (title, category) => {
    const isTeaching = (type) => ['professor', 'associateProfessor', 'assistantProfessor'].includes(type);
    const getName = (type, gender) => {
      if (isTeaching(type)) {
        return `staff_positions.${category}.teaching.${type}.${gender}`;
      }
      return `staff_positions.${category}.${type}.${gender}`;
    };

    return (
      <tr>
        <td className={styles.tdLabel}>{title}</td>
        <td>
          <input type="number" value={getValue(category, 'professor', 'male')} onChange={(e) => handleChange(category, 'professor', 'male', e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" name={getName('professor', 'male')} />
        </td>
        <td>
          <input type="number" value={getValue(category, 'professor', 'female')} onChange={(e) => handleChange(category, 'professor', 'female', e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" name={getName('professor', 'female')} />
        </td>
        <td>
          <input type="number" value={getValue(category, 'associateProfessor', 'male')} onChange={(e) => handleChange(category, 'associateProfessor', 'male', e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" name={getName('associateProfessor', 'male')} />
        </td>
        <td>
          <input type="number" value={getValue(category, 'associateProfessor', 'female')} onChange={(e) => handleChange(category, 'associateProfessor', 'female', e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" name={getName('associateProfessor', 'female')} />
        </td>
        <td>
          <input type="number" value={getValue(category, 'assistantProfessor', 'male')} onChange={(e) => handleChange(category, 'assistantProfessor', 'male', e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" name={getName('assistantProfessor', 'male')} />
        </td>
        <td>
          <input type="number" value={getValue(category, 'assistantProfessor', 'female')} onChange={(e) => handleChange(category, 'assistantProfessor', 'female', e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" name={getName('assistantProfessor', 'female')} />
        </td>
        <td>
          <input type="number" value={getValue(category, 'nonTeaching', 'male')} onChange={(e) => handleChange(category, 'nonTeaching', 'male', e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" name={getName('nonTeaching', 'male')} />
        </td>
        <td>
          <input type="number" value={getValue(category, 'nonTeaching', 'female')} onChange={(e) => handleChange(category, 'nonTeaching', 'female', e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" name={getName('nonTeaching', 'female')} />
        </td>
        <td>
          <input type="number" value={getValue(category, 'technical', 'male')} onChange={(e) => handleChange(category, 'technical', 'male', e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" name={getName('technical', 'male')} />
        </td>
        <td>
          <input type="number" value={getValue(category, 'technical', 'female')} onChange={(e) => handleChange(category, 'technical', 'female', e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" name={getName('technical', 'female')} />
        </td>
      </tr>
    );
  };

  return (
    <div className={styles.tabContent}>
      <h2 className={styles.tabTitle}>Positions in the Institution</h2>
      <p className={styles.tabSubtitle} style={{ marginBottom: '1.5rem' }}>Report total posts sanctioned by the government vs. recruited staff. M/F stands for Male/Female.</p>
      
      <div className={styles.tableContainer}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th rowSpan="3" style={{ width: "15%" }}>Positions</th>
              <th colSpan="6" className={styles.textCenter}>Teaching Faculty</th>
              <th colSpan="2" rowSpan="2" className={styles.textCenter}>Non-Teaching Staff</th>
              <th colSpan="2" rowSpan="2" className={styles.textCenter}>Technical Staff</th>
            </tr>
            <tr>
              <th colSpan="2" className={styles.textCenter}>Professor</th>
              <th colSpan="2" className={styles.textCenter}>Associate Professor</th>
              <th colSpan="2" className={styles.textCenter}>Assistant Professor</th>
            </tr>
            <tr>
              <th className={styles.textCenter}>M</th>
              <th className={styles.textCenter}>F</th>
              <th className={styles.textCenter}>M</th>
              <th className={styles.textCenter}>F</th>
              <th className={styles.textCenter}>M</th>
              <th className={styles.textCenter}>F</th>
              <th className={styles.textCenter}>M</th>
              <th className={styles.textCenter}>F</th>
              <th className={styles.textCenter}>M</th>
              <th className={styles.textCenter}>F</th>
            </tr>
          </thead>
          <tbody>
            {renderRow("Sanctioned by the Government", "sanctioned")}
            {renderRow("Recruited", "recruited")}
            <tr>
              <td className={styles.tdLabel}>Yet to recruit</td>
              <td colSpan="10">
                <input 
                  type="number" 
                  value={getValue('vacant')} 
                  onChange={(e) => handleChange('vacant', null, null, e.target.value)} 
                  disabled={readOnly} 
                  className={styles.tableInput} 
                  min="0" 
                  placeholder="Total Vacant Positions"
                  name="staff_positions.vacant"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StaffPositionsTab;
