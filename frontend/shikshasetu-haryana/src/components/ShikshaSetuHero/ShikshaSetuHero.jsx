import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import styles from "./ShikshaSetuHero.module.css";
import officialSeal from "../../assets/hshec_logo.png";
import { fetchPublicNewsNotices } from "../../services/api";

const ShikshaSetuHero = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHeroData = async () => {
      try {
        const data = await fetchPublicNewsNotices();
        setItems(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to load hero section notices:", err);
      } finally {
        setLoading(false);
      }
    };
    loadHeroData();
  }, []);

  const formatDate = (isoStr) => {
    try {
      const d = new Date(isoStr);
      if (isNaN(d.getTime())) return "Recent";
      return d.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "Recent";
    }
  };

  const getPillClass = (badgeText) => {
    const txt = (badgeText || "").toLowerCase();
    if (txt.includes("circular")) return styles.pillTeal;
    if (txt.includes("update") || txt.includes("scheme"))
      return styles.pillGreen;
    return styles.pillBlue; // default notice
  };

  // Safe fallback arrays if backend is loading or empty
  const activeItems =
    items.length > 0
      ? items
      : [
          {
            id: 1,
            title: "Annual data submission cycle open for AY 2025–26.",
            publish_date: "2026-05-12T00:00:00",
            badge_text: "NOTICE",
            category: "notice",
          },
          {
            id: 2,
            title: "Revised evaluation parameters for Research & Innovation.",
            publish_date: "2026-05-04T00:00:00",
            badge_text: "CIRCULAR",
            category: "notice",
          },
          {
            id: 3,
            title: "Dashboard v2.1 — improved filtering & analytics.",
            publish_date: "2026-04-28T00:00:00",
            badge_text: "UPDATE",
            category: "notice",
          },
        ];

  return (
    <section
      className={styles.heroSection}
      aria-label="ShikshaSetu landing section"
      id="shikshasetu-hero"
    >
      {/* ════════════ Announcement Bar ════════════ */}
      <div className={styles.announcementBar}>
        <div className={styles.announcementInner}>
          <div className={styles.announcementLeft}>
            <span className={styles.whatsNewBadge}>WHAT'S NEW</span>
            <div className={styles.tickerTextWrapper}>
              <div className={styles.tickerTrack}>
                <span className={styles.tickerItem}>
                  {activeItems.slice(0, 5).map((item, idx) => (
                    <React.Fragment key={item.id}>
                      {idx > 0 && <span className={styles.bulletDot}>•</span>}
                      <span className={styles.newsDate}>
                        {formatDate(item.publish_date)}:
                      </span>{" "}
                      {item.title}
                    </React.Fragment>
                  ))}
                </span>
                <span className={styles.tickerItem} aria-hidden="true">
                  {activeItems.slice(0, 5).map((item, idx) => (
                    <React.Fragment key={`dup-${item.id}`}>
                      <span className={styles.bulletDot}>•</span>
                      <span className={styles.newsDate}>
                        {formatDate(item.publish_date)}:
                      </span>{" "}
                      {item.title}
                    </React.Fragment>
                  ))}
                </span>
              </div>
            </div>
          </div>
          <Link to="/auth/login" className={styles.moreLink}>
            More →
          </Link>
        </div>
      </div>

      {/* ════════════ Main Content Row ════════════ */}
      <div className={styles.contentContainer}>
        <div className={styles.heroGrid}>
          {/* Left Card: ~65% width */}
          <article className={styles.leftCard}>
            <div className={styles.cardHeader}>
              <span className={styles.headerLabel}>OFFICIAL PORTAL</span>
              <span className={styles.headerRef}>REF: HSHEC/MSP/2025-26</span>
            </div>
            <div className={styles.cardBody}>
              <div className={styles.sealColumn}>
                <div className={styles.sealWrapper}>
                  <img
                    src={officialSeal}
                    alt="HSHEC Official Seal"
                    className={styles.officialSealImage}
                  />
                  <span className={styles.sealCaption}>OFFICIAL SEAL</span>
                </div>
              </div>
              <div className={styles.textColumn}>
                <span className={styles.councilLabel}>
                  HARYANA STATE HIGHER EDUCATION COUNCIL
                </span>
                <h2 className={styles.brandTitle}>MSCMEP</h2>
                <p className={styles.subTitle}>
                  Model Sanskriti's College — Monitoring & Evaluation Portal
                </p>
                <p className={styles.description}>
                  An official initiative of the Department of Higher Education,
                  Government of Haryana to enable affiliated colleges to submit
                  institutional data through structured online forms — replacing
                  document-heavy processes with a transparent, automated and
                  verifiable workflow.
                </p>
                <p className={styles.sanskritQuote}>
                  "सा विद्या या विमुक्तये" — That is knowledge which liberates.
                </p>
                <div className={styles.actionButtons}>
                  <Link
                    to="/auth/register"
                    className={`${styles.btn} ${styles.btnNavy}`}
                    id="btn-register"
                  >
                    Register Institution
                  </Link>
                  <Link
                    to="/auth/login"
                    className={`${styles.btn} ${styles.btnOrange}`}
                    id="btn-login"
                  >
                    Institution Login
                  </Link>
                  <a
                    href="/manual.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${styles.btn} ${styles.btnOutline}`}
                    id="btn-manual"
                  >
                    User Manual (PDF)
                  </a>
                </div>
              </div>
            </div>
          </article>

          {/* Right Panel: ~35% width */}
          <aside className={styles.rightPanel}>
            <div className={styles.panelHeader}>
              <span>NOTICES & CIRCULARS</span>
              <span className={styles.newBadge}>NEW</span>
            </div>
            <div className={styles.panelBody}>
              <div className={styles.noticeListWrapper}>
                <div className={styles.noticeListTrack}>
                  <ul className={styles.noticeList}>
                    {activeItems.map((item) => (
                      <li
                        className={styles.noticeItem}
                        key={item.id}
                        onClick={() => {
                          if (item.cloudinary_url) {
                            window.open(item.cloudinary_url, "_blank");
                          } else if (item.external_link) {
                            window.open(item.external_link, "_blank");
                          }
                        }}
                        style={{
                          cursor:
                            item.cloudinary_url || item.external_link
                              ? "pointer"
                              : "default",
                        }}
                      >
                        <div className={styles.noticeMeta}>
                          <span
                            className={`${styles.pill} ${getPillClass(item.badge_text || "notice")}`}
                          >
                            {item.badge_text || "Notice"}
                          </span>
                          <span className={styles.noticeDate}>
                            {formatDate(item.publish_date)}
                          </span>
                        </div>
                        <p className={styles.noticeText}>{item.title}</p>
                      </li>
                    ))}
                  </ul>
                  {/* Duplicated track for seamless vertical loop */}
                  <ul className={styles.noticeList} aria-hidden="true">
                    {activeItems.map((item) => (
                      <li
                        className={styles.noticeItem}
                        key={`dup-v-${item.id}`}
                        onClick={() => {
                          if (item.cloudinary_url) {
                            window.open(item.cloudinary_url, "_blank");
                          } else if (item.external_link) {
                            window.open(item.external_link, "_blank");
                          }
                        }}
                        style={{
                          cursor:
                            item.cloudinary_url || item.external_link
                              ? "pointer"
                              : "default",
                        }}
                      >
                        <div className={styles.noticeMeta}>
                          <span
                            className={`${styles.pill} ${getPillClass(item.badge_text || "notice")}`}
                          >
                            {item.badge_text || "Notice"}
                          </span>
                          <span className={styles.noticeDate}>
                            {formatDate(item.publish_date)}
                          </span>
                        </div>
                        <p className={styles.noticeText}>{item.title}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className={styles.archiveLinkWrapper}>
                <Link to="/auth/login" className={styles.archiveLink}>
                  VIEW ARCHIVE →
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};
export default ShikshaSetuHero;
