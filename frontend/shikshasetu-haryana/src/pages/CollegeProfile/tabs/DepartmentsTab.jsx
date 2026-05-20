import React from "react";
import { Plus, Trash2 } from "lucide-react";
import styles from "../CollegeProfileForm.module.css";

const DepartmentsTab = ({ data, onChange, readOnly }) => {
  const handleDeptChange = (index, field, value) => {
    const updated = [...(data?.departments || [])];
    updated[index] = { ...updated[index], [field]: value };
    onChange({ ...data, departments: updated });
  };

  const addDepartment = () => {
    const updated = [...(data?.departments || [])];
    updated.push({
      faculty: "",
      department_name: "",
      has_ug: false,
      has_pg: false,
      has_research: false
    });
    onChange({ ...data, departments: updated });
  };

  const removeDepartment = (index) => {
    const updated = [...(data?.departments || [])];
    updated.splice(index, 1);
    onChange({ ...data, departments: updated });
  };

  return (
    <div className={styles.tabContent}>
      <h2 className={styles.tabTitle}>Departments</h2>
      
      <div className={styles.sectionHeader}>
        <div>
          <h3>List of Departments</h3>
          <span className={styles.fieldHelpText}>List active academic departments. Check levels (UG, PG, Research) matching actual curriculum offerings.</span>
        </div>
        {!readOnly && (
          <button type="button" className={styles.addBtn} onClick={addDepartment}>
            <Plus size={16} /> Add Department
          </button>
        )}
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th style={{ width: "5%" }}>Sr.No</th>
              <th style={{ width: "25%" }}>Faculty <span className={styles.required}>*</span></th>
              <th style={{ width: "35%" }}>Name of Department</th>
              <th style={{ width: "10%" }}>UG Level</th>
              <th style={{ width: "10%" }}>PG Level</th>
              <th style={{ width: "10%" }}>Research</th>
              {!readOnly && <th style={{ width: "5%" }}></th>}
            </tr>
          </thead>
          <tbody>
            {(data?.departments || []).length === 0 ? (
              <tr>
                <td colSpan={readOnly ? 6 : 7} className={styles.emptyRow}>
                  No departments added. Please add at least one department.
                </td>
              </tr>
            ) : (
              (data?.departments || []).map((dept, idx) => (
                <tr key={idx}>
                  <td className={styles.textCenter}>{idx + 1}</td>
                  <td>
                    <select 
                      value={dept.faculty || ""} 
                      onChange={(e) => handleDeptChange(idx, "faculty", e.target.value)} 
                      disabled={readOnly} 
                      className={styles.tableSelect}
                    >
                      <option value="">-- Select Faculty --</option>
                      <option value="Science">Science</option>
                      <option value="Arts">Arts</option>
                      <option value="Commerce">Commerce</option>
                      <option value="Any Other">Any Other</option>
                    </select>
                  </td>
                  <td>
                    <input type="text" value={dept.department_name || ""} onChange={(e) => handleDeptChange(idx, "department_name", e.target.value)} disabled={readOnly} className={styles.tableInput} />
                  </td>
                  <td className={styles.textCenter}>
                    <input type="checkbox" checked={dept.has_ug || false} onChange={(e) => handleDeptChange(idx, "has_ug", e.target.checked)} disabled={readOnly} className={styles.checkbox} />
                  </td>
                  <td className={styles.textCenter}>
                    <input type="checkbox" checked={dept.has_pg || false} onChange={(e) => handleDeptChange(idx, "has_pg", e.target.checked)} disabled={readOnly} className={styles.checkbox} />
                  </td>
                  <td className={styles.textCenter}>
                    <input type="checkbox" checked={dept.has_research || false} onChange={(e) => handleDeptChange(idx, "has_research", e.target.checked)} disabled={readOnly} className={styles.checkbox} />
                  </td>
                  {!readOnly && (
                    <td className={styles.textCenter}>
                      <button type="button" className={styles.iconBtn} onClick={() => removeDepartment(idx)} title="Remove">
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

export default DepartmentsTab;
