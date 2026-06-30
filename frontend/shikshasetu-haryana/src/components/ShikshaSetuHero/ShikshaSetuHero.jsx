import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import styles from "./ShikshaSetuHero.module.css";
import officialSeal from "../../assets/hshec_logo.png";
import { fetchPublicNewsNotices, fetchHeroConfig } from "../../services/api";

const ShikshaSetuHero = ({ newsNotices = [], loading = true }) => {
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

  const [selectedNotice, setSelectedNotice] = useState(null);
  const [heroConfig, setHeroConfig] = useState({
    heading: "MSCMEP",
    subheading: "Model Sanskriti's College — Monitoring & Evaluation Portal",
    description: "An official initiative of the Department of Higher Education, Government of Haryana to enable affiliated colleges to submit institutional data through structured online forms — replacing document-heavy processes with a transparent, automated and verifiable workflow.",
    brand_seal_cloudinary_url: "",
    cta_register_text: "Register Institution",
    cta_login_text: "Institution Login",
    cta_manual_text: "User Manual"
  });

  useEffect(() => {
    fetchHeroConfig()
      .then(res => {
        if (res && res.success && res.data) {
          setHeroConfig(res.data);
        }
      })
      .catch(err => {
        console.error("Failed to fetch hero configuration:", err);
      });
  }, []);

  const activeItems = newsNotices;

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
              {loading ? (
                <div 
                  className={`${styles.shimmerDark}`} 
                  style={{ height: "14px", width: "300px", borderRadius: "3px" }}
                />
              ) : activeItems.length > 0 ? (
                <div className={styles.tickerTrack}>
                  <span className={styles.tickerItem}>
                    {activeItems.slice(0, 5).map((item, idx) => (
                      <React.Fragment key={item.id}>
                        {idx > 0 && <span className={styles.bulletDot}>•</span>}
                        <span className={styles.newsDate}>
                          {formatDate(item.publish_date)}:
                        </span>{" "}
                        <span style={{ cursor: "pointer" }} onClick={() => setSelectedNotice(item)}>
                          {item.title}
                        </span>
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
                        <span style={{ cursor: "pointer" }} onClick={() => setSelectedNotice(item)}>
                          {item.title}
                        </span>
                      </React.Fragment>
                    ))}
                  </span>
                </div>
              ) : (
                <span className={styles.emptyStateBar}>No news available at the moment.</span>
              )}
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
                    src={heroConfig.brand_seal_cloudinary_url || officialSeal}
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
                <h2 className={styles.brandTitle}>{heroConfig.heading}</h2>
                <p className={styles.subTitle}>
                  {heroConfig.subheading}
                </p>
                <p className={styles.description}>
                  {heroConfig.description}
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
                    {heroConfig.cta_register_text}
                  </Link>
                  <Link
                    to="/auth/login"
                    className={`${styles.btn} ${styles.btnOrange}`}
                    id="btn-login"
                  >
                    {heroConfig.cta_login_text}
                  </Link>
                  <Link
                    to="/user-manual"
                    className={`${styles.btn} ${styles.btnOutline}`}
                    id="btn-manual"
                  >
                    {heroConfig.cta_manual_text}
                  </Link>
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
                {loading ? (
                  <div className={styles.noticeList}>
                    {[1, 2, 3].map((idx) => (
                      <div key={idx} className={styles.skeletonNotice}>
                        <div className={styles.noticeMeta}>
                          <span className={`${styles.skeletonPill} ${styles.shimmerLight}`} />
                          <span className={`${styles.skeletonDate} ${styles.shimmerLight}`} />
                        </div>
                        <div className={`${styles.skeletonTitle} ${styles.shimmerLight}`} style={{ marginBottom: "6px" }} />
                        <div className={`${styles.skeletonTitleShort} ${styles.shimmerLight}`} />
                      </div>
                    ))}
                  </div>
                ) : activeItems.length > 0 ? (
                  <div className={styles.noticeListTrack}>
                    <ul className={styles.noticeList}>
                      {activeItems.map((item) => (
                        <li
                          className={styles.noticeItem}
                          key={item.id}
                          onClick={() => setSelectedNotice(item)}
                          style={{ cursor: "pointer" }}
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
                          onClick={() => setSelectedNotice(item)}
                          style={{ cursor: "pointer" }}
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
                ) : (
                  <div className={styles.emptyStateWrapper}>
                    <p className={styles.emptyStateText}>
                      No notices or circulars available at the moment.
                    </p>
                  </div>
                )}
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

      {/* ════════════ Detailed Notice Modal ════════════ */}
      {selectedNotice && (
        <div className={styles.modalOverlay} onClick={() => setSelectedNotice(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalHeaderTitle}>{selectedNotice.title}</h3>
              <button className={styles.modalCloseBtn} onClick={() => setSelectedNotice(null)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.modalMetaRow}>
                <div className={styles.modalMetaLeft}>
                  <span className={`${styles.pill} ${getPillClass(selectedNotice.badge_text || "notice")}`}>
                    {selectedNotice.badge_text || "Notice"}
                  </span>
                  {selectedNotice.notice_id && (
                    <span className={styles.modalRefId}>{selectedNotice.notice_id}</span>
                  )}
                </div>
                <span className={styles.modalMetaDate}>
                  Published: {formatDate(selectedNotice.publish_date)}
                </span>
              </div>
              <div className={styles.modalMainContent}>
                {selectedNotice.content || selectedNotice.excerpt || "No further details available for this circular."}
              </div>
              {(selectedNotice.cloudinary_url || selectedNotice.external_link) && (
                <div className={styles.modalAttachmentSection}>
                  <div className={styles.attachmentInfo}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: "#1a2744" }}>
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                      <polyline points="14 2 14 8 20 8"></polyline>
                      <line x1="16" y1="13" x2="8" y2="13"></line>
                      <line x1="16" y1="17" x2="8" y2="17"></line>
                      <polyline points="10 9 9 9 8 9"></polyline>
                    </svg>
                    <div>
                      <p className={styles.attachmentTitle}>
                        {selectedNotice.attachment_name || "Attachment Document"}
                      </p>
                      <p className={styles.attachmentMeta}>Official attachment file</p>
                    </div>
                  </div>
                  <a
                    href={selectedNotice.cloudinary_url || selectedNotice.external_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.downloadBtn}
                  >
                    View Document
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="7" y1="17" x2="17" y2="7"></line>
                      <polyline points="7 7 17 7 17 17"></polyline>
                    </svg>
                  </a>
                </div>
              )}
            </div>
            <div className={styles.modalFooter}>
              <button className={styles.closeBtnSecondary} onClick={() => setSelectedNotice(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default ShikshaSetuHero;
