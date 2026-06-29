import React, { useState, useEffect } from "react";
import Navbar from "../../components/Navbar/Navbar";
import ShikshaSetuHero from "../../components/ShikshaSetuHero/ShikshaSetuHero";
import LeadershipMessages from "../../components/LeadershipMessages/LeadershipMessages";
import InstitutionalCategorySection from "../../components/InstitutionalCategorySection/InstitutionalCategorySection";
import LatestNews from "../../components/LatestNews/LatestNews";
import PublicAnalyticsSection from "../../components/PublicAnalyticsSection/PublicAnalyticsSection";
// import HomeEventsDownloads from "../../components/HomeEventsDownloads/HomeEventsDownloads";
import Footer from "../../components/Footer/Footer";
import styles from "./Home.module.css";
// import Schemes from "../Schemes/Schemes";
// import HaryanaMapSection from "../../components/HaryanaMap/HaryanaMapSection";
import { fetchPublicNewsNotices } from "../../services/api";

const Home = () => {
  const [newsNotices, setNewsNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadNewsNotices = async () => {
      try {
        setLoading(true);
        const data = await fetchPublicNewsNotices();
        setNewsNotices(Array.isArray(data) ? data : []);
        setError(null);
      } catch (err) {
        console.error("Failed to load news & notices on home page:", err);
        setError("Unable to sync latest circulars.");
      } finally {
        setLoading(false);
      }
    };
    loadNewsNotices();
  }, []);

  return (
    <div className={styles.homeContainer}>
      <Navbar />
      <main className={styles.mainContent}>
        <ShikshaSetuHero newsNotices={newsNotices} loading={loading} />
        <LeadershipMessages />
        <InstitutionalCategorySection />
        {/* <LatestNews newsNotices={newsNotices} loading={loading} error={error} /> */}
        {/* <PublicAnalyticsSection /> */}
        {/* <HomeEventsDownloads /> */}
        {/* <Schemes isPage={false} /> */}
        {/* <HaryanaMapSection /> */}
      </main>
      <Footer newsNotices={newsNotices} />
    </div>
  );
};

export default Home;

