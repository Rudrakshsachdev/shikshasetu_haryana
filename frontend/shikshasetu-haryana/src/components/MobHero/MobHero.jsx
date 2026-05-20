import React from "react";
import { Link } from "react-router-dom";
import styles from "./MobHero.module.css";
import heroBg from "../../assets/hero-campus-bg.png";

const TICKER_ITEMS = [
  {
    text: "College Data Submission Deadline: 30th June 2026",
    link: "/notices",
    linkText: "Submit Now",
  },
  {
    text: "New Scheme Guidelines Published for Academic Session 2026–27",
    link: "/notices",
    linkText: "View Now",
  },
  {
    text: "NEP 2020 Compliance Form Updated — All Institutions Must Re-submit",
    link: null,
    linkText: null,
  },
  {
    text: "Admin Dashboard Analytics Feature Now Live",
    link: "/dashboard",
    linkText: "Open Dashboard",
  },
];

const STATS = [
  { number: "900", plus: "+", label: "Colleges" },
  { number: "5L", plus: "+", label: "Students" },
  { number: "16", plus: "+", label: "Active Schemes" },
  { number: "22", plus: "", label: "Districts Covered" },
];

/* Trust badge icons */
const BookIcon = () => (
  <svg
    className={styles.trustIcon}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
  </svg>
);

const GovBuildingIcon = () => (
  <svg
    className={styles.trustIcon}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 21h18" />
    <path d="M5 21V7l8-4v18" />
    <path d="M19 21V11l-6-4" />
    <path d="M9 9h1" />
    <path d="M9 13h1" />
    <path d="M9 17h1" />
  </svg>
);

const AccessibilityIcon = () => (
  <svg
    className={styles.trustIcon}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="4" r="1" />
    <path d="m17 12-5-1-5 1" />
    <path d="m7 20 3-7" />
    <path d="m14 13 3 7" />
    <path d="M12 11v2" />
  </svg>
);

const MobHero = () => {
  return (
    <section
      className={styles.mobHeroContainer}
      aria-label="Mobile Hero banner"
    >
      {/* Background layers */}
      <div
        className={styles.bgPhoto}
        style={{ backgroundImage: `url(${heroBg})` }}
        aria-hidden="true"
      />
      <div className={styles.bgGradient} aria-hidden="true" />
      <div className={styles.bgGrid} aria-hidden="true" />

      <div className={styles.container}>
        <div className={styles.textContent}>
          {/* Accent bar + label */}
          <div className={styles.accentBar} aria-hidden="true" />
          <p className={styles.officialLabel}>Official Platform — HSHEC</p>

          <p className={styles.platformName}>ShikshaSetu</p>

          <h1 className={styles.heading}>
            Digitizing Academic Compliance for Haryana
          </h1>

          <p className={styles.description}>
            ShikshaSetu enables colleges across Haryana to submit institutional
            data through structured online forms, facilitating automated
            evaluation and government accreditation.
          </p>

          <div className={styles.btnGroup}>
            <Link to="/auth/register" className={styles.primaryBtn}>
              Register Your College
              <span className={styles.btnArrow} aria-hidden="true">
                →
              </span>
            </Link>
            <Link to="/dashboard" className={styles.secondaryBtn}>
              Explore Dashboard
            </Link>
          </div>
        </div>

        {/* Stats — 2×2 grid */}
        <div className={styles.statsRow}>
          {STATS.map((stat) => (
            <div className={styles.statItem} key={stat.label}>
              <span className={styles.statNumber}>
                {stat.number}
                {stat.plus && (
                  <span className={styles.statPlus}>{stat.plus}</span>
                )}
              </span>
              <span className={styles.statLabel}>{stat.label}</span>
            </div>
          ))}
        </div>

        {/* Trust badges */}
        <div className={styles.trustRow}>
          <span className={styles.trustBadge}>
            <BookIcon /> NEP 2020
          </span>
          <span className={styles.trustBadge}>
            <GovBuildingIcon /> GIGW
          </span>
          <span className={styles.trustBadge}>
            <AccessibilityIcon /> WCAG 2.1
          </span>
        </div>
      </div>

      {/* Ticker */}
      <div
        className={styles.tickerContainer}
        role="marquee"
        aria-label="Latest announcements"
      >
        <div className={styles.tickerBadge}>Notice</div>
        <div className={styles.tickerWrapper}>
          <div className={styles.tickerTrack}>
            {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
              <span
                className={styles.tickerItem}
                key={idx}
                aria-hidden={idx >= TICKER_ITEMS.length ? "true" : undefined}
              >
                <span className={styles.tickerDot} aria-hidden="true" />
                {item.text}
                {item.link && (
                  <Link
                    to={item.link}
                    className={styles.tickerLink}
                    tabIndex={idx >= TICKER_ITEMS.length ? -1 : 0}
                  >
                    {item.linkText}
                  </Link>
                )}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Orange accent strip */}
      <div className={styles.orangeStrip} aria-hidden="true" />
    </section>
  );
};

export default MobHero;
