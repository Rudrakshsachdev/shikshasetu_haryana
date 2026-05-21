import React from "react";
import { ArrowUpRight, Building2, Mail, MapPin, ShieldCheck } from "lucide-react";
import styles from "./InstitutionFooter.module.css";

const InstitutionFooter = ({
  institutionName = "Institution",
  aisheCode = "",
  academicYear = "",
  principalName = "",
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
              <div className={styles.kicker}>Institution Dashboard</div>
              <h3 className={styles.title}>{institutionName || "Institution"}</h3>
            </div>
          </div>

          <p className={styles.description}>
            A secure, clean workspace for institutional compliance, academic planning,
            and dashboard-level reporting.
          </p>

          <div className={styles.badgeRow}>
            {aisheCode && <span className={styles.badge}>AISHE: {aisheCode}</span>}
            {academicYear && <span className={styles.badgeMuted}>{academicYear}</span>}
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
          <button className={styles.actionLink} type="button">
            Review dashboard report <ArrowUpRight size={14} />
          </button>
        </div>
      </div>

      <div className={styles.bottomBar}>
        <span>© {currentYear} ShikshaSetu Haryana</span>
        <span>{academicYear ? `Active cycle: ${academicYear}` : "Institution records managed securely"}</span>
      </div>
    </footer>
  );
};

export default InstitutionFooter;