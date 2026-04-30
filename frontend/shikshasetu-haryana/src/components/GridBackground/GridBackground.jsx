import React from 'react';
import styles from './GridBackground.module.css';

const GridBackground = () => {
  return (
    <div className={styles.gridContainer} aria-hidden="true">
      <div className={styles.gridOverlay}></div>
    </div>
  );
};

export default GridBackground;
