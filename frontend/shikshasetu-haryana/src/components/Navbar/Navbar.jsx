import React, { useState, useCallback } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import styles from "./Navbar.module.css";
import hshecLogo from "../../assets/hshec_logo.png";
import haryanaLogo from "../../assets/haryana-logo.png";
import MobNavbar from "../MobNavbar/MobNavbar";

const NAV_LINKS = [
  { label: "HOME", path: "/" },
  { label: "ABOUT", path: "/about" },
  { label: "SCHEMES", path: "/schemes" },
  { label: "COLLEGES", path: "/colleges" },
  { label: "NOTICES", path: "/notices" },
  { label: "DASHBOARD", path: "/dashboard" },
  { label: "CONTACT", path: "/contact" },
];

const Navbar = () => {
  const location = useLocation();
  const [fontSize, setFontSize] = useState(100); // percentage
  const [highContrast, setHighContrast] = useState(false);
  const [lang, setLang] = useState("en");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleFontDecrease = useCallback(() => {
    setFontSize((prev) => Math.max(80, prev - 10));
    document.documentElement.style.fontSize = `${Math.max(80, fontSize - 10)}%`;
  }, [fontSize]);

  const handleFontReset = useCallback(() => {
    setFontSize(100);
    document.documentElement.style.fontSize = "100%";
  }, []);

  const handleFontIncrease = useCallback(() => {
    setFontSize((prev) => Math.min(130, prev + 10));
    document.documentElement.style.fontSize = `${Math.min(130, fontSize + 10)}%`;
  }, [fontSize]);

  const toggleContrast = useCallback(() => {
    setHighContrast((prev) => !prev);
    document.body.classList.toggle("high-contrast");
  }, []);

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <header className={styles.govHeader} id="gov-navbar">
        {/* ════════════ TIER 1 — Utility Bar ════════════ */}
        <div className={styles.utilityBar}>
          <div className={`container ${styles.utilityInner}`}>
            {/* Left: Contact Info */}
            <div className={styles.utilityLeft}>
              <a 
                href="https://www.india.gov.in/" 
                target="_blank" 
                rel="noopener noreferrer"
                className={styles.utilityItem}
                style={{ textDecoration: "none", color: "#ffffff", fontWeight: "600" }}
              >
                भारत सरकार / Government of India
              </a>

              <span className={styles.utilityDivider} aria-hidden="true" />

              <span className={styles.utilityItem}>
                <svg
                  className={styles.utilityIcon}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                0172-2560888
              </span>

              <span className={styles.utilityDivider} aria-hidden="true" />

              <span className={styles.utilityItem}>
                <svg
                  className={styles.utilityIcon}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
                info@hshec.gov.in
              </span>

              <span className={styles.utilityDivider} aria-hidden="true" />

              <span className={styles.utilityItem}>Government of Haryana</span>
            </div>

            {/* Right: Accessibility Controls */}
            <div className={styles.utilityRight}>
              {/* Text Size */}
              <div
                className={styles.utilityGroup}
                role="group"
                aria-label="Text size controls"
              >
                <span className={styles.utilityLabel}>T</span>
                <button
                  className={styles.utilityBtn}
                  onClick={handleFontDecrease}
                  aria-label="Decrease text size"
                  title="Decrease text size"
                >
                  A-
                </button>
                <button
                  className={styles.utilityBtn}
                  onClick={handleFontReset}
                  aria-label="Reset text size"
                  title="Default text size"
                >
                  A
                </button>
                <button
                  className={styles.utilityBtn}
                  onClick={handleFontIncrease}
                  aria-label="Increase text size"
                  title="Increase text size"
                >
                  A+
                </button>
              </div>

              <span className={styles.utilityDivider} aria-hidden="true" />

              {/* High Contrast */}
              <button
                className={`${styles.utilityBtn} ${highContrast ? styles.utilityBtnActive : ""}`}
                onClick={toggleContrast}
                aria-label="Toggle high contrast"
                title="High Contrast"
              >
                <svg
                  className={styles.utilityIcon}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                High Contrast
              </button>

              <span className={styles.utilityDivider} aria-hidden="true" />

              {/* Language Switcher */}
              <div
                className={styles.utilityGroup}
                role="group"
                aria-label="Language selection"
              >
                <button
                  className={`${styles.utilityBtn} ${lang === "en" ? styles.utilityBtnActive : ""}`}
                  onClick={() => setLang("en")}
                  aria-label="Switch to English"
                >
                  English
                </button>
                <button
                  className={`${styles.utilityBtn} ${lang === "hi" ? styles.utilityBtnActive : ""}`}
                  onClick={() => setLang("hi")}
                  aria-label="Switch to Hindi"
                  style={{ fontFamily: "var(--font-devanagari)" }}
                >
                  हिन्दी
                </button>
              </div>

              <span className={styles.utilityDivider} aria-hidden="true" />

              {/* Skip to Content */}
              <a href="#main-content" className={styles.utilityBtn}>
                Skip to Main Content
              </a>
            </div>
          </div>
        </div>

        {/* ════════════ TIER 2 — Header / Branding ════════════ */}
        <div className={styles.headerBar}>
          <div className={`container ${styles.headerInner}`}>
            {/* Left: Emblem + Branding */}
            <Link to="/" className={styles.brandingLink}>
              <div className={styles.emblemsWrapper}>
                <img
                  src={haryanaLogo}
                  alt="Haryana Government Emblem"
                  className={styles.emblem}
                />
                <span className={styles.emblemDivider}></span>
                <img
                  src={hshecLogo}
                  alt="HSHEC Official Emblem"
                  className={styles.emblem}
                />
              </div>
              <div className={styles.brandingText}>
                <span className={styles.deptName}>GOVERNMENT OF HARYANA</span>
                <h1 className={styles.councilName}>
                  Haryana State Higher Education Council
                </h1>
                <span className={styles.tagline}>
                  <span style={{ fontFamily: "var(--font-devanagari)" }}>
                    हरियाणा राज्य उच्चतर शिक्षा परिषद
                  </span>
                  {" · "}Shiksha Setu
                </span>
              </div>
            </Link>

            {/* Right: Search + Sign In */}
            <div className={styles.headerActions}>
              <div className={styles.searchWrapper}>
                <svg
                  className={styles.searchIcon}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="search"
                  className={styles.searchInput}
                  placeholder="Search portal..."
                  aria-label="Search portal"
                  id="portal-search"
                />
              </div>
              {location.pathname === "/login" ? (
                <Link
                  to="/signup"
                  className={styles.ghostOrangeBtn}
                  id="nav-signup-btn"
                >
                  Sign Up
                </Link>
              ) : location.pathname === "/signup" ? (
                <Link
                  to="/login"
                  className={styles.ghostOrangeBtn}
                  id="nav-signin-btn"
                >
                  Sign In
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className={styles.signInBtn}
                    id="sign-in-btn"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    className={styles.registerBtn}
                    id="register-btn"
                  >
                    Register Now
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        {/* ════════════ TIER 3 — Primary Navigation ════════════ */}
        <nav className={styles.primaryNav} aria-label="Primary navigation">
          <div className={`container ${styles.navInner}`}>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`${styles.navLink} ${isActive(link.path) ? styles.navLinkActive : ""}`}
              >
                {link.label}
              </Link>
            ))}

            {/* Mobile Hamburger Button */}
            <button
              className={styles.mobileMenuBtn}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle mobile menu"
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Mobile Drawer */}
          <div
            className={`${styles.mobileDrawer} ${isMobileMenuOpen ? styles.mobileDrawerOpen : ""}`}
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`${styles.mobileNavLink} ${isActive(link.path) ? styles.mobileNavLinkActive : ""}`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      </header>
      <MobNavbar />
    </>
  );
};

export default Navbar;
