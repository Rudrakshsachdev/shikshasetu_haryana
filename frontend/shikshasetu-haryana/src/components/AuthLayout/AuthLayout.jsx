import React from 'react';
import styles from './AuthLayout.module.css';
import haryanaLogo from '../../assets/haryana-logo.png';

const AuthLayout = ({ children, title, subtitle }) => {
  return (
    <div className={`${styles.container} animate-fade-in`}>
      {/* ── Left: Clean government branding ── */}
      <aside className={styles.leftPanel}>
        <div className={styles.brandingContent}>
          <img
            src={haryanaLogo}
            alt="Government of Haryana Emblem"
            className={styles.emblem}
          />

          <h1 className={styles.portalName}>Shiksha Setu</h1>
          <div className={styles.accentLine}></div>
          <p className={styles.portalTagline}>
            Department of Higher Education
          </p>
          <p className={styles.portalOrg}>Government of Haryana</p>

          <p className={styles.portalDescription}>
            Centralized platform for institutional academic compliance,
            data management, and reporting.
          </p>
        </div>
      </aside>

      {/* ── Right: Form panel ── */}
      <main className={styles.rightPanel}>
        <div className={styles.formWrapper}>
          {/* Mobile-only header */}
          <div className={styles.mobileHeader}>
            <img src={haryanaLogo} alt="Haryana Govt." className={styles.mobileLogo} />
            <p className={styles.mobileTitle}>Shiksha Setu — Govt. of Haryana</p>
          </div>

          {/* Form card */}
          <div className={styles.card}>
            <header className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>{title}</h2>
              <p className={styles.cardSubtitle}>{subtitle}</p>
            </header>
            {children}
          </div>

          <footer className={styles.pageFooter}>
            <p>© {new Date().getFullYear()} Department of Higher Education, Haryana. All rights reserved.</p>
          </footer>
        </div>
      </main>
    </div>
  );
};

export default AuthLayout;
