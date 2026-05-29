import React from "react";
import { ArrowUpRight, Building2, Mail, MapPin, ShieldCheck } from "lucide-react";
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
        <div className={styles.leftColumn}>
          <div className={styles.brandRow}>
            <motion.div 
              className={styles.brandMark}
              whileHover={{ scale: 1.08, rotate: 4 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 15 }}
            >
              <Building2 size={18} />
            </motion.div>
            <div>
              <div className={styles.kicker}>Institution Dashboard</div>
              <h3 className={styles.title}>{institutionName || "Institution"}</h3>
            </div>
          </div>

          <p className={styles.description}>
            A secure, clean workspace for institutional compliance, academic planning,
            and dashboard-level reporting.
          </p>

          <div className={styles.badgeRow}>
            {aisheCode && (
              <motion.span 
                className={styles.badge}
                whileHover={{ scale: 1.04, backgroundColor: 'rgba(249, 115, 22, 0.2)' }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                AISHE: {aisheCode}
              </motion.span>
            )}
            {academicYear && (
              <motion.span 
                className={styles.badgeMuted}
                whileHover={{ scale: 1.04, backgroundColor: 'rgba(148, 163, 184, 0.2)' }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                {academicYear}
              </motion.span>
            )}
          </div>
        </div>

        <div className={styles.middleColumn}>
          <div className={styles.infoRow}>
            <ShieldCheck size={16} />
            <span>Designed for principal-level access and institutional updates.</span>
          </div>
          <div className={styles.infoRow}>
            <Mail size={16} />
            <span>support@shikshasetu.hry.gov.in</span>
          </div>
          <div className={styles.infoRow}>
            <MapPin size={16} />
            <span>Government of Haryana • Higher Education Portal</span>
          </div>
        </div>

        <div className={styles.rightColumn}>
          <div className={styles.metaLabel}>Principal</div>
          <div className={styles.metaValue}>{principalName || "Institution Principal"}</div>

          <div className={styles.metaLabel}>Ready for export</div>
          <motion.button 
            className={styles.actionLink} 
            type="button"
            whileHover={{ x: 4, color: '#fed7aa' }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 350, damping: 15 }}
          >
            Review dashboard report <ArrowUpRight size={14} />
          </motion.button>
        </div>
      </div>

      <div className={styles.bottomBar}>
        <span>© {currentYear} ShikshaSetu Haryana</span>
        <span>{academicYear ? `Active cycle: ${academicYear}` : "Institution records managed securely"}</span>
      </div>
    </motion.footer>
  );
};

export default InstitutionFooter;