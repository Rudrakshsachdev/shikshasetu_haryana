import React, { useState, useEffect, useMemo } from "react";
import { Search, Calendar, FileText, Download as DownloadIcon, ExternalLink, ArrowLeft, ArrowDownToLine, Info, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import { fetchPublicDownloads, trackDownload } from "../../services/api";
import styles from "./Downloads.module.css";

const Downloads = () => {
  const [downloads, setDownloads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all"); // "all", "syllabus", "prospectus", "guidelines", "forms"

  const loadDownloads = async () => {
    try {
      setLoading(true);
      const data = await fetchPublicDownloads();
      setDownloads(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      console.error("Failed to fetch downloads:", err);
      setError("Unable to sync portal document repository. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDownloads();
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

  const handleDownloadClick = async (id, fileUrl) => {
    try {
      // Trigger API to increment count silently
      await trackDownload(id);
      
      // Update local download counter hit state
      setDownloads(prev => prev.map(item => {
        if (item.id === id) {
          return { ...item, download_count: (item.download_count || 0) + 1 };
        }
        return item;
      }));

      // Open download URL in new window/tab
      window.open(fileUrl, "_blank");
    } catch (err) {
      console.error("Failed to track download count:", err);
      // Fallback: still open the document link
      window.open(fileUrl, "_blank");
    }
  };

  const filteredDownloads = useMemo(() => {
    return downloads.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.description || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.file_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.download_id || "").toLowerCase().includes(searchQuery.toLowerCase());

      const matchesTab =
        activeCategory === "all" || item.category === activeCategory;

      return matchesSearch && matchesTab;
    });
  }, [downloads, searchQuery, activeCategory]);

  const categoryNames = {
    syllabus: "Syllabus Framework",
    prospectus: "Admission Prospectus",
    guidelines: "Guidelines & Acts",
    forms: "Forms & Formats",
    other: "General Publications",
  };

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
            <h1 className={styles.pageTitle}>Documents & Downloads Directory</h1>
            <p className={styles.pageSubtitle}>
              Access official syllabi templates, college prospectuses, NEP guidelines, regulatory acts, and standard formats issued by the Higher Education Council.
            </p>
          </div>
        </section>

        {/* Directory Controls Panel */}
        <section className={styles.controlsSection}>
          <div className={styles.controlsGrid}>
            <div className={styles.tabsContainer}>
              <button
                className={`${styles.tabBtn} ${activeCategory === "all" ? styles.tabActive : ""}`}
                onClick={() => setActiveCategory("all")}
              >
                All Documents
              </button>
              <button
                className={`${styles.tabBtn} ${activeCategory === "syllabus" ? styles.tabActive : ""}`}
                onClick={() => setActiveCategory("syllabus")}
              >
                Syllabi
              </button>
              <button
                className={`${styles.tabBtn} ${activeCategory === "prospectus" ? styles.tabActive : ""}`}
                onClick={() => setActiveCategory("prospectus")}
              >
                Prospectuses
              </button>
              <button
                className={`${styles.tabBtn} ${activeCategory === "guidelines" ? styles.tabActive : ""}`}
                onClick={() => setActiveCategory("guidelines")}
              >
                Guidelines & Acts
              </button>
              <button
                className={`${styles.tabBtn} ${activeCategory === "forms" ? styles.tabActive : ""}`}
                onClick={() => setActiveCategory("forms")}
              >
                Forms
              </button>
            </div>

            <div className={styles.searchBox}>
              <Search size={16} className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search publications by title, keyword, ID..."
                className={styles.searchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Directory Table Area */}
        <section className={styles.tableCard}>
          {loading ? (
            <div className={styles.loaderArea}>
              <div className={styles.spinner} />
              <p>Fetching document indexes...</p>
            </div>
          ) : error ? (
            <div className={styles.errorArea}>
              <AlertCircle size={32} />
              <p>{error}</p>
            </div>
          ) : filteredDownloads.length > 0 ? (
            <div className={styles.tableWrapper}>
              <table className={styles.docTable}>
                <thead>
                  <tr>
                    <th>Official Document</th>
                    <th>Category</th>
                    <th>Version</th>
                    <th>Release Date</th>
                    <th>Total Hits</th>
                    <th>Download Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDownloads.map((item) => (
                    <tr key={item.id} className={styles.docRow}>
                      <td>
                        <div className={styles.titleCell}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            {item.is_featured && <span className={styles.badgeFeatured}>Featured</span>}
                            <span className={styles.docTitle}>{item.title}</span>
                          </div>
                          <span className={styles.docDesc}>{item.description || "No description available."}</span>
                          {item.download_id && (
                            <span className={styles.noticeIdBadge} title="Document Serial Code">
                              {item.download_id}
                            </span>
                          )}
                        </div>
                      </td>
                      <td>
                        <span className={styles.categoryBadge}>
                          {categoryNames[item.category] || item.category}
                        </span>
                      </td>
                      <td>
                        <span className={styles.versionBadge}>v{item.version || "1.0.0"}</span>
                      </td>
                      <td>
                        <span style={{ fontSize: "13px", color: "#64748B", fontWeight: 500 }}>
                          {formatDate(item.created_at)}
                        </span>
                      </td>
                      <td>
                        <div className={styles.hitsBlock}>
                          <ArrowDownToLine size={13} />
                          <span>{item.download_count || 0} downloads</span>
                        </div>
                      </td>
                      <td>
                        <div className={styles.actionsBlock}>
                          {item.cloudinary_url && (
                            <button
                              onClick={() => handleDownloadClick(item.id, item.cloudinary_url)}
                              className={styles.actionBtn}
                              title="Download PDF Document"
                            >
                              <DownloadIcon size={14} /> Download PDF
                            </button>
                          )}
                          {item.external_url && (
                            <a
                              href={item.external_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={styles.actionSecondary}
                              title="View External Source"
                            >
                              External Reference <ExternalLink size={12} />
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className={styles.emptyArea}>
              <FileText size={40} />
              <h3>No circular documents match your search criteria</h3>
              <p>Re-evaluate keywords, select other categories, or verify your query inputs.</p>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Downloads;
