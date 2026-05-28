import React from "react";
import { Link } from "react-router-dom";
import styles from "./ShikshaSetuHero.module.css";
import officialSeal from "../../assets/hshec_logo.png";

const ShikshaSetuHero = () => {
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
                  <span className={styles.newsDate}>12 May 2026:</span> Annual
                  institutional data submission cycle for AY 2025–26 is now
                  open.
                  <span className={styles.bulletDot}>•</span>
                  <span className={styles.newsDate}>04 May 2026:</span> Revised
                  evaluation parameters for Research & Innovation.
                </span>
                <span className={styles.tickerItem} aria-hidden="true">
                  <span className={styles.bulletDot}>•</span>
                  <span className={styles.newsDate}>12 May 2026:</span> Annual
                  institutional data submission cycle for AY 2025–26 is now
                  open.
                  <span className={styles.bulletDot}>•</span>
                  <span className={styles.newsDate}>04 May 2026:</span> Revised
                  evaluation parameters for Research & Innovation.
                </span>
              </div>
            </div>
          </div>
          <a href="/notices" className={styles.moreLink}>
            More →
          </a>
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
                <h2 className={styles.brandTitle}>ShikshaSetu</h2>
                <p className={styles.subTitle}>
                  Model Sanskrit Project — Academic Compliance & Evaluation
                  Platform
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
                    <li className={styles.noticeItem}>
                      <div className={styles.noticeMeta}>
                        <span className={`${styles.pill} ${styles.pillBlue}`}>
                          NOTICE
                        </span>
                        <span className={styles.noticeDate}>12 May 2026</span>
                      </div>
                      <p className={styles.noticeText}>
                        Annual data submission cycle open for AY 2025–26.
                      </p>
                    </li>
                    <li className={styles.noticeItem}>
                      <div className={styles.noticeMeta}>
                        <span className={`${styles.pill} ${styles.pillTeal}`}>
                          CIRCULAR
                        </span>
                        <span className={styles.noticeDate}>04 May 2026</span>
                      </div>
                      <p className={styles.noticeText}>
                        Revised evaluation parameters for R&I module.
                      </p>
                    </li>
                    <li className={styles.noticeItem}>
                      <div className={styles.noticeMeta}>
                        <span className={`${styles.pill} ${styles.pillGreen}`}>
                          UPDATE
                        </span>
                        <span className={styles.noticeDate}>28 Apr 2026</span>
                      </div>
                      <p className={styles.noticeText}>
                        Dashboard v2.1 — improved filtering & analytics.
                      </p>
                    </li>
                    <li className={styles.noticeItem}>
                      <div className={styles.noticeMeta}>
                        <span className={`${styles.pill} ${styles.pillBlue}`}>
                          NOTICE
                        </span>
                        <span className={styles.noticeDate}>15 Apr 2026</span>
                      </div>
                      <p className={styles.noticeText}>
                        Mandatory faculty distribution update required.
                      </p>
                    </li>
                  </ul>
                  {/* Duplicated track for seamless vertical loop */}
                  <ul className={styles.noticeList} aria-hidden="true">
                    <li className={styles.noticeItem}>
                      <div className={styles.noticeMeta}>
                        <span className={`${styles.pill} ${styles.pillBlue}`}>
                          NOTICE
                        </span>
                        <span className={styles.noticeDate}>12 May 2026</span>
                      </div>
                      <p className={styles.noticeText}>
                        Annual data submission cycle open for AY 2025–26.
                      </p>
                    </li>
                    <li className={styles.noticeItem}>
                      <div className={styles.noticeMeta}>
                        <span className={`${styles.pill} ${styles.pillTeal}`}>
                          CIRCULAR
                        </span>
                        <span className={styles.noticeDate}>04 May 2026</span>
                      </div>
                      <p className={styles.noticeText}>
                        Revised evaluation parameters for R&I module.
                      </p>
                    </li>
                    <li className={styles.noticeItem}>
                      <div className={styles.noticeMeta}>
                        <span className={`${styles.pill} ${styles.pillGreen}`}>
                          UPDATE
                        </span>
                        <span className={styles.noticeDate}>28 Apr 2026</span>
                      </div>
                      <p className={styles.noticeText}>
                        Dashboard v2.1 — improved filtering & analytics.
                      </p>
                    </li>
                    <li className={styles.noticeItem}>
                      <div className={styles.noticeMeta}>
                        <span className={`${styles.pill} ${styles.pillBlue}`}>
                          NOTICE
                        </span>
                        <span className={styles.noticeDate}>15 Apr 2026</span>
                      </div>
                      <p className={styles.noticeText}>
                        Mandatory faculty distribution update required.
                      </p>
                    </li>
                  </ul>
                </div>
              </div>
              <div className={styles.archiveLinkWrapper}>
                <a href="/notices" className={styles.archiveLink}>
                  VIEW ARCHIVE →
                </a>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};

export default ShikshaSetuHero;
