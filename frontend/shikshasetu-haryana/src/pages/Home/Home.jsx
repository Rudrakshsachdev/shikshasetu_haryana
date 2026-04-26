import React from "react";
import Navbar from "../../components/Navbar/Navbar";
import Hero from "../../components/Hero/Hero";
import LeadershipMessages from "../../components/LeadershipMessages/LeadershipMessages";
import LatestNews from "../../components/LatestNews/LatestNews";
import Footer from "../../components/Footer/Footer";
import styles from "./Home.module.css";
import Schemes from "../Schemes/Schemes";

const Home = () => {
  return (
    <div className={styles.homeContainer}>
      <Navbar />
      <main className={styles.mainContent}>
        <Hero />
        <LeadershipMessages />
        <LatestNews />
        <Schemes isPage={false} />
      </main>
      <Footer />
    </div>
  );
};

export default Home;
