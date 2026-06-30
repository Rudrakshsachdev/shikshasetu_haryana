import { Building2, Mail, MapPin, ShieldCheck, Lock, FileDown, Phone } from "lucide-react";
import styles from "./AdminFooter.module.css";

const AdminFooter = ({
  academicYear = "",
  adminEmail = "admin@haryana.gov.in",
}) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.glowEffect} />
      <div className={styles.inner}>
        {/* Left Column: Brand & Description */}
        <div className={styles.leftColumn}>
          <div className={styles.brandRow}>
            <div className={styles.brandMark}>
              <Building2 size={20} />
            </div>
            <div>
              <div className={styles.kicker}>Administrative Control Center</div>
              <h3 className={styles.title}>ShikshaSetu Admin Portal</h3>
            </div>
          </div>
          <p className={styles.description}>
            Statewide compliance monitoring system for higher education. Tracking performance metrics, action plans, and quality benchmarks for colleges across Haryana.
          </p>
          <div className={styles.badgeRow}>
            {academicYear && (
              <span className={styles.badge}>
                <Lock size={12} className={styles.badgeIcon} />
                Cycle: {academicYear}
              </span>
            )}
            <span className={styles.badgeVerified}>
              <ShieldCheck size={12} className={styles.badgeIcon} />
              DHE Verified
            </span>
          </div>
        </div>

        {/* Middle Column: Support & Contact Details */}
        <div className={styles.middleColumn}>
          <h4 className={styles.sectionHeading}>System Channels</h4>
          <div className={styles.linkList}>
            <a href="tel:01722570743" className={styles.infoRow}>
              <div className={styles.iconWrapper}>
                <Phone size={15} />
              </div>
              <div className={styles.infoContent}>
                <span className={styles.infoLabel}>Contact Number</span>
                <span className={styles.infoValue}>0172-2570743</span>
              </div>
            </a>
            <a href="mailto:modelsanskriticollege@gmail.com" className={styles.infoRow}>
              <div className={styles.iconWrapper}>
                <Mail size={15} />
              </div>
              <div className={styles.infoContent}>
                <span className={styles.infoLabel}>Technical Support</span>
                <span className={styles.infoValue}>modelsanskriticollege@gmail.com</span>
              </div>
            </a>
            <div className={styles.infoRow}>
              <div className={styles.iconWrapper}>
                <MapPin size={15} />
              </div>
              <div className={styles.infoContent}>
                <span className={styles.infoLabel}>Department HQ</span>
                <span className={styles.infoValue}>Takniki Shiksha Sadan, Sector-04, Panchkula</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Administrator & Export Card */}
        <div className={styles.rightColumn}>
          <div className={styles.adminCard}>
            <div className={styles.adminHeader}>
              <div className={styles.adminIndicator} />
              <span className={styles.adminLabel}>Logged in as</span>
            </div>
            <div className={styles.adminEmail} title={adminEmail}>{adminEmail}</div>
            
            <button className={styles.exportButton} type="button">
              <span className={styles.exportText}>Review Dashboard Report</span>
              <div className={styles.exportIconWrapper}>
                <FileDown size={14} />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className={styles.bottomBar}>
        <div className={styles.copyright}>
          © {currentYear} Department of Higher Education (DHE), Government of Haryana. All rights reserved.
        </div>
        <div className={styles.bottomLinks}>
          <span className={styles.systemStatus}>
            <span className={styles.statusPulse} />
            Secure Portal Session
          </span>
        </div>
      </div>
    </footer>
  );
};

export default AdminFooter;
