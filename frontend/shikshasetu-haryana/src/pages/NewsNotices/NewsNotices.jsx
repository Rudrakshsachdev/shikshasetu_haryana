import React, { useState, useEffect, useMemo } from "react";
import { Search, Calendar, FileText, Download, ExternalLink, ArrowLeft, Megaphone, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import { fetchPublicNewsNotices } from "../../services/api";
import styles from "./NewsNotices.module.css";

const NewsNotices = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all"); // "all", "news", "notice"

  useEffect(() => {
    const loadNotices = async () => {
      try {
        setLoading(true);
        const data = await fetchPublicNewsNotices();
        setItems(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to fetch notices:", err);
        setError("Unable to sync portal archives. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    loadNotices();
  }, []);

  const formatDate = (isoStr) => {
    try {
      const d = new Date(isoStr);
      if (isNaN(d.getTime())) return "Recent";
      return d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "Recent";
    }
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.excerpt || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.badge_text || "").toLowerCase().includes(searchQuery.toLowerCase());

      const matchesTab =
        activeTab === "all" || item.category === activeTab;

      return matchesSearch && matchesTab;
    });
  }, [items, searchQuery, activeTab]);

  return (
    <div className={styles.pageContainer}>
      <Navbar />
      
      <main className={styles.mainContent}>
        {/* Header Block */}
        <section className={styles.headerBlock}>
          <div className={styles.headerInner}>
            <Link to="/" className={styles.backBtn}>
              <ArrowLeft size={16} /> Back to Portal
            </Link>
            <h1 className={styles.pageTitle}>News & Circulars Directory</h1>
            <p className={styles.pageSubtitle}>
              Official announcements, NEP 2020 guidelines, and scheme circulars released by the Haryana State Higher Education Council.
            </p>
          </div>
        </section>

        {/* Directory Controls */}
        <section className={styles.controlsSection}>
          <div className={styles.controlsGrid}>
            {/* Category Tabs */}
            <div className={styles.tabsContainer}>
              <button
                className={`${styles.tabBtn} ${activeTab === "all" ? styles.tabActive : ""}`}
                onClick={() => setActiveTab("all")}
              >
                All Bulletins
              </button>
              <button
                className={`${styles.tabBtn} ${activeTab === "notice" ? styles.tabActive : ""}`}
                onClick={() => setActiveTab("notice")}
              >
                Circulars & Notices
              </button>
              <button
                className={`${styles.tabBtn} ${activeTab === "news" ? styles.tabActive : ""}`}
                onClick={() => setActiveTab("news")}
              >
                DHE News Articles
              </button>
            </div>

            {/* Search Input */}
            <div className={styles.searchBox}>
              <Search size={16} className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search dynamic bulletins by keywords, tags..."
                className={styles.searchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Directory List Area */}
        <section className={styles.listSection}>
          {loading ? (
            <div className={styles.loaderArea}>
              <div className={styles.spinner} />
              <p>Fetching active archive folders...</p>
            </div>
          ) : error ? (
            <div className={styles.errorArea}>
              <AlertCircle size={32} />
              <p>{error}</p>
            </div>
          ) : filteredItems.length > 0 ? (
            <div className={styles.noticesGrid}>
              {filteredItems.map((item) => (
                <article key={item.id} className={styles.noticeCard}>
                  <div className={styles.cardHeader}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span className={`${styles.badge} ${item.category === "news" ? styles.badgeNews : styles.badgeNotice}`}>
                        {item.badge_text || item.category}
                      </span>
                      {item.notice_id && (
                        <span className={styles.cardNoticeId} title="Announcement ID">
                          {item.notice_id}
                        </span>
                      )}
                    </div>
                    <time className={styles.dateBlock}>
                      <Calendar size={13} /> {formatDate(item.publish_date)}
                    </time>
                  </div>
                  <h3 className={styles.cardTitle}>{item.title}</h3>
                  <p className={styles.cardExcerpt}>{item.excerpt || item.content}</p>
                  
                  <div className={styles.cardFooter}>
                    <div className={styles.actionsGroup}>
                      {item.cloudinary_url && (
                        <a
                          href={item.cloudinary_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.actionBtn}
                        >
                          <Download size={14} /> Official Attachment (PDF)
                        </a>
                      )}
                      {item.external_link && (
                        <a
                          href={item.external_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.actionBtn}
                        >
                          <ExternalLink size={14} /> External Bulletin
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className={styles.emptyArea}>
              <Megaphone size={40} />
              <h3>No announcements match your search criteria</h3>
              <p>Re-evaluate keywords, clear query inputs, or view other tabs.</p>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default NewsNotices;
