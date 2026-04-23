import React from "react";
import styles from "./DataTable.module.css";

const getStatusClass = (status) => {
  if (status === "Eligible") return styles.statusGood;
  if (status === "Review") return styles.statusReview;
  return styles.statusPending;
};

const DataTable = ({ columns, rows }) => {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key}>{column.label}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              {columns.map((column) => {
                const value = row[column.key];
                if (column.key === "status") {
                  return (
                    <td key={column.key}>
                      <span
                        className={`${styles.statusChip} ${getStatusClass(value)}`}
                      >
                        {value}
                      </span>
                    </td>
                  );
                }
                return <td key={column.key}>{value}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
