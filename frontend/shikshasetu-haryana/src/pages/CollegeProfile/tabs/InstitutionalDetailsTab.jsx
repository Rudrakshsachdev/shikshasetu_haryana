import React from "react";
import { Plus, Trash2 } from "lucide-react";
import styles from "../CollegeProfileForm.module.css";

const InstitutionalDetailsTab = ({ data, onChange, readOnly }) => {
  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    onChange({ ...data, [name]: value });
  };

  const handleRecChange = (index, field, value) => {
    const updated = [...(data?.statutory_recognitions || [])];
    updated[index] = { ...updated[index], [field]: value };
    onChange({ ...data, statutory_recognitions: updated });
  };

  const addRecognition = () => {
    const updated = [...(data?.statutory_recognitions || [])];
    updated.push({
      sr_no: updated.length + 1,
      authority: "",
      recognition_details: "",
      institution: "",
      programme: "",
      date: "",
      validity: "",
      remarks: ""
    });
    onChange({ ...data, statutory_recognitions: updated });
  };

  const removeRecognition = (index) => {
    const updated = [...(data?.statutory_recognitions || [])];
    updated.splice(index, 1);
    // update sr_no
    updated.forEach((r, i) => r.sr_no = i + 1);
    onChange({ ...data, statutory_recognitions: updated });
  };

  return (
    <div className={styles.tabContent}>
      <h2 className={styles.tabTitle}>Institutional Details</h2>
      
      <div className={styles.row}>
        <div className={styles.formGroup}>
          <label>Date of Establishment <span className={styles.required}>*</span></label>
          <input 
            type="date" 
            name="established_date" 
            value={data?.established_date || ""} 
            onChange={handleFieldChange} 
            disabled={readOnly}
            className={styles.input}
          />
          <span className={styles.fieldHelpText}>Select the exact date the institution was registered/established as per the official foundation charter.</span>
        </div>
        <div className={styles.formGroup}>
          <label>Name of the Affiliating University <span className={styles.required}>*</span></label>
          <input 
            type="text" 
            name="affiliated_university" 
            value={data?.affiliated_university || ""} 
            onChange={handleFieldChange} 
            disabled={readOnly}
            className={styles.input}
          />
          <span className={styles.fieldHelpText}>Specify the primary state or central university that grants degrees for your courses.</span>
        </div>
      </div>

      <div className={styles.sectionHeader}>
        <h3>Statutory Recognitions</h3>
        {!readOnly && (
          <button type="button" className={styles.addBtn} onClick={addRecognition}>
            <Plus size={16} /> Add Row
          </button>
        )}
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th style={{ width: "5%" }}>Sr.No</th>
              <th style={{ width: "15%" }}>Statutory Authority (UGC/AICTE/etc)</th>
              <th style={{ width: "15%" }}>Recognition Details (Section/Clause)</th>
              <th style={{ width: "15%" }}>Institution / Programme</th>
              <th style={{ width: "15%" }}>Programme Name</th>
              <th style={{ width: "10%" }}>Date</th>
              <th style={{ width: "10%" }}>Validity</th>
              <th style={{ width: "10%" }}>Remarks</th>
              {!readOnly && <th style={{ width: "5%" }}></th>}
            </tr>
          </thead>
          <tbody>
            {(data?.statutory_recognitions || []).length === 0 ? (
              <tr>
                <td colSpan={readOnly ? 8 : 9} className={styles.emptyRow}>
                  No recognitions added.
                </td>
              </tr>
            ) : (
              (data?.statutory_recognitions || []).map((rec, idx) => (
                <tr key={idx}>
                  <td className={styles.textCenter}>{idx + 1}</td>
                  <td>
                    <input type="text" value={rec.authority || ""} onChange={(e) => handleRecChange(idx, "authority", e.target.value)} disabled={readOnly} className={styles.tableInput} name={`statutory_recognitions[${idx}].authority`} />
                  </td>
                  <td>
                    <input type="text" value={rec.recognition_details || ""} onChange={(e) => handleRecChange(idx, "recognition_details", e.target.value)} disabled={readOnly} className={styles.tableInput} name={`statutory_recognitions[${idx}].recognition_details`} />
                  </td>
                  <td>
                    <input type="text" value={rec.institution || ""} onChange={(e) => handleRecChange(idx, "institution", e.target.value)} disabled={readOnly} className={styles.tableInput} name={`statutory_recognitions[${idx}].institution`} />
                  </td>
                  <td>
                    <input type="text" value={rec.programme || ""} onChange={(e) => handleRecChange(idx, "programme", e.target.value)} disabled={readOnly} className={styles.tableInput} name={`statutory_recognitions[${idx}].programme`} />
                  </td>
                  <td>
                    <input type="date" value={rec.date || ""} onChange={(e) => handleRecChange(idx, "date", e.target.value)} disabled={readOnly} className={styles.tableInput} name={`statutory_recognitions[${idx}].date`} />
                  </td>
                  <td>
                    <input type="text" value={rec.validity || ""} onChange={(e) => handleRecChange(idx, "validity", e.target.value)} disabled={readOnly} className={styles.tableInput} name={`statutory_recognitions[${idx}].validity`} />
                  </td>
                  <td>
                    <input type="text" value={rec.remarks || ""} onChange={(e) => handleRecChange(idx, "remarks", e.target.value)} disabled={readOnly} className={styles.tableInput} name={`statutory_recognitions[${idx}].remarks`} />
                  </td>
                  {!readOnly && (
                    <td className={styles.textCenter}>
                      <button type="button" className={styles.iconBtn} onClick={() => removeRecognition(idx)} title="Remove">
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

export default InstitutionalDetailsTab;
