import React from 'react';
import { ChevronRight } from 'lucide-react';
import styles from '../CollegeDashboard.module.css';

const TopFacultyLeaderboard = ({ data, onViewAll }) => {
  return (
    <div className={styles.leaderboardCard}>
      <div className={styles.leaderboardHeader}>
        <div>
          <div className={styles.leaderboardLabel}>FACULTY PERFORMANCE</div>
          <div className={styles.leaderboardTitle}>Top Faculty Leaderboard</div>
        </div>
        <button className={styles.viewAllBtn} onClick={onViewAll}>
          All faculty <ChevronRight size={14} />
        </button>
      </div>

      <table className={styles.leaderboardTable}>
        <thead>
          <tr>
            <th style={{ width: '40px' }}>Rank</th>
            <th>Name</th>
            <th>Department</th>
            <th>Quality Index</th>
          </tr>
        </thead>
        <tbody>
          {data.slice(0, 5).map((row, i) => (
            <tr key={row.id}>
              <td className={styles.collegeRank}>{i + 1}</td>
              <td className={styles.collegeNameCell}>{row.name}</td>
              <td>{row.dept}</td>
              <td>
                <div className={styles.scoreContainer}>
                  <span className={styles.scoreLabel}>{row.score}%</span>
                  <div className={styles.scoreBar}>
                    <div
                      className={styles.scoreBarFill}
                      style={{ width: `${row.score}%` }}
                    />
                  </div>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TopFacultyLeaderboard;
