import React from "react";
import styles from "./IndianFlagStrip.module.css";

const IndianFlagStrip = () => {
  return (
    <div className={styles.flagStrip} aria-hidden="true" id="indian-flag-strip">
      <div className={`${styles.flagSection} ${styles.saffron}`} />
      <div className={`${styles.flagSection} ${styles.white}`} />
      <div className={`${styles.flagSection} ${styles.green}`} />
    </div>
  );
};

export default IndianFlagStrip;
