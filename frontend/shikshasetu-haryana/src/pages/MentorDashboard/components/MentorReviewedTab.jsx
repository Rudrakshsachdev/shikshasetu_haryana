import React, { useState, useEffect } from "react";
import { Eye, Search, FileText, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { fetchMentorAssignments } from "../../../services/api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { getRoleRoutePrefix } from "../../../utils/auth";
import styles from "../MentorDashboard.module.css";

const MentorReviewedTab = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const loadReviewedColleges = async () => {
      try {
        const data = await fetchMentorAssignments();
        // Filter only completed reviews
        const reviewed = (data || []).filter(c => c.review_status === "Completed");
        setColleges(reviewed);
      } catch (err) {
        console.error("Failed to load reviewed colleges:", err);
      } finally {
        setLoading(false);
      }
    };
    loadReviewedColleges();
  }, []);

  const filteredColleges = colleges.filter((c) => {
    const q = searchQuery.toLowerCase();
    return (
      c.college_name?.toLowerCase().includes(q) ||
      c.district?.toLowerCase().includes(q) ||
      c.college_code?.toLowerCase().includes(q)
    );
  });

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "20px", width: "100%" }}>
        <div className={styles.leaderboardCard} style={{ padding: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px", alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <div className={`${styles.skeleton} ${styles.skeletonText}`} style={{ width: "120px", height: "12px" }} />
              <div className={`${styles.skeleton} ${styles.skeletonText}`} style={{ width: "220px", height: "22px" }} />
            </div>
            <div className={`${styles.skeleton}`} style={{ width: "240px", height: "38px", borderRadius: "8px" }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {[1, 2, 3].map((i) => (
              <div key={i} className={`${styles.skeleton} ${styles.skeletonRow}`} style={{ height: "48px", borderRadius: "8px" }} />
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
      style={{ display: "flex", flexDirection: "column", gap: "20px", width: "100%" }}
    >
      <div className={styles.leaderboardCard}>
        <div className={styles.leaderboardHeader} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
          <div>
            <div className={styles.leaderboardLabel}>EVALUATIONS HISTORY</div>
            <div className={styles.leaderboardTitle}>Reviewed Institutions</div>
          </div>

          <div className={styles.searchBox} style={{ margin: 0 }}>
            <Search size={15} className={styles.searchIcon} />
            <input
              type="text"
              className={styles.searchInput}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by code, name, district..."
            />
          </div>
        </div>

        <table className={styles.leaderboardTable}>
          <thead>
            <tr>
              <th>College Name</th>
              <th>District</th>
              <th>Accreditation Progress</th>
              <th>Evaluation Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredColleges.length > 0 ? filteredColleges.map((c, idx) => (
              <tr key={`${c.college_code}-${idx}`}>
                <td className={styles.collegeNameCell} style={{ fontWeight: 600 }}>
                  {c.college_name}
                  <div style={{ fontSize: "11px", color: "#94a3b8", fontWeight: 400, marginTop: "2px" }}>
                    AISHE: {c.college_code}
                  </div>
                </td>
                <td>{c.district}</td>
                <td>
                  <div style={{ fontSize: "12px", color: "#475569" }}>
                    Profile: <strong style={{ color: c.profile_status === 'submitted' ? '#22c55e' : '#f97316' }}>{c.profile_status}</strong><br/>
                    Assessment: <strong style={{ color: c.assessment_status === 'submitted' ? '#22c55e' : '#f97316' }}>{c.assessment_status}</strong>
                  </div>
                </td>
                <td>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      fontSize: '11px',
                      fontWeight: 700,
                      background: '#ecfdf5',
                      color: '#047857',
                      border: '1px solid #a7f3d0',
                      textTransform: 'uppercase',
                      letterSpacing: '0.02em',
                    }}
                  >
                    <span
                      style={{
                        width: '6px',
                        height: '6px',
                        borderRadius: '50%',
                        background: '#10b981',
                        display: 'inline-block'
                      }}
                    />
                    Verified & Completed
                  </span>
                </td>
                <td>
                  <button 
                    className={styles.reviewBtn}
                    onClick={() => {
                      const navId = c.college_user_id || c.college_code;
                      if (!navId) return;
                      const prefix = getRoleRoutePrefix(user?.role);
                      navigate(`${prefix}/college-profile/${navId}/view`);
                    }}
                  >
                    <Eye size={14} /> View Details
                  </button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="5" style={{ textAlign: "center", padding: "2.5rem", color: "#94a3b8" }}>
                  <FileText size={36} style={{ margin: "0 auto 8px auto", opacity: 0.4, display: "block" }} />
                  {searchQuery ? 'No reviews match your search query.' : 'You have not completed any evaluations yet.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};

export default MentorReviewedTab;
