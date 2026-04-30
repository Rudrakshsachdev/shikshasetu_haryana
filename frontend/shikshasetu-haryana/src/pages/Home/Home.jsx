import React from "react";
import Navbar from "../../components/Navbar/Navbar";
import Hero from "../../components/Hero/Hero";
import MobHero from "../../components/MobHero/MobHero";
import LeadershipMessages from "../../components/LeadershipMessages/LeadershipMessages";
import LatestNews from "../../components/LatestNews/LatestNews";
import Footer from "../../components/Footer/Footer";
import styles from "./Home.module.css";
import Schemes from "../Schemes/Schemes";
import HaryanaMapSection from "../../components/HaryanaMap/HaryanaMapSection";

const Home = () => {
  return (
    <div className={styles.homeContainer}>
      <Navbar />
      <main className={styles.mainContent}>
        <Hero />
        <MobHero />
        <LeadershipMessages />
        <LatestNews />
        <Schemes isPage={false} />
        <HaryanaMapSection />
      </main>
      <Footer />
    </div>
  );
};

export default Home;
