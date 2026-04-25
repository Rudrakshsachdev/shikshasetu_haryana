import React from "react";
import { Link } from "react-router-dom";
import {
  ChevronRight,
  ArrowRight,
  Download,
  ExternalLink,
} from "lucide-react";
import styles from "./LatestNews.module.css";

/* ═══════════════════════════════════════════════
   DATA — Featured News Cards
   ═══════════════════════════════════════════════ */
const FEATURED_NEWS = [
  {
    id: 1,
    category: "Scheme Update",
    categoryClass: "badgeScheme",
    timestamp: "24 Apr 2026",
    headline:
      "College Data Submission Window Now Open — All Affiliated Institutions Must Submit NEP 2020 Compliance Data by 30th June 2026",
    excerpt:
      "The Haryana State Higher Education Council has opened the online submission window on ShikshaSetu for all affiliated colleges to enter their academic, faculty, student, and infrastructure data for the current evaluation cycle.",
    hasDownload: true,
    featured: true,
  },
  {
    id: 2,
    category: "Circular",
    categoryClass: "badgeCircular",
    timestamp: "20 Apr 2026",
    headline:
      "Guidelines for Faculty Qualification Data Entry Updated — Refer to Revised FR4 Submission Format",
    excerpt:
      "The council has released updated guidelines for entering faculty qualification details in the structured data submission forms, effective immediately for the current academic year.",
    hasDownload: true,
    featured: false,
  },
  {
    id: 3,
    category: "Academic Calendar",
    categoryClass: "badgeCalendar",
    timestamp: "15 Apr 2026",
    headline:
      "NEP 2020 Implementation Review Meeting Scheduled for All Principal Stakeholders — District-Wise Sessions Announced",
    excerpt:
      "The Higher Education Council has announced a series of district-level review meetings to assess the progress of NEP 2020 implementation across colleges registered on the ShikshaSetu platform.",
    hasDownload: false,
    featured: false,
  },
];

/* ═══════════════════════════════════════════════
   DATA — Notices Panel
   ═══════════════════════════════════════════════ */
const NOTICES = [
  {
    id: 1,
    day: "25",
    month: "Apr",
    title: "Notification: Annual Performance Report Submission Extended to 15th July",
    tag: "Circular",
    isNew: true,
  },
  {
    id: 2,
    day: "22",
    month: "Apr",
    title: "Circular No. 47/2026: Revised Faculty-Student Ratio Calculation Methodology",
    tag: "Circular",
    isNew: true,
  },
  {
    id: 3,
    day: "18",
    month: "Apr",
    title: "Tender: Empanelment of Technology Partners for ShikshaSetu Phase 2",
    tag: "Tender",
    isNew: false,
  },
  {
    id: 4,
    day: "15",
    month: "Apr",
    title: "Result: Shortlisted Colleges for Excellence in Research Scheme 2026",
    tag: "Result",
    isNew: false,
  },
  {
    id: 5,
    day: "12",
    month: "Apr",
    title: "Notice: Mandatory Upload of NAAC Accreditation Certificate by 10th June",
    tag: "Academic",
    isNew: false,
  },
  {
    id: 6,
    day: "08",
    month: "Apr",
    title: "Circular: District-wise Data Verification Camp Schedule Released",
    tag: "Circular",
    isNew: false,
  },
  {
    id: 7,
    day: "03",
    month: "Apr",
    title: "Academic Calendar: Odd Semester Start Dates for Affiliated Colleges Announced",
    tag: "Academic",
    isNew: false,
  },
];

/* ═══════════════════════════════════════════════
   DATA — Urgent Ticker
   ═══════════════════════════════════════════════ */
const TICKER_ITEMS = [
  "Last Date for NEP Compliance Submission: 30th June 2026 — Submit Now on ShikshaSetu",
  "New Scheme Guidelines Released — Download Circular No. 47/2026 from Notices Section",
  "District-wise Data Verification Camps Starting 1st May — College Representatives Must Attend",
];

/* ═══════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════ */
const LatestNews = () => {
  return (
    <section className={styles.section} aria-label="Latest News and Notices">
      <div className={styles.container}>
        {/* ── Section Header ── */}
        <div className={styles.sectionHeader}>
          <div className={styles.headerTop}>
            <div className={styles.headerLeft}>
              <div className={styles.accentBar} aria-hidden="true" />
              <h2 className={styles.sectionTitle}>Latest News & Notices</h2>
              <p className={styles.sectionSubtitle}>
                Stay updated with the latest circulars, announcements, and scheme
                notifications from the Haryana State Higher Education Council.
              </p>
            </div>
            <Link to="/notices" className={styles.viewAllDesktop}>
              View All Notices <ChevronRight size={16} />
            </Link>
          </div>
          <Link to="/notices" className={styles.viewAllMobile}>
            View All Notices <ChevronRight size={16} />
          </Link>
        </div>

        {/* ── Two-Column Layout ── */}
        <div className={styles.columns}>
          {/* LEFT: Featured News */}
          <div className={styles.leftCol}>
            {FEATURED_NEWS.map((news) => (
              <article
                key={news.id}
                className={`${styles.newsCard} ${
                  news.featured ? styles.newsCardFeatured : ""
                }`}
              >
                <div className={styles.cardMeta}>
                  <span
                    className={`${styles.badge} ${
                      styles[news.categoryClass]
                    }`}
                  >
                    {news.category}
                  </span>
                  <time className={styles.timestamp}>{news.timestamp}</time>
                </div>
                <h3 className={styles.newsHeadline}>{news.headline}</h3>
                <p className={styles.newsExcerpt}>{news.excerpt}</p>
                <div className={styles.cardDivider} />
                <div className={styles.cardActions}>
                  <Link to="/notices" className={styles.readMore}>
                    Read More <ArrowRight size={14} />
                  </Link>
                  {news.hasDownload && (
                    <button
                      className={styles.downloadBtn}
                      aria-label="Download circular PDF"
                    >
                      <Download size={14} />
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>

          {/* RIGHT: Notices Panel */}
          <div className={styles.rightCol}>
            <div className={styles.noticesPanel}>
              <div className={styles.panelHeader}>
                <span className={styles.panelTitle}>
                  Notices & Announcements
                </span>
                <span className={styles.liveDot} aria-label="Live updates" />
              </div>

              <div className={styles.noticesList}>
                {NOTICES.map((notice) => (
                  <div key={notice.id} className={styles.noticeItem}>
                    <div className={styles.dateBlock}>
                      <span className={styles.dateDay}>{notice.day}</span>
                      <span className={styles.dateMonth}>{notice.month}</span>
                    </div>
                    <div className={styles.noticeContent}>
                      <div className={styles.noticeTitleRow}>
                        <span className={styles.noticeTitle}>
                          {notice.title}
                        </span>
                        {notice.isNew && (
                          <span className={styles.newBadge}>NEW</span>
                        )}
                      </div>
                      <span className={styles.noticeTag}>{notice.tag}</span>
                    </div>
                    <ExternalLink
                      size={14}
                      className={styles.noticeLinkIcon}
                    />
                  </div>
                ))}
              </div>

              <div className={styles.panelFooter}>
                <Link to="/notices" className={styles.panelFooterLink}>
                  View All Notices <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* ── Urgent Ticker Strip ── */}
        <div className={styles.tickerStrip} role="marquee" aria-label="Urgent notices">
          <div className={styles.tickerBadge}>Urgent</div>
          <div className={styles.tickerWrapper}>
            <div className={styles.tickerTrack}>
              {/* Render twice for seamless loop */}
              {[...TICKER_ITEMS, ...TICKER_ITEMS].map((text, idx) => (
                <span
                  key={idx}
                  className={styles.tickerText}
                  aria-hidden={idx >= TICKER_ITEMS.length ? "true" : undefined}
                >
                  <span className={styles.tickerDot} aria-hidden="true" />
                  {text}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LatestNews;
