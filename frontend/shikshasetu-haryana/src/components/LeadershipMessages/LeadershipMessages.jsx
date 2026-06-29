import React, { useState, useEffect, useCallback, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./LeadershipMessages.module.css";
import governorPortrait from "../../assets/haryana-governor.jpg";
import cmPortrait from "../../assets/haryana-cm.jpg";
import haryanaEducationMinister from "../../assets/haryana-education-minister.jpg"

const LEADERS = [
  {
    id: "governor",
    name: "Prof. Ashim Kumar Ghosh",
    title: "Governor, State of Haryana",
    //designation: "Patron, Haryana State Higher Education Council",
    portrait: governorPortrait,
    messageHeading: "Message from the Governor",
    message:
      "Quality higher education is the cornerstone of a progressive and prosperous society. The National Education Policy 2020 envisions a transformative overhaul of our academic institutions — and it is portals like MSCMEP that bring this vision to life. By digitizing institutional compliance and enabling transparent, data-driven evaluation, we are laying the foundation for a higher education ecosystem built on accountability and excellence. I urge every college in Haryana to actively participate in this initiative and contribute to the academic betterment of our students and our state.",
    closing: "With best wishes,",
  },
  {
    id: "cm",
    name: "Shri Nayab Singh Saini",
    title: "Chief Minister, Government of Haryana",
    //designation: "Chairman, NEP 2020 Implementation Cell",
    portrait: cmPortrait,
    messageHeading: "Message from the Hon'ble Chief Minister",
    message:
      "Our government is firmly committed to modernizing the higher education infrastructure of Haryana through technology and data-driven governance. MSCMEP represents a flagship digital initiative under the NEP 2020 implementation framework — empowering institutions with structured submission tools, enabling administrators with real-time evaluation dashboards, and ensuring equitable access to government schemes for colleges across all 22 districts. I personally endorse this platform as a critical step toward building a transparent, efficient, and future-ready academic ecosystem for the youth of Haryana.",
    closing: "Jai Hind, Jai Haryana.",
  },
  {
    id: "minister",
    name: "Shri Mahipal Dhanda",
    title: "Hon'ble Education Minister, State of Haryana",
    //designation: "Vice-President, Haryana State Higher Education Council",
    portrait: haryanaEducationMinister,
    messageHeading: "Message from the Hon'ble Education Minister",
    message:
      "MSCMEP is a monumental leap forward for higher education in Haryana. By integrating academic resources, digital certifications, and modern infrastructure evaluation schemes under a single platform, we are translating the principles of the NEP 2020 into tangible student achievements. My ministry is committed to providing absolute administrative and financial support to ensure our universities and colleges rank among the best in the nation. I encourage all institutions to leverage this portal to elevate their standards of academic performance.",
    closing: "Best regards,",
  },
];

const AUTO_SCROLL_DELAY = 8000; // 8 seconds

const LeadershipMessages = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const timerRef = useRef(null);

  const goTo = useCallback((index) => {
    setActiveIndex(index);
  }, []);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % LEADERS.length);
  }, []);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + LEADERS.length) % LEADERS.length);
  }, []);

  // Auto-scroll timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % LEADERS.length);
    }, AUTO_SCROLL_DELAY);

    return () => clearInterval(timerRef.current);
  }, [activeIndex]);

  const leader = LEADERS[activeIndex];

  return (
    <section
      className={styles.section}
      aria-label="Messages from Leadership"
    >
      {/* ── Section Header ── */}
      <div className={styles.sectionHeader}>
        <div className={styles.accentBar} aria-hidden="true" />
        <h2 className={styles.sectionTitle}>Messages from Leadership</h2>
        <p className={styles.sectionSubtitle}>
          Guiding Haryana's Higher Education Transformation
        </p>
      </div>

      {/* ── Carousel ── */}
      <div className={styles.carouselWrapper}>
        {/* Left Chevron */}
        <button
          className={`${styles.chevronBtn} ${styles.chevronLeft}`}
          onClick={goPrev}
          aria-label="Previous message"
        >
          <ChevronLeft size={24} />
        </button>

        {/* Card */}
        <div className={styles.cardOuter}>
          <div
            className={styles.cardTrack}
            style={{ transform: `translateX(-${activeIndex * 100}%)` }}
          >
            {LEADERS.map((l) => (
              <div className={styles.card} key={l.id}>
                {/* Left Column: Portrait */}
                <div className={styles.portraitCol}>
                  <div className={styles.portraitFrame}>
                    <img
                      src={l.portrait}
                      alt={`Official portrait of ${l.name}`}
                      className={styles.portraitImg}
                      loading="lazy"
                    />
                  </div>
                  <div className={styles.identityBlock}>
                    <span className={styles.leaderName}>{l.name}</span>
                    <span className={styles.leaderTitle}>{l.title}</span>
                    <span className={styles.leaderDesignation}>
                      {l.designation}
                    </span>
                  </div>
                </div>

                {/* Right Column: Message */}
                <div className={styles.messageCol}>
                  <span className={styles.quoteOpen} aria-hidden="true">
                    "
                  </span>
                  <h3 className={styles.messageHeading}>{l.messageHeading}</h3>
                  <p className={styles.messageText}>{l.message}</p>
                  <p className={styles.messageClosing}>{l.closing}</p>
                  <p className={styles.messageSignature}>{l.name}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Chevron */}
        <button
          className={`${styles.chevronBtn} ${styles.chevronRight}`}
          onClick={goNext}
          aria-label="Next message"
        >
          <ChevronRight size={24} />
        </button>
      </div>

      {/* ── Dot Indicators ── */}
      <div className={styles.dotsRow} role="tablist" aria-label="Message navigation">
        {LEADERS.map((l, i) => (
          <button
            key={l.id}
            className={`${styles.dot} ${i === activeIndex ? styles.dotActive : ""}`}
            onClick={() => goTo(i)}
            role="tab"
            aria-selected={i === activeIndex}
            aria-label={`View message from ${l.name}`}
          />
        ))}
      </div>

      {/* ── Bottom Divider ── */}
      <div className={styles.bottomDivider} aria-hidden="true" />
    </section>
  );
};

export default LeadershipMessages;
