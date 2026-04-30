import React from "react";
import { Link } from "react-router-dom";
import styles from "./Hero.module.css";
import heroIllustration from "../../assets/hero-illustration.png";
import GridBackground from "../GridBackground/GridBackground";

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
  { number: "900+", label: "Colleges" },
  { number: "5 Lakh+", label: "Students" },
  { number: "16+", label: "Active Schemes" },
  { number: "22", label: "Districts Covered" },
];

const Hero = () => {
  return (
    <section className={styles.heroSection} aria-label="Hero banner">
      <GridBackground />
      <div className={styles.container}>
        {/* ── Left Column: Text Content ── */}
        <div className={styles.textContent}>
          <span className={styles.badge}>
            NEP 2020 Implementation Cell — Government of Haryana
          </span>

          <p className={styles.platformName}>ShikshaSetu</p>

          <h1 className={styles.heading}>
            Digitizing{" "}
            <span className={styles.headingAccent}>Academic Compliance</span>{" "}
            for Haryana's{" "}
            <span className={styles.headingAccent}>Higher Education</span>{" "}
            Institutions
          </h1>

          <p className={styles.description}>
            ShikshaSetu enables colleges across Haryana to submit institutional
            data through structured online forms, facilitates automated
            evaluation of key academic parameters, and provides administrators
            with powerful dashboards and filtering tools to identify eligible
            institutions for government schemes and accreditation processes.
          </p>

          <div className={styles.btnGroup}>
            <Link to="/signup" className={styles.primaryBtn}>
              Register Your College
            </Link>
            <Link to="/dashboard" className={styles.secondaryBtn}>
              Explore the Dashboard
            </Link>
          </div>

          <div className={styles.statsRow}>
            {STATS.map((stat, i) => (
              <React.Fragment key={stat.label}>
                {i > 0 && (
                  <div className={styles.statDivider} aria-hidden="true" />
                )}
                <div className={styles.statItem}>
                  <span className={styles.statNumber}>{stat.number}</span>
                  <span className={styles.statLabel}>{stat.label}</span>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* ── Right Column: Illustration ── */}
        <div className={styles.visualContent}>
          <div className={styles.illustrationFrame}>
            <img
              src={heroIllustration}
              alt="ShikshaSetu platform dashboard illustration showing digital forms, charts, and academic compliance data"
              className={styles.heroImage}
              loading="eager"
            />
          </div>
        </div>
      </div>

      {/* ── Announcement Ticker ── */}
      <div className={styles.tickerContainer} role="marquee" aria-label="Latest announcements">
        <div className={styles.tickerBadge}>Latest Notices</div>
        <div className={styles.tickerWrapper}>
          <div className={styles.tickerTrack}>
            {/* Render items twice for seamless infinite scroll */}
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
    </section>
  );
};

export default Hero;
