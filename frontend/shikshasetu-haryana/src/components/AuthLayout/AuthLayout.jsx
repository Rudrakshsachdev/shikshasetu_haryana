import React from 'react';
import { Shield, Building2 } from 'lucide-react';
import styles from './AuthLayout.module.css';
import haryanaLogo from '../../assets/haryana-logo.png';

const AuthLayout = ({ children, title, subtitle }) => {
  return (
    <div className={`${styles.container} animate-fade-in`}>
      {/* ── Left: Government branding panel ── */}
      <aside className={styles.leftPanel}>
        <div className={styles.brandingContent}>
          <div className={styles.emblemWrapper}>
            <img src={haryanaLogo} alt="Government of Haryana Emblem" className={styles.emblem} />
          </div>

          <h1 className={styles.portalName}>Shiksha Setu</h1>
          <div className={styles.divider}></div>
          <p className={styles.portalTagline}>
            Department of Higher Education<br />
            Government of Haryana
          </p>

          <p className={styles.portalDescription}>
            Centralized academic compliance and institutional data management portal for the state of Haryana.
          </p>

          <div className={styles.trustRow}>
            <div className={styles.trustItem}>
              <Shield size={16} strokeWidth={2.5} />
              <span>256-bit Encrypted</span>
            </div>
            <div className={styles.trustItem}>
              <Building2 size={16} strokeWidth={2.5} />
              <span>Official Govt. Portal</span>
            </div>
          </div>
        </div>

        {/* Subtle emblem watermark */}
        <img src={haryanaLogo} alt="" className={styles.bgWatermark} aria-hidden="true" />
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
