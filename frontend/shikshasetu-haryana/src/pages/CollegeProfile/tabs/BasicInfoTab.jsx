import React from "react";
import styles from "../CollegeProfileForm.module.css";

const BasicInfoTab = ({ data, onChange, readOnly }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    onChange({ ...data, [name]: value });
  };

  return (
    <div className={styles.tabContent}>
      <h2 className={styles.tabTitle}>Basic Information</h2>
      
      <div className={styles.formGroup}>
        <label>Name of the College <span className={styles.required}>*</span></label>
        <input 
          type="text" 
          name="college_name" 
          value={data?.college_name || ""} 
          onChange={handleChange} 
          disabled={readOnly}
          className={styles.input}
          placeholder="Enter full name of the college"
        />
      </div>

      <div className={styles.formGroup}>
        <label>Address <span className={styles.required}>*</span></label>
        <textarea 
          name="address" 
          value={data?.address || ""} 
          onChange={handleChange} 
          disabled={readOnly}
          className={styles.textarea}
          rows={3}
          placeholder="Complete postal address"
        />
      </div>

      <div className={styles.row}>
        <div className={styles.formGroup}>
          <label>City <span className={styles.required}>*</span></label>
          <input 
            type="text" 
            name="city" 
            value={data?.city || ""} 
            onChange={handleChange} 
            disabled={readOnly}
            className={styles.input}
          />
        </div>
        <div className={styles.formGroup}>
          <label>PIN Code <span className={styles.required}>*</span></label>
          <input 
            type="text" 
            name="pin" 
            value={data?.pin || ""} 
            onChange={handleChange} 
            disabled={readOnly}
            className={styles.input}
            maxLength={6}
          />
        </div>
        <div className={styles.formGroup}>
          <label>State <span className={styles.required}>*</span></label>
          <input 
            type="text" 
            name="state" 
            value={data?.state || "Haryana"} 
            onChange={handleChange} 
            disabled={readOnly}
            className={styles.input}
          />
        </div>
      </div>

      <div className={styles.formGroup}>
        <label>Website URL</label>
        <input 
          type="url" 
          name="website" 
          value={data?.website || ""} 
          onChange={handleChange} 
          disabled={readOnly}
          className={styles.input}
          placeholder="https://www.examplecollege.ac.in"
        />
      </div>
    </div>
  );
};

export default BasicInfoTab;
