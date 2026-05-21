import React from "react";
import { ArrowUpRight, Building2, Mail, MapPin, ShieldCheck } from "lucide-react";
import styles from "./AdminFooter.module.css";

const AdminFooter = ({
  academicYear = "",
  adminEmail = "admin@haryana.gov.in",
}) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.leftColumn}>
          <div className={styles.brandRow}>
            <div className={styles.brandMark}>
              <Building2 size={18} />
            </div>
            <div>
              <div className={styles.kicker}>Administrative Control Center</div>
              <h3 className={styles.title}>ShikshaSetu Admin Portal</h3>
            </div>
          </div>
          <p className={styles.description}>
            Central administrative dashboard for statewide institution compliance,
            academic planning, and regulatory oversight.
          </p>
          <div className={styles.badgeRow}>
            {academicYear && <span className={styles.badgeMuted}>{academicYear}</span>}
          </div>
        </div>

        <div className={styles.middleColumn}>
          <div className={styles.infoRow}>
            <ShieldCheck size={16} />
            <span>Authorized DHE administrative access only.</span>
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
          <div className={styles.metaLabel}>DHE Administrator</div>
          <div className={styles.metaValue}>{adminEmail}</div>
          <div className={styles.metaLabel}>Ready for export</div>
          <button className={styles.actionLink} type="button">
            Review dashboard report <ArrowUpRight size={14} />
          </button>
        </div>
      </div>

      <div className={styles.bottomBar}>
        <span>© {currentYear} ShikshaSetu Haryana</span>
        <span>{academicYear ? `Active cycle: ${academicYear}` : "Administrative records managed securely"}</span>
      </div>
    </footer>
  );
};

export default AdminFooter;
