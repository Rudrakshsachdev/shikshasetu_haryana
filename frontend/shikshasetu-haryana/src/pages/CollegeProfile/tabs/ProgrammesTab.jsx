import React from "react";
import { Plus, Trash2 } from "lucide-react";
import styles from "../CollegeProfileForm.module.css";

const ProgrammesTab = ({ data, onChange, readOnly }) => {
  const handleProgChange = (index, field, value) => {
    const updated = [...(data?.programmes_offered || [])];
    updated[index] = { ...updated[index], [field]: value };
    onChange({ ...data, programmes_offered: updated });
  };

  const addProgramme = () => {
    const updated = [...(data?.programmes_offered || [])];
    updated.push({
      sr_no: updated.length + 1,
      programme_level: "",
      programme_name: "",
      duration: "",
      entry_qualification: "",
      medium_of_instruction: "",
      sanctioned_strength: "",
      students_admitted: ""
    });
    onChange({ ...data, programmes_offered: updated });
  };

  const removeProgramme = (index) => {
    const updated = [...(data?.programmes_offered || [])];
    updated.splice(index, 1);
    updated.forEach((p, i) => p.sr_no = i + 1);
    onChange({ ...data, programmes_offered: updated });
  };

  return (
    <div className={styles.tabContent}>
      <h2 className={styles.tabTitle}>Programmes Offered</h2>
      
      <div className={styles.sectionHeader}>
        <div>
          <h3>List of Programmes</h3>
          <span className={styles.fieldHelpText}>Add all active programmes. Sanctioned and Admitted seats must align with university affiliation orders.</span>
        </div>
        {!readOnly && (
          <button type="button" className={styles.addBtn} onClick={addProgramme}>
            <Plus size={16} /> Add Programme
          </button>
        )}
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th style={{ width: "5%" }}>Sr.No</th>
              <th style={{ width: "15%" }}>Programme Level <span className={styles.required}>*</span></th>
              <th style={{ width: "20%" }}>Name of Programme</th>
              <th style={{ width: "10%" }}>Duration</th>
              <th style={{ width: "15%" }}>Entry Qualification</th>
              <th style={{ width: "15%" }}>Medium of Instruction</th>
              <th style={{ width: "10%" }}>Sanctioned Strength</th>
              <th style={{ width: "10%" }}>Admitted</th>
              {!readOnly && <th style={{ width: "5%" }}></th>}
            </tr>
          </thead>
          <tbody>
            {(data?.programmes_offered || []).length === 0 ? (
              <tr>
                <td colSpan={readOnly ? 8 : 9} className={styles.emptyRow}>
                  No programmes added. Please add at least one programme.
                </td>
              </tr>
            ) : (
              (data?.programmes_offered || []).map((prog, idx) => (
                <tr key={idx}>
                  <td className={styles.textCenter}>{idx + 1}</td>
                  <td>
                    <select 
                      value={prog.programme_level || ""} 
                      onChange={(e) => handleProgChange(idx, "programme_level", e.target.value)} 
                      disabled={readOnly} 
                      className={styles.tableSelect}
                    >
                      <option value="">-- Select --</option>
                      <option value="UG">UG</option>
                      <option value="PG">PG</option>
                      <option value="Integrated">Integrated</option>
                      <option value="Diploma">Diploma</option>
                      <option value="PG Diploma">PG Diploma</option>
                      <option value="Certificate">Certificate</option>
                      <option value="PhD">PhD</option>
                      <option value="MPhil">MPhil</option>
                    </select>
                  </td>
                  <td>
                    <input type="text" value={prog.programme_name || ""} onChange={(e) => handleProgChange(idx, "programme_name", e.target.value)} disabled={readOnly} className={styles.tableInput} />
                  </td>
                  <td>
                    <input type="text" value={prog.duration || ""} onChange={(e) => handleProgChange(idx, "duration", e.target.value)} disabled={readOnly} className={styles.tableInput} />
                  </td>
                  <td>
                    <input type="text" value={prog.entry_qualification || ""} onChange={(e) => handleProgChange(idx, "entry_qualification", e.target.value)} disabled={readOnly} className={styles.tableInput} />
                  </td>
                  <td>
                    <input type="text" value={prog.medium_of_instruction || ""} onChange={(e) => handleProgChange(idx, "medium_of_instruction", e.target.value)} disabled={readOnly} className={styles.tableInput} />
                  </td>
                  <td>
                    <input type="number" value={prog.sanctioned_strength || ""} onChange={(e) => handleProgChange(idx, "sanctioned_strength", e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" />
                  </td>
                  <td>
                    <input type="number" value={prog.students_admitted || ""} onChange={(e) => handleProgChange(idx, "students_admitted", e.target.value)} disabled={readOnly} className={styles.tableInput} min="0" />
                  </td>
                  {!readOnly && (
                    <td className={styles.textCenter}>
                      <button type="button" className={styles.iconBtn} onClick={() => removeProgramme(idx)} title="Remove">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProgrammesTab;
