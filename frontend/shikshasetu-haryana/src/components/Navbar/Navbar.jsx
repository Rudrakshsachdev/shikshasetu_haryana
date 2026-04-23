import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import styles from './Navbar.module.css';
import haryanaLogo from '../../assets/haryana-logo.png';
import Button from '../Button/Button';

const Navbar = () => {
  const location = useLocation();

  return (
    <nav className={styles.navbar}>
      <div className={`container ${styles.navContainer}`}>
        <Link to="/" className={styles.logoLink}>
          <div className={styles.logoContainer}>
            <img src={haryanaLogo} alt="Haryana Government Logo" className={styles.logo} />
            <div className={styles.brandText}>
              <h1 className={styles.brandTitle}>Shiksha Setu</h1>
              <p className={styles.brandSubtitle}>Department of Higher Education</p>
            </div>
          </div>
        </Link>
        
        <div className={styles.navActions}>
          <Link 
            to="/login" 
            className={`${styles.navLink} ${location.pathname === '/login' ? styles.active : ''}`}
          >
            Sign In
          </Link>
          <Link to="/signup">
            <Button 
              variant={location.pathname === '/signup' ? 'primary' : 'secondary'}
              className={styles.registerBtn}
            >
              Register Institution
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
