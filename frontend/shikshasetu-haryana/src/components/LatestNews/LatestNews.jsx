import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ChevronRight,
  ArrowRight,
  Download,
  ExternalLink,
  Loader2,
  AlertCircle,
  Megaphone,
} from "lucide-react";
import styles from "./LatestNews.module.css";
import { fetchPublicNewsNotices } from "../../services/api";

const DEFAULT_TICKER_ITEMS = [
  "Welcome to ShikshaSetu Portal — State Higher Education Council, Haryana",
  "Affiliated colleges must submit data sheets on time under NEP 2020 Compliance",
  "Quality assurance initiatives in higher education: dynamic grading is live",
];

const LatestNews = () => {
  const [newsList, setNewsList] = useState([]);
  const [noticesList, setNoticesList] = useState([]);
  const [tickerItems, setTickerItems] = useState(DEFAULT_TICKER_ITEMS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = async (showSilently = false) => {
    try {
      if (!showSilently) setLoading(true);
      const data = await fetchPublicNewsNotices();

      // Separate into news & notices
      const news = data.filter((item) => item.category === "news");
      const notices = data.filter((item) => item.category === "notice");

      setNewsList(news);
      setNoticesList(notices);

      // Create ticker items from pinned/active items or fallback to defaults
      const customTicker = data
        .filter((item) => item.is_pinned || item.is_published)
        .slice(0, 5)
        .map((item) => `${item.category.toUpperCase()}: ${item.title}`);

      if (customTicker.length > 0) {
        setTickerItems(customTicker);
      } else {
        setTickerItems(DEFAULT_TICKER_ITEMS);
      }

      setError(null);
    } catch (err) {
      console.error("Failed to load public news and notices:", err);
      if (!showSilently) {
        setError("Unable to sync latest circulars. Showing cached system updates.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    // 30 seconds polling for real-time updates without user reload
    const interval = setInterval(() => {
      loadData(true);
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const formatDate = (isoString) => {
    try {
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return "Recent";
      const day = d.getDate().toString().padStart(2, "0");
      const month = d.toLocaleString("en-US", { month: "short" });
      const year = d.getFullYear();
      return { day, month, full: `${day} ${month} ${year}` };
    } catch {
      return { day: "--", month: "---", full: "Recent" };
    }
  };

  // Helper for badge category coloring
  const getBadgeClass = (badgeText) => {
    const txt = (badgeText || "").toLowerCase();
    if (txt.includes("scheme") || txt.includes("nep")) return "badgeScheme";
    if (txt.includes("circular") || txt.includes("notice")) return "badgeCircular";
    if (txt.includes("calendar") || txt.includes("academic")) return "badgeCalendar";
    if (txt.includes("urgent") || txt.includes("tender")) return "badgeUrgent";
    return "badgeCircular"; // fallback
  };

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
            <Link to="/auth/login" className={styles.viewAllDesktop}>
              Portal Login <ChevronRight size={16} />
            </Link>
          </div>
        </div>

        {/* ── Loading State ── */}
        {loading && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "4rem 0", gap: "1rem" }}>
            <Loader2 size={36} className="animate-spin" style={{ color: "var(--gov-saffron)" }} />
            <p style={{ color: "#6B7280", fontSize: "0.875rem", fontWeight: 500 }}>
              Synchronizing with DHE Bulletin Server...
            </p>
          </div>
        )}

        {/* ── Error State ── */}
        {!loading && error && (
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", backgroundColor: "#FEF2F2", border: "1px solid #FCA5A5", borderRadius: "8px", padding: "1rem", marginBottom: "2rem" }}>
            <AlertCircle size={20} style={{ color: "#DC2626" }} />
            <span style={{ color: "#991B1B", fontSize: "0.875rem", fontWeight: 600 }}>{error}</span>
          </div>
        )}

        {/* ── Two-Column Layout ── */}
        {!loading && (
          <div className={styles.columns}>
            {/* LEFT: Featured News */}
            <div className={styles.leftCol}>
              {newsList.length > 0 ? (
                newsList.slice(0, 3).map((news, index) => {
                  const dateInfo = formatDate(news.publish_date);
                  return (
                    <article
                      key={news.id}
                      className={`${styles.newsCard} ${
                        news.is_pinned || index === 0 ? styles.newsCardFeatured : ""
                      }`}
                    >
                      <div className={styles.cardMeta}>
                        <span
                          className={`${styles.badge} ${
                            styles[getBadgeClass(news.badge_text || "news")]
                          }`}
                        >
                          {news.badge_text || "News"}
                        </span>
                        <time className={styles.timestamp}>{dateInfo.full}</time>
                      </div>
                      <h3 className={styles.newsHeadline}>{news.title}</h3>
                      <p className={styles.newsExcerpt}>{news.excerpt || news.content}</p>
                      <div className={styles.cardDivider} />
                      <div className={styles.cardActions}>
                        {news.external_link ? (
                          <a
                            href={news.external_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.readMore}
                          >
                            Read Official Link <ExternalLink size={12} style={{ marginLeft: "4px" }} />
                          </a>
                        ) : (
                          <span className={styles.readMore} style={{ cursor: "default" }}>
                            Academic Circular
                          </span>
                        )}
                        {news.cloudinary_url && (
                          <a
                            href={news.cloudinary_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.downloadBtn}
                            title={`Download circular: ${news.attachment_name || "Attachment"}`}
                            aria-label="Download circular PDF"
                          >
                            <Download size={14} />
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })
              ) : (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "3rem", backgroundColor: "#FFFFFF", borderRadius: "12px", border: "1px dashed #D1D5DB" }}>
                  <Megaphone size={32} style={{ color: "#9CA3AF", marginBottom: "1rem" }} />
                  <p style={{ color: "#6B7280", fontSize: "0.875rem", fontWeight: 500 }}>
                    No featured news bulletins posted at this time.
                  </p>
                </div>
              )}
            </div>

            {/* RIGHT: Notices Panel */}
            <div className={styles.rightCol}>
              <div className={styles.noticesPanel}>
                <div className={styles.panelHeader}>
                  <span className={styles.panelTitle}>Notices & Announcements</span>
                  <span className={styles.liveDot} aria-label="Live updates" />
                </div>

                <div className={styles.noticesList}>
                  {noticesList.length > 0 ? (
                    noticesList.slice(0, 7).map((notice) => {
                      const dateInfo = formatDate(notice.publish_date);
                      return (
                        <div
                          key={notice.id}
                          className={styles.noticeItem}
                          onClick={() => {
                            if (notice.cloudinary_url) {
                              window.open(notice.cloudinary_url, "_blank");
                            } else if (notice.external_link) {
                              window.open(notice.external_link, "_blank");
                            }
                          }}
                        >
                          <div className={styles.dateBlock}>
                            <span className={styles.dateDay}>{dateInfo.day}</span>
                            <span className={styles.dateMonth}>{dateInfo.month}</span>
                          </div>
                          <div className={styles.noticeContent}>
                            <div className={styles.noticeTitleRow}>
                              <span className={styles.noticeTitle}>{notice.title}</span>
                              {notice.is_pinned && (
                                <span className={styles.newBadge}>PINNED</span>
                              )}
                            </div>
                            <span className={styles.noticeTag}>
                              {notice.badge_text || "Notice"}
                            </span>
                          </div>
                          {(notice.cloudinary_url || notice.external_link) && (
                            <ExternalLink size={14} className={styles.noticeLinkIcon} />
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "4rem 1rem", textAlign: "center" }}>
                      <p style={{ color: "#9CA3AF", fontSize: "0.8125rem", fontWeight: 500 }}>
                        No academic notices currently published.
                      </p>
                    </div>
                  )}
                </div>

                <div className={styles.panelFooter}>
                  <Link to="/auth/login" className={styles.panelFooterLink}>
                    DHE Admin Center <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Urgent Ticker Strip ── */}
        <div className={styles.tickerStrip} role="marquee" aria-label="Urgent notices">
          <div className={styles.tickerBadge}>Bulletin</div>
          <div className={styles.tickerWrapper}>
            <div className={styles.tickerTrack}>
              {/* Render twice for seamless loop */}
              {[...tickerItems, ...tickerItems].map((text, idx) => (
                <span
                  key={idx}
                  className={styles.tickerText}
                  aria-hidden={idx >= tickerItems.length ? "true" : undefined}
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
