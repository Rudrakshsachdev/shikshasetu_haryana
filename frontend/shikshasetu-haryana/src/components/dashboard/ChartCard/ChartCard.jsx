import React from "react";
import styles from "./ChartCard.module.css";

const ChartCard = ({ title, subtitle, children }) => {
  return (
    <section className={styles.card}>
      <header className={styles.header}>
        <h3>{title}</h3>
        {subtitle ? <p>{subtitle}</p> : null}
      </header>
      <div className={styles.body}>{children}</div>
    </section>
  );
};

export default ChartCard;
