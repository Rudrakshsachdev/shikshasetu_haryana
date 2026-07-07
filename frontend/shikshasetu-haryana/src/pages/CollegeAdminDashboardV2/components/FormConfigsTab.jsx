import React, { useState, useEffect, useMemo } from 'react';
import { Search, RotateCcw, AlertCircle, X, Settings } from 'lucide-react';
import styles from './FormConfigsTab.module.css';
import { fetchFormConfigurations, updateFormConfiguration } from '../../../services/api';
import PremiumLoader from '../../../components/PremiumLoader/PremiumLoader';

const FormConfigsTab = ({ triggerToast }) => {
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modal State
  const [activeModalCollege, setActiveModalCollege] = useState(null);
  const [modalPermissions, setModalPermissions] = useState({
    profile: false,
    assessment: false,
    actionPlan: false,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchFormConfigurations();
      setColleges(data || []);
    } catch (err) {
      console.error('Failed to load form configurations:', err);
      triggerToast(err.message || 'Failed to load form configurations.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredColleges = useMemo(() => {
    return colleges.filter((c) => {
      const matchesSearch =
        (c.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.district || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.code || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.principal_name || '').toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });
  }, [colleges, searchQuery]);

  const handleMasterToggle = async (college, isChecked) => {
    // If turning ON, do not immediately save. Open the modal.
    if (isChecked) {
      setModalPermissions({
        profile: college.can_edit_profile,
        assessment: college.can_edit_assessment,
        actionPlan: college.can_edit_action_plan,
      });
      setActiveModalCollege(college);
    } else {
      // If turning OFF, immediately revoke all permissions
      setIsSubmitting(true);
      try {
        const payload = {
          can_edit_profile: false,
          can_edit_assessment: false,
          can_edit_action_plan: false,
        };
        await updateFormConfiguration(college.id, payload);
        triggerToast(`Edit permissions revoked for ${college.name}.`, 'success');
        await loadData();
      } catch (err) {
        console.error('Failed to revoke permissions:', err);
        triggerToast(err.message || 'Failed to update permissions.', 'error');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleSaveModal = async () => {
    if (!activeModalCollege) return;
    setIsSubmitting(true);
    try {
      const payload = {
        can_edit_profile: modalPermissions.profile,
        can_edit_assessment: modalPermissions.assessment,
        can_edit_action_plan: modalPermissions.actionPlan,
      };
      await updateFormConfiguration(activeModalCollege.id, payload);
      triggerToast(`Form edit permissions configured for ${activeModalCollege.name}.`, 'success');
      setActiveModalCollege(null);
      await loadData();
    } catch (err) {
      console.error('Failed to save permissions:', err);
      triggerToast(err.message || 'Failed to save permissions.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasAnyPermission = (c) => {
    return c.can_edit_profile || c.can_edit_assessment || c.can_edit_action_plan;
  };

  // Status dot styles
  const getStatusBadgeStyle = (status) => {
    const s = status ? status.toLowerCase() : '';
    if (s === 'submitted') return { bg: '#ecfdf5', color: '#047857', dot: '#10b981' };
    if (s === 'resubmitted') return { bg: '#f0f9ff', color: '#0284c7', dot: '#0ea5e9' };
    if (s === 'under_review') return { bg: '#fffbeb', color: '#b45309', dot: '#f59e0b' };
    if (s === 'shortlisted') return { bg: '#fff7ed', color: '#c2410c', dot: '#f97316' };
    if (s === 'approved') return { bg: '#eff6ff', color: '#1d4ed8', dot: '#3b82f6' };
    if (s === 'rejected') return { bg: '#fef2f2', color: '#b91c1c', dot: '#ef4444' };
    return { bg: '#f1f5f9', color: '#475569', dot: '#94a3b8' };
  };

  const getStatusDisplayLabel = (status) => {
    if (!status) return 'Not Started';
    if (status.toLowerCase() === 'not_started') return 'Not Started';
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  if (loading && colleges.length === 0) {
    return <PremiumLoader message="Loading Form Configurations..." />;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <span className={styles.kicker}>Settings</span>
        <h3 className={styles.title}>Form Configurations</h3>
        <p className={styles.subtitle}>
          Manage temporary college-level form edit access, configure individual form overrides, and review submission states.
        </p>
      </div>

      {/* Control row */}
      <div className={styles.controlCard}>
        <div className={styles.searchBox}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search by institution name, code, principal or district..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Colleges List Table */}
      <div className={styles.tableCard}>
        {filteredColleges.length > 0 ? (
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th} style={{ width: '35%' }}>Institution</th>
                <th className={styles.th} style={{ width: '15%' }}>District</th>
                <th className={styles.th} style={{ width: '15%' }}>Application Status</th>
                <th className={styles.th} style={{ width: '25%' }}>Active Edit Access</th>
                <th className={styles.th} style={{ width: '10%' }}>Master Edit Switch</th>
              </tr>
            </thead>
            <tbody>
              {filteredColleges.map((c) => {
                const sStyle = getStatusBadgeStyle(c.app_status);
                const hasAccess = hasAnyPermission(c);

                return (
                  <tr key={c.id} className={styles.tr}>
                    <td className={styles.td}>
                      <div className={styles.collegeCell}>
                        <span className={styles.collegeName}>{c.name}</span>
                        <span className={styles.collegeCode}>{c.code}</span>
                      </div>
                    </td>
                    <td className={styles.td}>
                      <span className={styles.districtText}>{c.district}</span>
                    </td>
                    <td className={styles.td}>
                      <span
                        className={styles.statusBadge}
                        style={{
                          background: sStyle.bg,
                          color: sStyle.color,
                          border: `1px solid ${sStyle.dot}30`,
                        }}
                      >
                        <span className={styles.statusDot} style={{ background: sStyle.dot }} />
                        {getStatusDisplayLabel(c.app_status)}
                      </span>
                    </td>
                    <td className={styles.td}>
                      <div className={styles.activeFormsList}>
                        {c.can_edit_profile && <span className={styles.activeFormTag}>Profile (Anx I)</span>}
                        {c.can_edit_assessment && <span className={styles.activeFormTag}>Self-Assessment (Anx II)</span>}
                        {c.can_edit_action_plan && <span className={styles.activeFormTag}>Action Plan (Anx III)</span>}
                        {!hasAccess && <span className={styles.noActiveForms}>No Access</span>}
                      </div>
                    </td>
                    <td className={styles.td}>
                      <div className={styles.switchContainer}>
                        <label className={styles.switch}>
                          <input
                            type="checkbox"
                            checked={hasAccess}
                            disabled={isSubmitting}
                            onChange={(e) => handleMasterToggle(c, e.target.checked)}
                          />
                          <span className={styles.slider} />
                        </label>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className={styles.noResults}>
            <AlertCircle size={32} />
            <p>No institutions match your search criteria.</p>
            <button className={styles.resetBtn} onClick={() => setSearchQuery('')}>
              <RotateCcw size={14} /> Reset Search
            </button>
          </div>
        )}
      </div>

      {/* ── FORM PERMISSIONS DIALOG ── */}
      {activeModalCollege && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <div className={styles.modalTitleArea}>
                <h3>Edit Access Details</h3>
                <p className={styles.modalSubtitle}>{activeModalCollege.name}</p>
              </div>
              <button className={styles.closeBtn} onClick={() => setActiveModalCollege(null)}>
                <X size={20} />
              </button>
            </div>

            <div className={styles.modalBody}>
              <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 10px 0', lineHeight: 1.4 }}>
                Configure selective temporary edit permission overrides for this college's submitted application. 
                Toggling these will allow the college to modify and resubmit their values.
              </p>

              {/* Form 1: Profile */}
              <div className={styles.formRow}>
                <div className={styles.formMeta}>
                  <span className={styles.formLabel}>Annexure I: College Profile</span>
                  <span className={styles.formDesc}>Core institutional, staff, and student demographics.</span>
                </div>
                <label className={styles.switch}>
                  <input
                    type="checkbox"
                    checked={modalPermissions.profile}
                    onChange={(e) => setModalPermissions({ ...modalPermissions, profile: e.target.checked })}
                  />
                  <span className={styles.slider} />
                </label>
              </div>

              {/* Form 2: Self-Assessment */}
              <div className={styles.formRow}>
                <div className={styles.formMeta}>
                  <span className={styles.formLabel}>Annexure II: Self-Assessment Sheet</span>
                  <span className={styles.formDesc}>All 50 qualitative criteria details.</span>
                </div>
                <label className={styles.switch}>
                  <input
                    type="checkbox"
                    checked={modalPermissions.assessment}
                    onChange={(e) => setModalPermissions({ ...modalPermissions, assessment: e.target.checked })}
                  />
                  <span className={styles.slider} />
                </label>
              </div>

              {/* Form 3: Action Plan */}
              <div className={styles.formRow}>
                <div className={styles.formMeta}>
                  <span className={styles.formLabel}>Annexure III: Annual Action Plan</span>
                  <span className={styles.formDesc}>26 metric targets across 3 academic years.</span>
                </div>
                <label className={styles.switch}>
                  <input
                    type="checkbox"
                    checked={modalPermissions.actionPlan}
                    onChange={(e) => setModalPermissions({ ...modalPermissions, actionPlan: e.target.checked })}
                  />
                  <span className={styles.slider} />
                </label>
              </div>
            </div>

            <div className={styles.modalFooter}>
              <button className={styles.cancelBtn} onClick={() => setActiveModalCollege(null)}>
                Cancel
              </button>
              <button className={styles.saveBtn} onClick={handleSaveModal} disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Save Override'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FormConfigsTab;
