import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Calendar, MapPin, Building2, Download as DownloadIcon,
  ExternalLink, ArrowRight, Loader2, AlertCircle, FileText, Link as LinkIcon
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
      // Fetch events
      const eventsData = await fetchPublicEvents({ upcoming: true });
      // Fetch downloads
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
      return d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      });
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
        
        {/* Loading State */}
        {loading && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "3rem 0", gap: "1rem" }}>
            <Loader2 size={30} className="animate-spin" style={{ color: "var(--gov-saffron)" }} />
            <p style={{ color: "#64748b", fontSize: "13px", fontWeight: 500 }}>
              Retrieving active portal programs and resources...
            </p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className={styles.errorArea}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* Dynamic Content Grid */}
        {!loading && !error && (
          <div className={styles.grid}>
            
            {/* Left Column: Upcoming Programs */}
            <div className={styles.column}>
              <div className={styles.columnHeader}>
                <div className={styles.accentBar} style={{ backgroundColor: "#7c3aed" }} />
                <h3 className={styles.columnTitle}>Upcoming Events & Programs</h3>
              </div>
              
              <div className={styles.list}>
                {events.length > 0 ? (
                  events.map(evt => (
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
                        <div className={styles.metaItem}>
                          <MapPin size={12} style={{ color: "#ef4444" }} />
                          <span>{evt.location}</span>
                        </div>
                        <div className={styles.metaItem}>
                          <Building2 size={12} style={{ color: "#3b82f6" }} />
                          <span>{evt.organizer}</span>
                        </div>
                      </div>

                      <div className={styles.cardFooter}>
                        {evt.registration_link && (
                          <a href={evt.registration_link} target="_blank" rel="noopener noreferrer" className={styles.primaryLink}>
                            Register Online <ArrowRight size={13} />
                          </a>
                        )}
                        {evt.external_link && (
                          <a href={evt.external_link} target="_blank" rel="noopener noreferrer" className={styles.secondaryLink}>
                            Reference Website <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    </article>
                  ))
                ) : (
                  <div className={styles.emptyCard}>
                    <Calendar size={32} style={{ color: "#cbd5e1" }} />
                    <p>No active upcoming programs scheduled currently.</p>
                  </div>
                )}
              </div>
              
              <Link to="/events" className={styles.viewAllBtn} style={{ color: "#7c3aed" }}>
                Browse All Scheduled Programs <ArrowRight size={14} />
              </Link>
            </div>

            {/* Right Column: Featured Downloads */}
            <div className={styles.column}>
              <div className={styles.columnHeader}>
                <div className={styles.accentBar} style={{ backgroundColor: "#059669" }} />
                <h3 className={styles.columnTitle}>Circulars & Publications Registry</h3>
              </div>

              <div className={styles.list}>
                {downloads.length > 0 ? (
                  downloads.map(doc => (
                    <article key={doc.id} className={styles.card}>
                      <div className={styles.cardHeader}>
                        <span className={styles.downloadIdBadge}>{doc.download_id || "DOC"}</span>
                        <div style={{ display: "flex", gap: "6px" }}>
                          <span className={styles.categoryBadge}>{categoryNames[doc.category] || doc.category}</span>
                          <span className={styles.versionBadge}>v{doc.version}</span>
                        </div>
                      </div>
                      <h4 className={styles.cardTitle}>{doc.title}</h4>
                      <p className={styles.cardDesc}>{doc.description || "Official circular released by Haryana Higher Education database."}</p>
                      
                      <div className={styles.cardFooter} style={{ borderTop: "1px solid #f1f5f9", paddingTop: "10px", marginTop: "auto" }}>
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
                    <FileText size={32} style={{ color: "#cbd5e1" }} />
                    <p>No active documents in portal archives currently.</p>
                  </div>
                )}
              </div>

              <Link to="/downloads" className={styles.viewAllBtn} style={{ color: "#059669" }}>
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
