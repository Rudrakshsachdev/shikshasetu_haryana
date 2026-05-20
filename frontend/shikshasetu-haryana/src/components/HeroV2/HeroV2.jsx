import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Landmark, ShieldCheck } from "lucide-react";
import styles from "./HeroV2.module.css";

/* ═══════════════════════════════════════════════
   DATA
   ═══════════════════════════════════════════════ */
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
  { number: "900+", label: "COLLEGES" },
  { number: "5L+", label: "STUDENTS" },
  { number: "16+", label: "ACTIVE SCHEMES" },
  { number: "22", label: "DISTRICTS COVERED" },
];

/* ═══════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════ */
const HeroV2 = () => {
  return (
    <section
      className={styles.heroSection}
      aria-label="Hero banner"
      id="hero-v2"
    >
      {/* ── Background Layers ── */}
      <div className={styles.photoBg} aria-hidden="true" />
      <div className={styles.gradientOverlay} aria-hidden="true" />
      <div className={styles.gridTexture} aria-hidden="true" />

      {/* ── Main Two-Column Content ── */}
      <div className={styles.container}>
        {/* ═══ Left Column — Text Content (55%) ═══ */}
        <div className={styles.leftColumn}>
          {/* Layer 1: Accent Bar + Institutional Label */}
          <div className={styles.accentGroup}>
            <div className={styles.accentBar} aria-hidden="true" />
            <span className={styles.accentLabel}>
              OFFICIAL PLATFORM — HARYANA STATE HIGHER EDUCATION COUNCIL
            </span>
          </div>

          {/* Layer 2: Platform Name + Main Heading */}
          <p className={styles.platformName}>ShikshaSetu</p>
          <h1 className={styles.heading}>
            Digitizing Academic Compliance for Haryana
          </h1>

          {/* Layer 3: Description Paragraph */}
          <p className={styles.description}>
            ShikshaSetu enables colleges across Haryana to submit institutional
            data through structured online forms, facilitates automated
            evaluation of key academic parameters, and provides administrators
            with powerful tools to identify eligible institutions for government
            schemes and accreditation processes.
          </p>

          {/* Layer 4: CTA Button Row */}
          <div className={styles.btnGroup}>
            <Link
              to="/auth/register"
              className={styles.primaryBtn}
              id="hero-register-btn"
            >
              REGISTER YOUR COLLEGE
              <ArrowRight size={15} strokeWidth={2.5} />
            </Link>
            <Link
              to="/dashboard"
              className={styles.secondaryBtn}
              id="hero-dashboard-btn"
            >
              EXPLORE DASHBOARD
            </Link>
          </div>

          {/* Layer 5: Statistical Counters */}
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

        {/* ═══ Right Column — Photo Reveal Window (45%) ═══ */}
        <div className={styles.rightColumn}></div>
      </div>

      {/* ── Announcement Ticker ── */}
      <div
        className={styles.tickerContainer}
        role="marquee"
        aria-label="Latest announcements"
      >
        <div className={styles.tickerBadge}>LATEST</div>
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

      {/* ── Orange Accent Strip ── */}
      <div className={styles.orangeStrip} aria-hidden="true" />
    </section>
  );
};

export default HeroV2;
