import React, { useState, useEffect } from 'react';
import { fetchActionPlanMatrix } from '../../../services/api';
import ActionPlanComplianceTable from '../../CollegeAdminDashboardV2/components/ActionPlanComplianceTable';
import styles from './Institutions.module.css';

const Institutions = () => {
  const [colleges, setColleges] = useState([]);
  const [collegePlans, setCollegePlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadMatrixData = async () => {
      try {
        setLoading(true);
        const res = await fetchActionPlanMatrix();
        setColleges(res?.colleges || []);
        setCollegePlans(res?.college_plans || []);
        setError(null);
      } catch (err) {
        console.error('Failed to load colleges action plan matrix data', err);
        setError('Failed to load statewide matrix data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    loadMatrixData();
  }, []);

  if (loading) {
    return (
      <div className={styles.loadingWrapper}>
        <div className={styles.spinner} />
        <p>Loading statewide institutional data...</p>
        <span className={styles.loadingSub}>Retrieving action plan metrics from server</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorWrapper}>
        <h3>Oops! Something went wrong</h3>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header banner */}
      <div className={styles.headerBanner}>
        <div className={styles.headerLeft}>
          <span className={styles.categoryTag}>STATEWIDE COMPLIANCE NETWORK</span>
          <h2>Statewide Institutional Directory</h2>
          <p>
            Explore progress, targets, and benchmark coverage data of other higher education institutions across Haryana. 
            Compare baseline compliance metrics with Year 1–3 target projections.
          </p>
        </div>
      </div>

      <div className={styles.tableSection}>
        <ActionPlanComplianceTable colleges={colleges} collegePlans={collegePlans} />
      </div>
    </div>
  );
};

export default Institutions;
