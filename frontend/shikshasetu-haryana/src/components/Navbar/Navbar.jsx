import React, { useState, useCallback } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, LogIn } from "lucide-react";
import styles from "./Navbar.module.css";
import hshecLogo from "../../assets/hshec_logo.png";
import haryanaLogo from "../../assets/haryana-logo.png";
import MobNavbar from "../MobNavbar/MobNavbar";
import IndianFlagStrip from "../IndianFlagStrip/IndianFlagStrip";

const NAV_LINKS = [
  { label: "Home", path: "/" },
  { label: "About", path: "/about" },
  { label: "Events", path: "/events" },
  { label: "Downloads", path: "/downloads" },
  { label: "News & Notices", path: "/news-notices" },
];

const Navbar = () => {
  const location = useLocation();
  const [fontSize, setFontSize] = useState(100); // percentage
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
            {/* Left: Government labels */}
            <div className={styles.utilityLeft}>
              <span
                className={styles.utilityItem}
                style={{ fontWeight: "600" }}
              >
                भारत सरकार | Government of India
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

              {/* Screen Reader Access */}
              <a href="#main-content" className={styles.utilityBtn}>
                Screen Reader Access
              </a>
            </div>
          </div>
        </div>

        <IndianFlagStrip />

        {/* ════════════ TIER 2 — Header / Branding ════════════ */}
        <div className={styles.headerBar}>
          <div className={`container ${styles.headerInner}`}>
            {/* Left: Emblem + Branding */}
            <Link to="/" className={styles.brandingLink}>
              <img
                src={hshecLogo}
                alt="HSHEC Official Emblem"
                className={styles.emblem}
              />
              <div className={styles.brandingText}>
                <span className={styles.deptName}>GOVERNMENT OF HARYANA</span>
                <h1 className={styles.councilName}>
                  Haryana State Higher Education Council
                </h1>
                <span className={styles.tagline}>
                  Model Sanskriti College Monitoring and Evaluation Platform
                </span>
              </div>
            </Link>

            {/* Right: Login + Emblem */}
            <div className={styles.headerActions}>
              {location.pathname === "/auth/login" ? (
                <Link
                  to="/auth/register"
                  className={styles.loginBtn}
                  id="nav-signup-btn"
                >
                  <LogIn size={16} />
                  Sign Up
                </Link>
              ) : location.pathname === "/auth/register" ? (
                <Link
                  to="/auth/login"
                  className={styles.loginBtn}
                  id="nav-signin-btn"
                >
                  <LogIn size={16} />
                  Sign In
                </Link>
              ) : (
                <Link
                  to="/auth/login"
                  className={styles.loginBtn}
                  id="sign-in-btn"
                >
                  <LogIn size={16} />
                  Login
                </Link>
              )}
              <img
                src={haryanaLogo}
                alt="Haryana Government Emblem"
                className={styles.govEmblemRight}
              />
            </div>
          </div>
        </div>

        {/* ════════════ TIER 3 — Primary Navigation ════════════ */}
        <nav className={styles.primaryNav} aria-label="Primary navigation">
          <div className={`container ${styles.navInner}`}>
            <div className={styles.navLinks}>
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`${styles.navLink} ${isActive(link.path) ? styles.navLinkActive : ""}`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <span
              className={styles.navMotto}
              style={{ fontFamily: "var(--font-devanagari)" }}
            >
              सत्यमेव जयते
            </span>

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
