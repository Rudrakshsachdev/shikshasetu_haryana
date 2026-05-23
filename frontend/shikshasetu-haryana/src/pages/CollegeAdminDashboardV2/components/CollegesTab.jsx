import React, { useState, useMemo } from 'react';
import { Search, RotateCcw, AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';
import styles from '../CollegeAdminDashboardV2.module.css';

const InstitutionsTab = ({
  institutions = [],
  onSelectInstitution = () => {},
  searchQuery: externalSearchQuery,
  setSearchQuery: externalSetSearchQuery,
}) => {
  const [localSearchQuery, setLocalSearchQuery] = useState('');
  const searchQuery = externalSearchQuery !== undefined ? externalSearchQuery : localSearchQuery;
  const setSearchQuery = externalSetSearchQuery !== undefined ? externalSetSearchQuery : setLocalSearchQuery;
  const [typeFilter, setTypeFilter] = useState('All');

  const filteredInstitutions = useMemo(() => {
    return institutions.filter((inst) => {
      const matchesSearch =
        (inst.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (inst.district || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (inst.code || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (inst.principalName || '').toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesType =
        typeFilter === 'All' ||
        (inst.type || '').toLowerCase() === typeFilter.toLowerCase() ||
        (inst.typeValue || '').toLowerCase() === typeFilter.toLowerCase();
      return matchesSearch && matchesType;
    });
  }, [institutions, searchQuery, typeFilter]);

  // Derive unique type values from data
  const typeOptions = useMemo(() => {
    const types = new Set();
    institutions.forEach((inst) => {
      if (inst.type && inst.type !== 'Not Specified') types.add(inst.type);
    });
    return ['All', ...Array.from(types).sort()];
  }, [institutions]);

  return (
    <div className={styles.tabContentContainer}>
      <div className={styles.statsOverviewHeader}>
        <div className={styles.filterLeft}>
          <span className={styles.sectionKicker}>DIRECTORY</span>
          <h3 className={styles.sectionMainTitle}>Registered Institutions</h3>
          <p className={styles.sectionSubtitle}>
            {institutions.length} institution{institutions.length !== 1 ? 's' : ''} registered across Haryana
          </p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className={styles.searchFilterCard}>
        <div className={styles.searchBox} style={{ border: 'none', background: '#f8fafc', flex: 1, marginRight: '16px' }}>
          <Search size={16} className={styles.searchIcon} style={{ color: '#94a3b8' }} />
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search by institution name, district, or code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className={styles.filterTabs}>
          {typeOptions.map((type) => (
            <button
              key={type}
              className={`${styles.filterTab} ${typeFilter === type ? styles.filterTabActive : ''}`}
              onClick={() => setTypeFilter(type)}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Institutions Table */}
      <div className={styles.directoryTableCard}>
        {filteredInstitutions.length > 0 ? (
          <table className={styles.directoryTable}>
            <thead>
              <tr>
                <th>INSTITUTION</th>
                <th>DISTRICT</th>
                <th>TYPE</th>
                <th>NAAC</th>
                <th>PRINCIPAL</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {filteredInstitutions.map((inst) => (
                <tr key={inst.code} className={styles.directoryRow} onClick={() => onSelectInstitution(inst)}>
                  <td>
                    <div className={styles.collegeCell}>
                      <span className={styles.collegeNameText}>{inst.name}</span>
                      <span className={styles.collegeCodeText}>{inst.code}</span>
                    </div>
                  </td>
                  <td>
                    <span className={styles.districtText}>{inst.district}</span>
                  </td>
                  <td>
                    <span className={`${styles.typePill} ${styles[`type${(inst.typeValue || '').charAt(0).toUpperCase() + (inst.typeValue || '').slice(1)}`] || ''}`}>
                      {(inst.type || 'N/A').toUpperCase()}
                    </span>
                  </td>
                  <td>
                    <span className={styles.gradeBadgeText}>{inst.naacGrade || '—'}</span>
                  </td>
                  <td>
                    <span style={{ fontSize: '13px', color: '#475569', fontWeight: '500' }}>
                      {inst.principalName || '—'}
                    </span>
                  </td>
                  <td>
                    {inst.isVerified ? (
                      <span className={styles.verifiedBadge}>
                        <CheckCircle2 size={12} /> Verified
                      </span>
                    ) : (
                      <span className={styles.pendingBadge}>
                        <ShieldCheck size={12} /> Pending
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className={styles.noResults}>
            <AlertCircle size={32} />
            <p>No institutions match your search and filter criteria.</p>
            <button
              className={styles.resetBtn}
              onClick={() => {
                setSearchQuery('');
                setTypeFilter('All');
              }}
            >
              <RotateCcw size={14} /> Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default InstitutionsTab;
