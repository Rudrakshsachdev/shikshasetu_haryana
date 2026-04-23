import React from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import styles from "./SummaryCard.module.css";

const SummaryCard = ({ title, value, trend, trendUp = true }) => {
  return (
    <article className={styles.card}>
      <p className={styles.title}>{title}</p>
      <h3 className={styles.value}>{value}</h3>
      <div className={`${styles.trend} ${trendUp ? styles.up : styles.down}`}>
        {trendUp ? <TrendingUp size={15} /> : <TrendingDown size={15} />}
        <span>{trend}</span>
      </div>
    </article>
  );
};

export default SummaryCard;
