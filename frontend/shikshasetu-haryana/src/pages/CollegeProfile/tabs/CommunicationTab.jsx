import React from "react";
import styles from "../CollegeProfileForm.module.css";

const CommunicationTab = ({ data, onChange, readOnly }) => {
  const handleChange = (role, field, value) => {
    onChange({
      ...data,
      communication: {
        ...(data?.communication || {}),
        [role]: {
          ...(data?.communication?.[role] || {}),
          [field]: value
        }
      }
    });
  };

  const renderRow = (role, label, required = false) => {
    const roleData = data?.communication?.[role] || {};
    
    return (
      <tr key={role}>
        <td className={styles.tdLabel}>
          {label} {required && <span className={styles.required}>*</span>}
        </td>
        <td>
          <input 
            type="text" 
            value={roleData.name || ""} 
            onChange={(e) => handleChange(role, "name", e.target.value)} 
            disabled={readOnly}
            className={styles.tableInput}
            name={`communication.${role}.name`}
          />
        </td>
        <td>
          <input 
            type="text" 
            value={roleData.telephone || ""} 
            onChange={(e) => handleChange(role, "telephone", e.target.value)} 
            disabled={readOnly}
            className={styles.tableInput}
            name={`communication.${role}.telephone`}
          />
        </td>
        <td>
          <input 
            type="text" 
            value={roleData.mobile || ""} 
            onChange={(e) => handleChange(role, "mobile", e.target.value)} 
            disabled={readOnly}
            className={styles.tableInput}
            name={`communication.${role}.mobile`}
          />
        </td>
        <td>
          <input 
            type="email" 
            value={roleData.email || ""} 
            onChange={(e) => handleChange(role, "email", e.target.value)} 
            disabled={readOnly}
            className={styles.tableInput}
            name={`communication.${role}.email`}
          />
        </td>
      </tr>
    );
  };

  return (
    <div className={styles.tabContent}>
      <h2 className={styles.tabTitle}>Communication Details</h2>
      
      <div className={styles.tableContainer}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th style={{ width: "20%" }}>Designation</th>
              <th style={{ width: "20%" }}>Name</th>
              <th style={{ width: "20%" }}>Telephone with STD Code</th>
              <th style={{ width: "20%" }}>Mobile</th>
              <th style={{ width: "20%" }}>Email ID</th>
            </tr>
          </thead>
          <tbody>
            {renderRow("principal", "Principal", true)}
            {renderRow("vicePrincipal", "Vice Principal / Nodal Officer", true)}
          </tbody>
        </table>
      </div>
      <span className={styles.fieldHelpText} style={{ marginTop: '1.25rem', display: 'block', fontSize: '0.85rem', background: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
        <strong>Notice on Official Communications:</strong> Contact details provided here for the Principal and Vice Principal/Nodal Officer are highly critical. The Department of Higher Education (DHE) relies exclusively on these entries for automated alerts, state policy circular updates, security validation OTPs, and compliance notifications.
      </span>
    </div>
  );
};

export default CommunicationTab;
