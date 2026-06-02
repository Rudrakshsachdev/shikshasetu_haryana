import React from "react";
import Navbar from "../../components/Navbar/Navbar";
import ShikshaSetuHero from "../../components/ShikshaSetuHero/ShikshaSetuHero";
import LeadershipMessages from "../../components/LeadershipMessages/LeadershipMessages";
import LatestNews from "../../components/LatestNews/LatestNews";
import HomeEventsDownloads from "../../components/HomeEventsDownloads/HomeEventsDownloads";
import Footer from "../../components/Footer/Footer";
import styles from "./Home.module.css";
import Schemes from "../Schemes/Schemes";
import HaryanaMapSection from "../../components/HaryanaMap/HaryanaMapSection";

const Home = () => {
  return (
    <div className={styles.homeContainer}>
      <Navbar />
      <main className={styles.mainContent}>
        <ShikshaSetuHero />
        <LeadershipMessages />
        <LatestNews />
        <HomeEventsDownloads />
        <Schemes isPage={false} />
        <HaryanaMapSection />
      </main>
      <Footer />
    </div>
  );
};

export default Home;
