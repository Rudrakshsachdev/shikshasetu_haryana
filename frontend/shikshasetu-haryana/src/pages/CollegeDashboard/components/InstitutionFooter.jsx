import React from "react";
import { Building2, Mail, MapPin, ShieldCheck, Phone } from "lucide-react";
import { motion } from "framer-motion";
import styles from "./InstitutionFooter.module.css";

const InstitutionFooter = ({
  institutionName = "Institution",
  aisheCode = "",
  academicYear = "",
  principalName = "",
}) => {
  const currentYear = new Date().getFullYear();

  return (
    <motion.footer 
      className={styles.footer}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <div className={styles.inner}>
        
        {/* Left Section: Branding */}
        <div className={styles.leftColumn}>
          <div className={styles.brandRow}>
            <div className={styles.brandMark}>
              <Building2 size={18} className={styles.logoIcon} />
            </div>
            <div>
              <span className={styles.kicker}>MSCMEP — Department of Higher Education</span>
              <h3 className={styles.title}>{institutionName || "Institution"}</h3>
            </div>
          </div>

          <p className={styles.description}>
            A secure workspace for Sanskriti Model College compliance, academic planning,
            and institutional data management.
          </p>

          <div className={styles.badgeRow}>
            {aisheCode && (
              <span className={styles.badge}>
                AISHE: {aisheCode}
              </span>
            )}
            {academicYear && (
              <span className={styles.badgeMuted}>
                Cycle: {academicYear}
              </span>
            )}
          </div>
        </div>

        {/* Middle Section: Support Links */}
        <div className={styles.middleColumn}>
          <h4 className={styles.sectionTitle}>Support Contacts</h4>
          <div className={styles.contactList}>
            <a href="tel:01722570743" className={styles.contactItem}>
              <Phone size={15} className={styles.contactIcon} />
              <span>0172-2570743</span>
            </a>
            <a href="mailto:modelsanskriticollege@gmail.com" className={styles.contactItem}>
              <Mail size={15} className={styles.contactIcon} />
              <span>modelsanskriticollege@gmail.com</span>
            </a>
            <div className={styles.contactItem}>
              <MapPin size={15} className={styles.contactIcon} />
              <span>Takniki Shiksha Sadan, Sector-04, Panchkula</span>
            </div>
          </div>
        </div>

        {/* Right Section: Principal Info */}
        <div className={styles.rightColumn}>
          <div className={styles.principalCard}>
            <div className={styles.metaLabel}>Logged in Principal</div>
            <div className={styles.metaValue}>{principalName || "Institution Principal"}</div>
            <div className={styles.infoRow}>
              <ShieldCheck size={14} className={styles.verifiedIcon} />
              <span>Authorized Principal Access</span>
            </div>
          </div>
        </div>

      </div>

      {/* Bottom Bar */}
      <div className={styles.bottomBar}>
        <span>&copy; {currentYear} MSCMEP Haryana. All rights reserved.</span>
        <span>Designed & maintained by DHE Haryana</span>
      </div>
    </motion.footer>
  );
};

export default InstitutionFooter;