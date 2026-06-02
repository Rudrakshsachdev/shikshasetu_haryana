import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Calendar, MapPin, Building2, Download as DownloadIcon,
  ExternalLink, ArrowRight, Loader2, AlertCircle, FileText, Megaphone
} from "lucide-react";
import { fetchPublicEvents, fetchPublicDownloads, trackDownload } from "../../services/api";
import styles from "./HomeEventsDownloads.module.css";

const HomeEventsDownloads = () => {
  const [events, setEvents] = useState([]);
  const [downloads, setDownloads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const eventsData = await fetchPublicEvents({ upcoming: true });
      const downloadsData = await fetchPublicDownloads();

      setEvents(Array.isArray(eventsData) ? eventsData.slice(0, 3) : []);
      setDownloads(Array.isArray(downloadsData) ? downloadsData.slice(0, 3) : []);
      setError(null);
    } catch (err) {
      console.error("Failed to load home events and downloads:", err);
      setError("Unable to sync active events and publication archives.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const formatDate = (isoStr) => {
    try {
      const d = new Date(isoStr);
      if (isNaN(d.getTime())) return "Upcoming";
      const day = d.getDate().toString().padStart(2, "0");
      const month = d.toLocaleString("en-US", { month: "short" });
      const year = d.getFullYear();
      return `${day} ${month} ${year}`;
    } catch {
      return "Upcoming";
    }
  };

  const handleDownloadClick = async (id, fileUrl) => {
    try {
      await trackDownload(id);
      setDownloads(prev => prev.map(item => {
        if (item.id === id) {
          return { ...item, download_count: (item.download_count || 0) + 1 };
        }
        return item;
      }));
      window.open(fileUrl, "_blank");
    } catch (err) {
      console.error("Failed to track download count:", err);
      window.open(fileUrl, "_blank");
    }
  };

  const categoryNames = {
    syllabus: "Syllabus",
    prospectus: "Prospectus",
    guidelines: "Guidelines/Acts",
    forms: "Forms & Formats",
    other: "Documents"
  };

  return (
    <section className={styles.section} aria-label="Portal Programs and Downloads">
      <div className={styles.container}>

        {/* ── Section Header ── */}
        <div className={styles.sectionHeader}>
          <div className={styles.headerTop}>
            <div className={styles.headerLeft}>
              <div className={styles.sectionAccentBar} aria-hidden="true" />
              <h2 className={styles.sectionTitle}>Events & Document Repository</h2>
              <p className={styles.sectionSubtitle}>
                Explore upcoming programs, events, and download official circulars,
                syllabi, and governance documents from the DHE archives.
              </p>
            </div>
          </div>
        </div>

        {/* ── Loading State ── */}
        {loading && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "4rem 0", gap: "1rem" }}>
            <Loader2 size={36} className="animate-spin" style={{ color: "var(--gov-saffron)" }} />
            <p style={{ color: "#6B7280", fontSize: "0.875rem", fontWeight: 500 }}>
              Retrieving active portal programs and resources...
            </p>
          </div>
        )}

        {/* ── Error State ── */}
        {!loading && error && (
          <div className={styles.errorArea}>
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        {/* ── Two-Column Layout ── */}
        {!loading && !error && (
          <div className={styles.grid}>

            {/* LEFT: Upcoming Events & Programs */}
            <div className={styles.column}>
              <div className={styles.columnHeader}>
                <div className={styles.accentBar} style={{ backgroundColor: "var(--gov-saffron)" }} />
                <h3 className={styles.columnTitle}>Upcoming Events & Programs</h3>
              </div>

              <div className={styles.list}>
                {events.length > 0 ? (
                  events.map((evt) => (
                    <article key={evt.id} className={styles.card}>
                      <div className={styles.cardHeader}>
                        <span className={styles.eventIdBadge}>{evt.event_id || "EVENT"}</span>
                        <div className={styles.timeTag}>
                          <Calendar size={12} />
                          <span>{formatDate(evt.start_date)}</span>
                        </div>
                      </div>
                      <h4 className={styles.cardTitle}>{evt.title}</h4>
                      <p className={styles.cardDesc}>{evt.description}</p>

                      <div className={styles.metaRow}>
                        {evt.location && (
                          <div className={styles.metaItem}>
                            <MapPin size={12} style={{ color: "#DC2626" }} />
                            <span>{evt.location}</span>
                          </div>
                        )}
                        {evt.organizer && (
                          <div className={styles.metaItem}>
                            <Building2 size={12} style={{ color: "var(--gov-navy)" }} />
                            <span>{evt.organizer}</span>
                          </div>
                        )}
                      </div>

                      <div className={styles.cardDivider} />
                      <div className={styles.cardFooter} style={{ borderTop: "none", paddingTop: 0 }}>
                        {evt.registration_link && (
                          <a href={evt.registration_link} target="_blank" rel="noopener noreferrer" className={styles.primaryLink}>
                            Register Online <ArrowRight size={13} />
                          </a>
                        )}
                        {evt.external_link && (
                          <a href={evt.external_link} target="_blank" rel="noopener noreferrer" className={styles.secondaryLink}>
                            Reference Link <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    </article>
                  ))
                ) : (
                  <div className={styles.emptyCard}>
                    <Megaphone size={32} style={{ color: "#9CA3AF" }} />
                    <p>No active upcoming programs scheduled currently.</p>
                  </div>
                )}
              </div>

              <Link to="/events" className={styles.viewAllBtn} style={{ color: "var(--gov-saffron)" }}>
                Browse All Scheduled Programs <ArrowRight size={14} />
              </Link>
            </div>

            {/* RIGHT: Circulars & Publications Registry */}
            <div className={styles.column}>
              <div className={styles.columnHeader}>
                <div className={styles.accentBar} style={{ backgroundColor: "#0D9488" }} />
                <h3 className={styles.columnTitle}>Circulars & Publications Registry</h3>
              </div>

              <div className={styles.list}>
                {downloads.length > 0 ? (
                  downloads.map((doc) => (
                    <article key={doc.id} className={styles.card}>
                      <div className={styles.cardHeader}>
                        <span className={styles.downloadIdBadge}>{doc.download_id || "DOC"}</span>
                        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                          <span className={styles.categoryBadge}>{categoryNames[doc.category] || doc.category}</span>
                          <span className={styles.versionBadge}>v{doc.version}</span>
                        </div>
                      </div>
                      <h4 className={styles.cardTitle}>{doc.title}</h4>
                      <p className={styles.cardDesc}>{doc.description || "Official circular released by Haryana Higher Education database."}</p>

                      <div className={styles.cardDivider} />
                      <div className={styles.cardFooter} style={{ borderTop: "none", paddingTop: 0 }}>
                        {doc.cloudinary_url && (
                          <button
                            onClick={() => handleDownloadClick(doc.id, doc.cloudinary_url)}
                            className={styles.downloadBtn}
                          >
                            <DownloadIcon size={13} /> Download File (PDF)
                          </button>
                        )}
                        {doc.external_url && (
                          <a href={doc.external_url} target="_blank" rel="noopener noreferrer" className={styles.secondaryLink}>
                            External Link <ExternalLink size={12} />
                          </a>
                        )}
                        <span className={styles.hitsCounter}>
                          {doc.download_count || 0} hits
                        </span>
                      </div>
                    </article>
                  ))
                ) : (
                  <div className={styles.emptyCard}>
                    <FileText size={32} style={{ color: "#9CA3AF" }} />
                    <p>No active documents in portal archives currently.</p>
                  </div>
                )}
              </div>

              <Link to="/downloads" className={styles.viewAllBtn} style={{ color: "#0D9488" }}>
                Access Document Repository <ArrowRight size={14} />
              </Link>
            </div>

          </div>
        )}

      </div>
    </section>
  );
};

export default HomeEventsDownloads;
