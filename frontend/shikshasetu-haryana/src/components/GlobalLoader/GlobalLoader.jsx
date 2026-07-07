import React, { useState, useEffect } from 'react';
import styles from './GlobalLoader.module.css';
import haryanaLogo from '../../assets/haryana-logo.png';
import hshecLogo from '../../assets/hshec_logo.png';


const GlobalLoader = ({ onComplete }) => {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Start exit animation after 3.2 seconds
    const exitTimer = setTimeout(() => {
      setIsExiting(true);
    }, 3200);

    // Completely remove loader after 3.7 seconds (0.5s for exit transition)
    const completeTimer = setTimeout(() => {
      onComplete();
    }, 3700);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div className={`${styles.loaderContainer} ${isExiting ? styles.exiting : ''}`}>
      <div className={styles.contentWrapper}>
        <div className={styles.logosContainer}>
          <div className={styles.logoWrapper}>
            <img src={haryanaLogo} alt="Government of Haryana Logo" className={styles.logo} />
          </div>
          <div className={styles.divider}></div>
          <div className={styles.logoWrapper}>
            <img src={hshecLogo} alt="Haryana State Higher Education Logo" className={styles.logo} />
          </div>
        </div>
        
        <div className={styles.textContainer}>
          <h1 className={styles.mainTitle}>Government of Haryana</h1>
          <h2 className={styles.subTitle}>Haryana State Higher Education Council</h2>
        </div>

        <div className={styles.loadingBarContainer}>
          <div className={styles.loadingBar}></div>
        </div>
      </div>
    </div>
  );
};

export default GlobalLoader;
