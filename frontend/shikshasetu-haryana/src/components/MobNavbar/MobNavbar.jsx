import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import styles from "./MobNavbar.module.css";
import haryanaLogo from "../../assets/haryana-logo.png";
import hshecLogo from "../../assets/hshec_logo.png";
import IndianFlagStrip from "../IndianFlagStrip/IndianFlagStrip";

const NAV_LINKS = [
  { label: "HOME", path: "/" },
  { label: "ABOUT", path: "/about" },
  { label: "SCHEMES", path: "/schemes" },
  { label: "COLLEGES", path: "/colleges" },
  { label: "NOTICES", path: "/news-notices" },
  { label: "EVENTS", path: "/events" },
  { label: "DOWNLOADS", path: "/downloads" },
];

const MobNavbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  // Close menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <div className={styles.mobNavbarContainer}>
      <div className={styles.mobUtilityBar}>
        <a
          href="https://www.india.gov.in/"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.mobUtilityLink}
        >
          भारत सरकार / Government of India
        </a>
      </div>
      <IndianFlagStrip />
      <header className={styles.header}>
        <Link to="/" className={styles.logoSection}>
          <img src={haryanaLogo} alt="Gov Haryana" className={styles.logo} />
          <div className={styles.divider} />
          <img src={hshecLogo} alt="HSHEC" className={styles.logo} />
        </Link>
        <button
          className={styles.menuBtn}
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle menu"
        >
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </header>

      {/* Backdrop */}
      <div
        className={`${styles.backdrop} ${isOpen ? styles.backdropOpen : ""}`}
        onClick={() => setIsOpen(false)}
      />

      {/* Drawer */}
      <div className={`${styles.drawer} ${isOpen ? styles.drawerOpen : ""}`}>
        <div className={styles.drawerHeader}>
          <div className={styles.drawerTitle}>
            <h3>
              Haryana State
              <br />
              Higher Education Council
            </h3>
          </div>
          <button
            className={styles.menuBtn}
            onClick={() => setIsOpen(false)}
            aria-label="Close menu"
          >
            <X size={24} />
          </button>
        </div>

        <nav className={styles.navLinks}>
          {NAV_LINKS.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`${styles.navLink} ${isActive(link.path) ? styles.active : ""}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className={styles.drawerFooter}>
          <Link to="/auth/login" className={styles.loginBtn}>
            Sign In
          </Link>
          <Link to="/auth/register" className={styles.signupBtn}>
            Register Now
          </Link>
        </div>
      </div>
    </div>
  );
};

export default MobNavbar;
