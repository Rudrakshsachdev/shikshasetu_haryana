import React from "react";
import { Link } from "react-router-dom";
import {
  Phone,
  Mail,
  MapPin,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import styles from "./Footer.module.css";
import haryanaLogo from "../../assets/haryana-logo.png";

/* ═══════════════════════════════════════════════
   DATA
   ═══════════════════════════════════════════════ */
const QUICK_LINKS = [
  { label: "Home", to: "/" },
  { label: "About HSHEC", to: "/about" },
  { label: "Schemes & Programs", to: "/schemes" },
  { label: "College Directory", to: "/colleges" },
  { label: "Notices & Circulars", to: "/notices" },
  { label: "Dashboard", to: "/dashboard" },
  { label: "NEP 2020 Resources", to: "/nep-2020" },
  { label: "Research & Innovation", to: "/research" },
  { label: "Contact Us", to: "/contact" },
  { label: "Administrator Login", to: "/login" },
];

const IMPORTANT_LINKS = [
  { label: "Ministry of Education", href: "https://www.education.gov.in" },
  { label: "UGC Official Portal", href: "https://www.ugc.gov.in" },
  { label: "NAAC Accreditation Portal", href: "https://www.naac.gov.in" },
  { label: "AICTE Portal", href: "https://www.aicte-india.org" },
  { label: "Haryana Govt. Website", href: "https://haryana.gov.in" },
  { label: "National Scholarship Portal", href: "https://scholarships.gov.in" },
  { label: "DigiLocker", href: "https://digilocker.gov.in" },
  { label: "India Results Portal", href: "https://indiaresults.com" },
];

const RECENT_NOTICES = [
  { day: "25", month: "Apr", title: "Annual Performance Report Submission Extended to 15th July", isNew: true },
  { day: "22", month: "Apr", title: "Circular No. 47/2026: Revised Faculty-Student Ratio Methodology", isNew: true },
  { day: "18", month: "Apr", title: "Empanelment of Technology Partners for ShikshaSetu Phase 2", isNew: false },
  { day: "15", month: "Apr", title: "Shortlisted Colleges for Excellence in Research Scheme 2026", isNew: false },
  { day: "12", month: "Apr", title: "Mandatory Upload of NAAC Accreditation Certificate by 10th June", isNew: false },
];

const STATS = [
  { number: "900+", label: "Affiliated Colleges" },
  { number: "5 Lakh+", label: "Students Covered" },
  { number: "50+", label: "Active Schemes" },
  { number: "22", label: "Districts of Haryana" },
];

const UTILITY_LINKS = [
  { label: "Screen Reader Access", to: "#" },
  { label: "Skip to Main Content", to: "#main" },
  { label: "Sitemap", to: "/sitemap" },
  { label: "Feedback", to: "/feedback" },
  { label: "Help", to: "/help" },
];

const POLICY_LINKS = [
  { label: "Privacy Policy", to: "/privacy" },
  { label: "Terms of Use", to: "/terms" },
  { label: "Accessibility Statement", to: "/accessibility" },
  { label: "Website Policy", to: "/website-policy" },
  { label: "Disclaimer", to: "/disclaimer" },
];

/* Simple inline SVG icons for social media */
const TwitterIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4l11.733 16h4.267l-11.733 -16z" /><path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
  </svg>
);
const FacebookIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);
const YoutubeIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
    <path d="m10 15 5-3-5-3z" />
  </svg>
);
const LinkedinIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" /><circle cx="4" cy="4" r="2" />
  </svg>
);

/* ═══════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════ */
const Footer = () => {
  const currentDate = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <footer className={styles.footer}>

      {/* ── TIER 1: Utility Bar ── */}
      <div className={styles.utilityBar}>
        <div className={styles.utilityInner}>
          <ul className={styles.utilityLinks}>
            {UTILITY_LINKS.map((link) => (
              <li key={link.label}>
                <Link to={link.to}>{link.label}</Link>
              </li>
            ))}
          </ul>
          <span className={styles.utilityDate}>
            <strong>Last Updated:</strong> {currentDate}
          </span>
        </div>
      </div>

      {/* ── TIER 2: Branding Block ── */}
      <div className={styles.brandingBar}>
        <div className={styles.brandingInner}>
          {/* Seal */}
          <div className={styles.sealWrap}>
            <img src={haryanaLogo} alt="Haryana Government Emblem" />
          </div>

          {/* Center Text */}
          <div className={styles.brandingText}>
            <p className={styles.brandingGov}>Government of Haryana</p>
            <p className={styles.brandingName}>ShikshaSetu</p>
            <p className={styles.brandingCouncil}>
              Haryana State Higher Education Council · हरियाणा राज्य उच्चतर शिक्षा परिषद्
            </p>
            <span className={styles.nepBadge}>NEP 2020 Implementation Cell</span>
          </div>

          {/* Compliance Badges */}
          <div className={styles.complianceBadges}>
            <span className={styles.compBadge}>GIGW Compliant</span>
            <span className={styles.compBadge}>WCAG 2.1 AA</span>
          </div>
        </div>
      </div>

      {/* Orange Strip */}
      <div className={styles.orangeStrip} aria-hidden="true" />

      {/* ── TIER 3: Main Link Columns ── */}
      <div className={styles.mainArea}>
        <div className={styles.mainGrid}>

          {/* Column 1: About */}
          <div>
            <h3 className={styles.colHeading}>About ShikshaSetu</h3>
            <p className={styles.aboutText}>
              ShikshaSetu is the Haryana State Higher Education Council's official
              digital platform for academic compliance, institutional data submission,
              and NEP 2020 evaluation — enabling structured governance across all
              affiliated colleges in 22 districts of Haryana.
            </p>

            <div className={styles.contactRow}>
              <Phone size={13} className={styles.contactIcon} />
              <span>0172-2560888</span>
            </div>
            <div className={styles.contactRow}>
              <Mail size={13} className={styles.contactIcon} />
              <a href="mailto:info@hshec.gov.in">info@hshec.gov.in</a>
            </div>
            <div className={styles.contactRow}>
              <MapPin size={13} className={styles.contactIcon} />
              <span>HSHEC, Sector 17, Chandigarh, Haryana 160017</span>
            </div>

            <div className={styles.socialRow}>
              <a href="#" className={styles.socialBtn} aria-label="Twitter"><TwitterIcon /></a>
              <a href="#" className={styles.socialBtn} aria-label="Facebook"><FacebookIcon /></a>
              <a href="#" className={styles.socialBtn} aria-label="YouTube"><YoutubeIcon /></a>
              <a href="#" className={styles.socialBtn} aria-label="LinkedIn"><LinkedinIcon /></a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className={styles.colHeading}>Quick Links</h3>
            <ul className={styles.linkList}>
              {QUICK_LINKS.map((link) => (
                <li key={link.label}>
                  <Link to={link.to}>
                    <span className={styles.bulletDot} aria-hidden="true" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Important Links */}
          <div>
            <h3 className={styles.colHeading}>Important Links</h3>
            <ul className={styles.linkList}>
              {IMPORTANT_LINKS.map((link) => (
                <li key={link.label}>
                  <a href={link.href} target="_blank" rel="noopener noreferrer">
                    <span className={styles.bulletDot} aria-hidden="true" />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Recent Notices */}
          <div>
            <h3 className={styles.colHeading}>Recent Notices</h3>
            {RECENT_NOTICES.map((notice, idx) => (
              <div key={idx} className={styles.noticeItem}>
                <div className={styles.noticeDateBlock}>
                  <span className={styles.noticeDay}>{notice.day}</span>
                  <span className={styles.noticeMonth}>{notice.month}</span>
                </div>
                <span className={styles.noticeTitle}>
                  {notice.title}
                  {notice.isNew && <span className={styles.newBadge}>NEW</span>}
                </span>
              </div>
            ))}
            <Link to="/notices" className={styles.viewAllLink}>
              View All Notices <ArrowRight size={13} />
            </Link>
          </div>

        </div>
      </div>

      {/* ── TIER 4: Statistics Strip ── */}
      <div className={styles.statsStrip}>
        <div className={styles.statsGrid}>
          {STATS.map((stat, idx) => (
            <div key={idx} className={styles.statItem}>
              <div className={styles.statNumber}>{stat.number}</div>
              <div className={styles.statLabel}>{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── TIER 5: Copyright Bar ── */}
      <div className={styles.copyrightBar}>
        <div className={styles.copyrightInner}>
          <p className={styles.copyrightText}>
            © <span>2025</span> <span>Haryana State Higher Education Council</span>,
            Government of Haryana. All rights reserved.
          </p>
          <ul className={styles.policyLinks}>
            {POLICY_LINKS.map((link) => (
              <li key={link.label}>
                <Link to={link.to}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── TIER 6: Disclaimer Bar ── */}
      <div className={styles.disclaimerBar}>
        <p className={styles.disclaimerText}>
          This is the official portal of the Haryana State Higher Education Council
          under the Government of Haryana. Content on this website is published and
          managed by HSHEC. For any queries, please contact the Web Information Manager.
          Best viewed in Chrome, Firefox, and Edge at 1024×768 resolution or above.
        </p>
      </div>

    </footer>
  );
};

export default Footer;
