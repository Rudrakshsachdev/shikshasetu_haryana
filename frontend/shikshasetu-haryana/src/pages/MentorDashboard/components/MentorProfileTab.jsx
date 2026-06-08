import React, { useState, useEffect } from "react";
import { UserCircle, Mail, Phone, Calendar, FolderOpen, FileText, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "../../../context/AuthContext";
import { fetchMentorDashboard } from "../../../services/api";
import styles from "../MentorDashboard.module.css";

const MentorProfileTab = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await fetchMentorDashboard();
        setStats(data?.stats || []);
      } catch (err) {
        console.error("Failed to load mentor stats:", err);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  const mentorName = user ? `${user.first_name || ""} ${user.last_name || ""}`.trim() : "Mentor User";
  const userInitials = (user?.first_name?.[0] || "M").toUpperCase();

  if (loading) {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: "24px", width: "100%", alignItems: "start" }}>
        {/* Shimmer Profile Details Card */}
        <div className={styles.leaderboardCard} style={{ padding: "24px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div className={`${styles.skeleton} ${styles.skeletonCircle}`} style={{ width: "80px", height: "80px", marginBottom: "16px" }} />
          <div className={`${styles.skeleton} ${styles.skeletonText}`} style={{ width: "160px", height: "20px", marginBottom: "10px" }} />
          <div className={`${styles.skeleton} ${styles.skeletonText}`} style={{ width: "120px", height: "14px", marginBottom: "20px" }} />
          <div style={{ width: "100%", height: "1px", background: "#e2e8f0", margin: "20px 0" }} />
          <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div className={`${styles.skeleton} ${styles.skeletonText}`} style={{ width: "100%", height: "16px" }} />
            <div className={`${styles.skeleton} ${styles.skeletonText}`} style={{ width: "80%", height: "16px" }} />
          </div>
        </div>

        {/* Shimmer Activity Summary Card */}
        <div className={styles.leaderboardCard} style={{ padding: "24px" }}>
          <div className={`${styles.skeleton} ${styles.skeletonText}`} style={{ width: "220px", height: "20px", marginBottom: "24px" }} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className={`${styles.skeleton}`} style={{ height: "70px", borderRadius: "8px" }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: "24px", width: "100%", alignItems: "start" }}
    >
      {/* Mentor Profile Details Card */}
      <div className={styles.leaderboardCard} style={{ padding: "24px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <div style={{
          width: "80px", height: "80px", borderRadius: "50%", background: "#f973161a", color: "#f97316",
          display: "flex", justifyContent: "center", alignItems: "center", fontSize: "2rem", fontWeight: 700,
          marginBottom: "16px", border: "2px solid #f9731633"
        }}>
          {userInitials}
        </div>

        <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 700, color: "#1e293b" }}>{mentorName}</h3>
        <span style={{
          display: "inline-block", fontSize: "11px", fontWeight: 700, color: "#ea580c",
          background: "#ea580c12", padding: "3px 10px", borderRadius: "12px", marginTop: "6px"
        }}>
          Accreditation Mentor
        </span>

        <div style={{ width: "100%", height: "1px", background: "#cbd5e1", margin: "20px 0" }} />

        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "12px", textAlign: "left" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "14px", color: "#475569" }}>
            <Mail size={16} style={{ color: "#94a3b8" }} />
            <span>{user?.email}</span>
          </div>
          {user?.phone_number && (
            <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "14px", color: "#475569" }}>
              <Phone size={16} style={{ color: "#94a3b8" }} />
              <span>{user?.phone_number}</span>
            </div>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "14px", color: "#475569" }}>
            <Calendar size={16} style={{ color: "#94a3b8" }} />
            <span>Mentor Portal Account</span>
          </div>
        </div>
      </div>

      {/* Review Activity Summary Card */}
      <div className={styles.leaderboardCard} style={{ padding: "24px" }}>
        <h4 style={{ margin: "0 0 16px 0", fontSize: "16px", fontWeight: 700, color: "#1e293b" }}>
          Allocation & Performance Summary
        </h4>

        <div className={styles.kpiRow} style={{ gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: 0 }}>
          {stats?.map((s, idx) => {
            const icons = {
              "Assigned Colleges": FolderOpen,
              "Reviews Completed": CheckCircle2,
              "Pending Review": FileText,
              "Revision Requested": FileText,
            };
            const COLORS = ["#f97316", "#22c55e", "#3b82f6", "#ef4444"];
            const Icon = icons[s.title] || FolderOpen;
            return (
              <motion.div 
                key={idx} 
                className={styles.kpiCard}
                whileHover={{ y: -4, scale: 1.015, boxShadow: '0 10px 20px rgba(0,0,0,0.06)' }}
                transition={{ duration: 0.2 }}
                style={{ padding: "20px 22px" }}
              >
                <div className={styles.kpiCardAccent} style={{ background: COLORS[idx % COLORS.length] }} />
                <div className={styles.kpiCardIcon} style={{ background: `${COLORS[idx % COLORS.length]}1A`, color: COLORS[idx % COLORS.length], top: "16px", right: "18px" }}>
                  <Icon size={18} />
                </div>
                <div className={styles.kpiCardLabel}>{s.title}</div>
                <div className={styles.kpiCardValue} style={{ fontSize: "28px" }}>{s.value}</div>
              </motion.div>
            );
          })}
        </div>

        <div style={{
          display: "flex", gap: "8px", background: "#f8fafc", padding: "14px", borderRadius: "8px",
          borderLeft: "4px solid #ea580c", marginTop: "20px"
        }}>
          <p style={{ margin: 0, fontSize: "13px", color: "#475569", lineHeight: "1.4" }}>
            <strong>Accreditation Mentor Duties:</strong> Mentors are responsible for verifying that all data entries, statutory documents, safety compliance certifications, and Self-Assessment scores are complete and accurate before making final compliance recommendations to the DHE admin panel.
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default MentorProfileTab;
