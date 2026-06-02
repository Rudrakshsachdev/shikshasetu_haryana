import React, { useState, useEffect, useMemo } from "react";
import { Search, Calendar, MapPin, Building2, FileText, ExternalLink, ArrowLeft, Clock, Info, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import { fetchPublicEvents } from "../../services/api";
import styles from "./Events.module.css";

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [timelineFilter, setTimelineFilter] = useState("upcoming"); // "all", "upcoming", "past"

  useEffect(() => {
    const loadEvents = async () => {
      try {
        setLoading(true);
        const data = await fetchPublicEvents();
        setEvents(Array.isArray(data) ? data : []);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch events:", err);
        setError("Unable to sync active events. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    loadEvents();
  }, []);

  const formatDate = (isoStr) => {
    try {
      const d = new Date(isoStr);
      if (isNaN(d.getTime())) return "Upcoming";
      return d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "Upcoming";
    }
  };

  const filteredEvents = useMemo(() => {
    const now = new Date();
    return events.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.organizer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.event_id || "").toLowerCase().includes(searchQuery.toLowerCase());

      const isPast = new Date(item.end_date) < now;
      let matchesTimeline = true;
      if (timelineFilter === "upcoming") {
        matchesTimeline = !isPast;
      } else if (timelineFilter === "past") {
        matchesTimeline = isPast;
      }

      return matchesSearch && matchesTimeline;
    });
  }, [events, searchQuery, timelineFilter]);

  const featuredEvents = useMemo(() => {
    const now = new Date();
    return events.filter(item => item.is_pinned && new Date(item.end_date) >= now);
  }, [events]);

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
            <h1 className={styles.pageTitle}>Institutional Events & Programs</h1>
            <p className={styles.pageSubtitle}>
              Stay updated on upcoming seminars, NEP workshops, statewide educational conferences, and collegiate programs organized by the Haryana State Higher Education Council.
            </p>
          </div>
        </section>

        {/* Featured Events Banner section */}
        {featuredEvents.length > 0 && timelineFilter === "upcoming" && (
          <section className={styles.featuredSection}>
            <h2 className={styles.sectionTitle}>Featured Programs</h2>
            <div className={styles.featuredGrid}>
              {featuredEvents.slice(0, 2).map((evt) => (
                <div key={evt.id} className={styles.featuredCard}>
                  {evt.banner_cloudinary_url ? (
                    <div className={styles.featuredImgWrapper}>
                      <img src={evt.banner_cloudinary_url} alt={evt.title} className={styles.featuredImg} />
                    </div>
                  ) : (
                    <div className={styles.featuredImgFallback}>
                      <Calendar size={48} />
                    </div>
                  )}
                  <div className={styles.featuredCardContent}>
                    <div className={styles.featuredCardHeader}>
                      <span className={styles.badgeFeatured}>Featured</span>
                      {evt.event_id && <span className={styles.eventIdBadge}>{evt.event_id}</span>}
                    </div>
                    <h3 className={styles.featuredTitle}>{evt.title}</h3>
                    <p className={styles.featuredDesc}>{evt.description}</p>
                    
                    <div className={styles.metaList}>
                      <div className={styles.metaItem}>
                        <Clock size={14} />
                        <span>{formatDate(evt.start_date)}</span>
                      </div>
                      <div className={styles.metaItem}>
                        <MapPin size={14} />
                        <span>{evt.location}</span>
                      </div>
                      <div className={styles.metaItem}>
                        <Building2 size={14} />
                        <span>{evt.organizer}</span>
                      </div>
                    </div>

                    <div className={styles.cardActions}>
                      {evt.registration_link && (
                        <a href={evt.registration_link} target="_blank" rel="noopener noreferrer" className={styles.actionBtn}>
                          Register Online <ExternalLink size={13} />
                        </a>
                      )}
                      {evt.external_link && (
                        <a href={evt.external_link} target="_blank" rel="noopener noreferrer" className={styles.actionSecondary}>
                          Official Reference
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Controls Panel */}
        <section className={styles.controlsSection}>
          <div className={styles.controlsGrid}>
            <div className={styles.tabsContainer}>
              <button
                className={`${styles.tabBtn} ${timelineFilter === "upcoming" ? styles.tabActive : ""}`}
                onClick={() => setTimelineFilter("upcoming")}
              >
                Upcoming Programs
              </button>
              <button
                className={`${styles.tabBtn} ${timelineFilter === "past" ? styles.tabActive : ""}`}
                onClick={() => setTimelineFilter("past")}
              >
                Completed Events
              </button>
              <button
                className={`${styles.tabBtn} ${timelineFilter === "all" ? styles.tabActive : ""}`}
                onClick={() => setTimelineFilter("all")}
              >
                All Events Archives
              </button>
            </div>

            <div className={styles.searchBox}>
              <Search size={16} className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search events by title, organizer, location..."
                className={styles.searchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Directory Listing Grid */}
        <section className={styles.listSection}>
          {loading ? (
            <div className={styles.loaderArea}>
              <div className={styles.spinner} />
              <p>Fetching active program calendar...</p>
            </div>
          ) : error ? (
            <div className={styles.errorArea}>
              <AlertCircle size={32} />
              <p>{error}</p>
            </div>
          ) : filteredEvents.length > 0 ? (
            <div className={styles.eventsGrid}>
              {filteredEvents.map((evt) => (
                <article key={evt.id} className={styles.eventCard}>
                  {evt.banner_cloudinary_url && (
                    <div className={styles.cardBannerArea}>
                      <img src={evt.banner_cloudinary_url} alt={evt.title} className={styles.cardBannerImg} />
                    </div>
                  )}
                  <div className={styles.cardBody}>
                    <div className={styles.cardSubHeader}>
                      <span className={evt.is_pinned ? styles.badgeFeatured : styles.badgeInfo}>
                        {evt.is_pinned ? "Featured" : "Active Event"}
                      </span>
                      {evt.event_id && <span className={styles.eventIdBadge}>{evt.event_id}</span>}
                    </div>
                    <h3 className={styles.cardTitle}>{evt.title}</h3>
                    <p className={styles.cardDesc}>{evt.description}</p>
                    
                    <div className={styles.cardMeta}>
                      <div className={styles.metaItem}>
                        <Calendar size={13} className={styles.metaIconCalendar} />
                        <span>Start: {formatDate(evt.start_date)}</span>
                      </div>
                      <div className={styles.metaItem}>
                        <MapPin size={13} className={styles.metaIconPin} />
                        <span>{evt.location}</span>
                      </div>
                      <div className={styles.metaItem}>
                        <Building2 size={13} className={styles.metaIconBuild} />
                        <span>Host: {evt.organizer}</span>
                      </div>
                    </div>

                    <div className={styles.cardFooter}>
                      {evt.registration_link && (
                        <a href={evt.registration_link} target="_blank" rel="noopener noreferrer" className={styles.actionBtn}>
                          Register Now
                        </a>
                      )}
                      {evt.external_link && (
                        <a href={evt.external_link} target="_blank" rel="noopener noreferrer" className={styles.actionSecondary}>
                          Reference Site <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className={styles.emptyArea}>
              <Calendar size={40} />
              <h3>No scheduled events match your criteria</h3>
              <p>Re-evaluate keywords, clear input queries, or view other tabs.</p>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Events;
