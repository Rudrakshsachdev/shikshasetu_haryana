import React from 'react';
import { ChevronRight } from 'lucide-react';
import styles from '../CollegeDashboard.module.css';

const RecentExamPerformance = ({ data, onViewSchedules }) => {
  return (
    <div className={styles.leaderboardCard}>
      <div className={styles.leaderboardHeader}>
        <div>
          <div className={styles.leaderboardLabel}>EXAMINATIONS</div>
          <div className={styles.leaderboardTitle}>Recent Exam Performance</div>
        </div>
        <button className={styles.viewAllBtn} onClick={onViewSchedules}>
          View schedules <ChevronRight size={14} />
        </button>
      </div>

      <table className={styles.leaderboardTable}>
        <thead>
          <tr>
            <th>Student Name</th>
            <th>Subject Title</th>
            <th>Marks</th>
            <th>Grade</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i}>
              <td className={styles.collegeNameCell}>{row.name}</td>
              <td>{row.subject}</td>
              <td style={{ fontWeight: 700 }}>{row.marks}/100</td>
              <td>
                <span className={`${styles.gradeBadge} ${styles[row.grade.replace('+', '_plus').replace('+', '_plus')]}`}>
                  {row.grade}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default RecentExamPerformance;
