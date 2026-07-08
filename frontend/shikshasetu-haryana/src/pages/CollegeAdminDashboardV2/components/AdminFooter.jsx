import React from "react";
import { Building2, Mail, MapPin, ShieldCheck, Lock, FileDown, Phone } from "lucide-react";
import styles from "./AdminFooter.module.css";

const AdminFooter = ({
  academicYear = "",
  adminEmail = "admin@haryana.gov.in",
}) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        
        {/* Left Section: Branding & Badges */}
        <div className={styles.brandSection}>
          <div className={styles.brandHeader}>
            <div className={styles.logoBadge}>
              <Building2 size={20} className={styles.logoIcon} />
            </div>
            <div>
              <span className={styles.kicker}>Department of Higher Education</span>
              <h3 className={styles.title}>MSCMEP</h3>
            </div>
          </div>
          <p className={styles.description}>
            Statewide compliance, performance monitoring, and quality benchmark tracking portal for Sanskriti Model Colleges across Haryana.
          </p>
          <div className={styles.badgeGroup}>
            {academicYear && (
              <span className={styles.pillBadge}>
                <Lock size={12} />
                Cycle: {academicYear}
              </span>
            )}
            <span className={`${styles.pillBadge} ${styles.verified}`}>
              <ShieldCheck size={12} />
              DHE Verified
            </span>
          </div>
        </div>

        {/* Middle Section: Support Info */}
        <div className={styles.contactSection}>
          <h4 className={styles.sectionTitle}>Support & Assistance</h4>
          <div className={styles.contactGrid}>
            <a href="tel:01722570743" className={styles.contactItem}>
              <Phone size={15} className={styles.contactIcon} />
              <div>
                <span className={styles.contactLabel}>Helpline</span>
                <span className={styles.contactValue}>0172-2570743</span>
              </div>
            </a>
            
            <a href="mailto:modelsanskriticollege@gmail.com" className={styles.contactItem}>
              <Mail size={15} className={styles.contactIcon} />
              <div>
                <span className={styles.contactLabel}>Technical Helpdesk</span>
                <span className={styles.contactValue}>modelsanskriticollege@gmail.com</span>
              </div>
            </a>

            <div className={styles.contactItem}>
              <MapPin size={15} className={styles.contactIcon} />
              <div>
                <span className={styles.contactLabel}>Headquarters</span>
                <span className={styles.contactValue}>Takniki Shiksha Sadan, Sector-04, Panchkula</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Bottom Bar */}
      <div className={styles.bottomBar}>
        <span className={styles.copyright}>
          &copy; {currentYear} Government of Haryana. All rights reserved.
        </span>
        <span className={styles.disclaimer}>
          Designed & maintained by DHE Haryana
        </span>
      </div>
    </footer>
  );
};

export default AdminFooter;
