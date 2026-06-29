import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, ArrowRight } from "lucide-react";
import styles from "./Footer.module.css";
import haryanaLogo from "../../assets/haryana-logo.png";
import hshecLogo from "../../assets/hshec_logo.png";
import { fetchPublicNewsNotices } from "../../services/api";
import IndianFlagStrip from "../IndianFlagStrip/IndianFlagStrip";

/* ═══════════════════════════════════════════════
   DATA
   ═══════════════════════════════════════════════ */


const IMPORTANT_LINKS = [
  { label: "Department of Higher Education (DHE)", href: "http://www.highereduhry.ac.in" },
  { label: "Department of Technical Education (DTE)", href: "https://techeduhry.gov.in" },
  { label: "Haryana State Higher Education Council (HSHEC)", href: "http://hshec.org" },
];

// We will now load this dynamically from the backend inside the component

const STATS = [
  { number: "900+", label: "Affiliated Colleges" },
  { number: "5 Lakh+", label: "Students Covered" },
  { number: "50+", label: "Active Schemes" },
  { number: "22", label: "Districts of Haryana" },
];

const POLICY_LINKS = [
  { label: "Privacy Policy", to: "/privacy" },
  { label: "Terms of Use", to: "/terms" },
  { label: "Accessibility", to: "/accessibility" },
  { label: "Website Policy", to: "/website-policy" },
  { label: "Disclaimer", to: "/disclaimer" },
];



/* ═══════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════ */
const Footer = ({ newsNotices }) => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(!newsNotices);

  useEffect(() => {
    if (newsNotices) {
      setNotices(newsNotices);
      setLoading(false);
      return;
    }
    const loadFooterNotices = async () => {
      try {
        setLoading(true);
        const data = await fetchPublicNewsNotices();
        setNotices(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to load footer notices:", err);
      } finally {
        setLoading(false);
      }
    };
    loadFooterNotices();
  }, [newsNotices]);

  const getNoticeDate = (isoStr) => {
    try {
      const d = new Date(isoStr);
      if (isNaN(d.getTime())) return { day: "--", month: "---" };
      const day = d.getDate().toString().padStart(2, "0");
      const month = d.toLocaleString("en-US", { month: "short" });
      return { day, month };
    } catch {
      return { day: "--", month: "---" };
    }
  };

  const activeNotices = notices.slice(0, 5);

  return (
    <footer className={styles.footer}>
      {/* ── TIER 1: Branding Bar ── */}
      <div className={styles.brandingBar}>
        <div className={styles.brandingInner}>
          {/* Logo Cluster */}
          <div className={styles.logoCluster}>
            <img
              src={haryanaLogo}
              alt="Haryana Government Emblem"
              className={styles.logoImg}
            />
            <span className={styles.logoDivider} />
            <img src={hshecLogo} alt="HSHEC Logo" className={styles.logoImg} />
          </div>

          {/* Center Text */}
          <div className={styles.brandingText}>
            <p className={styles.brandingName}>MSCMEP</p>
            <p className={styles.brandingCouncil}>
              Haryana State Higher Education Council · Government of Haryana
            </p>
            <p className={styles.brandingHindi}>
              हरियाणा राज्य उच्चतर शिक्षा परिषद्
            </p>
          </div>

          {/* Right Badges */}
          <div className={styles.brandingRight}>
            <span className={styles.nepBadge}>NEP 2020</span>
            <span className={styles.compBadge}>GIGW</span>
            <span className={styles.compBadge}>WCAG 2.1</span>
          </div>
        </div>
      </div>

      {/* ── TIER 2: Main Link Columns ── */}
      <div className={styles.mainArea}>
        <div className={styles.mainGrid}>
          {/* Column 1: About */}
          <div>
            <h3 className={styles.colHeading}>About MSCMEP</h3>
            <p className={styles.aboutText}>
              MSCMEP is the official digital platform of the Haryana State
              Higher Education Council for academic compliance, institutional
              data submission, and NEP 2020 evaluation — enabling structured
              governance across all affiliated colleges in 23 districts of
              Haryana.
            </p>

            <div className={styles.contactRow}>
              <Phone size={13} className={styles.contactIcon} />
              <span>0172-2570743</span>
            </div>
            <div className={styles.contactRow}>
              <Mail size={13} className={styles.contactIcon} />
              <a href="mailto:modelsanskriticollege@gmail.com">modelsanskriticollege@gmail.com</a>
            </div>
            <div className={styles.contactRow}>
              <MapPin size={13} className={styles.contactIcon} />
              <span>Haryana State Higher Education Council, Takniki Shiksha Sadan, Sector-04, Panchkula</span>
            </div>


          </div>



          {/* Column 3: Important Links */}
          <div>
            <h3 className={styles.colHeading}>Important Links</h3>
            <ul className={styles.linkList}>
              {IMPORTANT_LINKS.map((link) => (
                <li key={link.label}>
                  <a href={link.href} target="_blank" rel="noopener noreferrer">
                    <span className={styles.bulletDot} aria-hidden="true" />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Recent Notices */}
          <div>
            <h3 className={styles.colHeading}>Recent Notices</h3>
            {loading ? (
              <p style={{ color: "rgba(255, 255, 255, 0.6)", fontSize: "12px", fontStyle: "italic", margin: "10px 0" }}>
                Loading notices...
              </p>
            ) : activeNotices.length > 0 ? (
              activeNotices.map((notice, idx) => {
                const dateInfo = getNoticeDate(notice.publish_date);
                return (
                  <div
                    key={notice.id || idx}
                    className={styles.noticeItem}
                    onClick={() => {
                      if (notice.cloudinary_url) {
                        window.open(notice.cloudinary_url, "_blank");
                      } else if (notice.external_link) {
                        window.open(notice.external_link, "_blank");
                      }
                    }}
                    style={{ cursor: (notice.cloudinary_url || notice.external_link) ? "pointer" : "default" }}
                  >
                    <div className={styles.noticeDateBlock}>
                      <span className={styles.noticeDay}>{dateInfo.day}</span>
                      <span className={styles.noticeMonth}>{dateInfo.month}</span>
                    </div>
                    <span className={styles.noticeTitle}>
                      {notice.title}
                      {notice.is_pinned && <span className={styles.newBadge}>PINNED</span>}
                    </span>
                  </div>
                );
              })
            ) : (
              <p style={{ color: "rgba(255, 255, 255, 0.6)", fontSize: "12px", fontStyle: "italic", margin: "10px 0" }}>
                No notices or circulars available at the moment.
              </p>
            )}
            <Link to="/auth/login" className={styles.viewAllLink}>
              View All Notices <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </div>


      {/* ── TIER 4: Copyright Bar (Navy) ── */}
      <div className={styles.copyrightBar}>
        <div className={styles.copyrightInner}>
          <p className={styles.copyrightText}>
            © <span>2026</span>{" "}
            <span>Haryana State Higher Education Council</span>, Government of
            Haryana. All rights reserved.
          </p>
          <ul className={styles.policyLinks}>
            {POLICY_LINKS.map((link) => (
              <li key={link.label}>
                <Link to={link.to}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── TIER 5: Disclaimer Bar ── */}
      <div className={styles.disclaimerBar}>
        <p className={styles.disclaimerText}>
          This is the official portal of the Haryana State Higher Education
          Council under the Government of Haryana. Content on this website is
          published and managed by HSHEC. For any queries, please contact the
          Web Information Manager. Best viewed in Chrome, Firefox, and Edge at
          1024×768 resolution or above.
        </p>
      </div>
      <IndianFlagStrip />
    </footer>
  );
};

export default Footer;
