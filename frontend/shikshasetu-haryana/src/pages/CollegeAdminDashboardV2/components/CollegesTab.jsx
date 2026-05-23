import React, { useState, useMemo } from 'react';
import { Search, RotateCcw, AlertCircle } from 'lucide-react';
import styles from './CollegesTab.module.css';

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

  // Derive unique type values dynamically from backend payload
  const typeOptions = useMemo(() => {
    const types = new Set();
    institutions.forEach((inst) => {
      if (inst.type && inst.type !== 'Not Specified') types.add(inst.type);
    });
    return ['All', ...Array.from(types).sort()];
  }, [institutions]);

  // Premium CSS styling mappings based on dynamic backend inputs
  const getTypeBadgeClass = (typeValue, typeDisplay) => {
    const val = (typeValue || typeDisplay || '').toLowerCase().trim();
    if (val === 'government') return styles.typeGovernment;
    if (val === 'aided' || val === 'government-aided' || val === 'govt-aided') return styles.typeAided;
    if (val === 'private') return styles.typePrivate;
    if (val === 'autonomous') return styles.typeAutonomous;
    return styles.typeOther;
  };

  const getNaacBadgeClass = (grade) => {
    if (!grade || grade === '—') return styles.naacNone;
    const g = grade.trim().toUpperCase();
    if (g.startsWith('A')) return styles.naacExcellent;
    if (g.startsWith('B')) return styles.naacGood;
    if (g.startsWith('C') || g.startsWith('D')) return styles.naacAverage;
    return styles.naacNone;
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <span className={styles.kicker}>DIRECTORY</span>
        <h3 className={styles.title}>Registered Institutions</h3>
        <p className={styles.subtitle}>
          {institutions.length} institution{institutions.length !== 1 ? 's' : ''} registered across Haryana
        </p>
      </div>

      {/* Search & Filter Control Row */}
      <div className={styles.controlCard}>
        <div className={styles.searchBox}>
          <Search size={16} className={styles.searchIcon} />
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

      {/* Registry Table Card */}
      <div className={styles.tableCard}>
        {filteredInstitutions.length > 0 ? (
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>INSTITUTION</th>
                <th className={styles.th}>DISTRICT</th>
                <th className={styles.th}>TYPE</th>
                <th className={styles.th}>NAAC GRADE</th>
                <th className={styles.th}>PRINCIPAL</th>
              </tr>
            </thead>
            <tbody>
              {filteredInstitutions.map((inst) => (
                <tr key={inst.code} className={styles.tr} onClick={() => onSelectInstitution(inst)}>
                  <td className={styles.td}>
                    <div className={styles.collegeCell}>
                      <span className={styles.collegeName}>{inst.name}</span>
                      <span className={styles.collegeCode}>{inst.code}</span>
                    </div>
                  </td>
                  <td className={styles.td}>
                    <span className={styles.districtText}>{inst.district}</span>
                  </td>
                  <td className={styles.td}>
                    <span className={`${styles.typePill} ${getTypeBadgeClass(inst.typeValue, inst.type)}`}>
                      {(inst.type || 'N/A').toUpperCase()}
                    </span>
                  </td>
                  <td className={styles.td}>
                    <span className={`${styles.naacBadge} ${getNaacBadgeClass(inst.naacGrade)}`}>
                      {inst.naacGrade || '—'}
                    </span>
                  </td>
                  <td className={styles.td}>
                    <span className={styles.principalText}>
                      {inst.principalName || '—'}
                    </span>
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
