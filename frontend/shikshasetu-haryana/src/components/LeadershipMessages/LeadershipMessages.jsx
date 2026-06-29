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
    title: "Hon'ble Governor, Haryana",
    //designation: "Patron, Haryana State Higher Education Council",
    portrait: governorPortrait,
    messageHeading: "Message from the Governor",
    message:
      "Haryana has the potential to emerge as a premier knowledge and innovation hub. “Samarth Haryana” is not merely a slogan, but a guiding philosophy aimed at transforming aspiration into achievement through innovation, collaboration and knowledge-driven governance. It is through integrated efforts across policy, technology, education and industry that we shall build a truly Samarth Haryana.",
    closing: "With best wishes,",
  },
  {
    id: "cm",
    name: "Shri Nayab Singh Saini",
    title: "Hon'ble Chief Minister, Haryana",
    //designation: "Chairman, NEP 2020 Implementation Cell",
    portrait: cmPortrait,
    messageHeading: "Message from the Hon'ble Chief Minister",
    message:
      "Our vision is to establish Haryana as a global destination for higher education. In pursuit of this objective, in first phase one government college in each district will be developed as a Model Sanskriti College, on the lines of the Government Model Sanskriti Schools. These Model Sanskriti Colleges will serve as institutions of academic excellence, with high educational standards, dedicated teaching facilities, modern infrastructure and a strong focus on student welfare.",
    closing: "Jai Hind, Jai Haryana.",
  },
  {
    id: "minister",
    name: "Shri Mahipal Dhanda",
    title: "Hon'ble Education Minister, Haryana",
    //designation: "Vice-President, Haryana State Higher Education Council",
    portrait: haryanaEducationMinister,
    messageHeading: "Message from the Hon'ble Education Minister",
    message:
      "The Government is committed to developing Model Sanskriti Colleges as centres of excellence in higher education. In the first phase, 22 colleges across the State will be strengthened with improved infrastructure, academic facilities and student support systems, with a long-term vision to upgrade eligible institutions into universities. This dedicated portal will regularly track the progress of these colleges on key parameters such as enrolment, infrastructure, faculty, academic performance and institutional development, ensuring timely review and effective implementation.",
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
