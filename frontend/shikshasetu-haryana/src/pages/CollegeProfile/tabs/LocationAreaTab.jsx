import React from "react";
import styles from "../CollegeProfileForm.module.css";

const LocationAreaTab = ({ data, onChange, readOnly }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    onChange({ ...data, [name]: value });
  };

  return (
    <div className={styles.tabContent}>
      <h2 className={styles.tabTitle}>Location & Area</h2>
      
      <div className={styles.formGroup}>
        <label>Location of the College <span className={styles.required}>*</span></label>
        <select 
          name="location_type" 
          value={data?.location_type || ""} 
          onChange={handleChange} 
          disabled={readOnly}
          className={styles.input}
        >
          <option value="">-- Select Location Type --</option>
          <option value="Urban">Urban</option>
          <option value="Semi-urban">Semi-urban</option>
          <option value="Rural">Rural</option>
          <option value="Tribal">Tribal</option>
          <option value="Hilly">Hilly Area</option>
        </select>
        <span className={styles.fieldHelpText}>Categorize campus location based on state municipal zoning norms and geographical terrain.</span>
      </div>

      <div className={styles.row}>
        <div className={styles.formGroup}>
          <label>Campus Area (in sq. mts.) <span className={styles.required}>*</span></label>
          <input 
            type="number" 
            name="campus_area" 
            value={data?.campus_area || ""} 
            onChange={handleChange} 
            disabled={readOnly}
            className={styles.input}
            min="0"
            step="0.01"
          />
          <span className={styles.fieldHelpText}>Enter the total campus land acreage converted into square meters (e.g. 1 Acre = 4,046.86 sq. mts.).</span>
        </div>
        <div className={styles.formGroup}>
          <label>Built Up Area (in sq. mts.) <span className={styles.required}>*</span></label>
          <input 
            type="number" 
            name="built_up_area" 
            value={data?.built_up_area || ""} 
            onChange={handleChange} 
            disabled={readOnly}
            className={styles.input}
            min="0"
            step="0.01"
          />
          <span className={styles.fieldHelpText}>Enter the aggregate floor area of all physical buildings in square meters. This must be equal to or less than the total campus area.</span>
        </div>
      </div>
    </div>
  );
};

export default LocationAreaTab;
