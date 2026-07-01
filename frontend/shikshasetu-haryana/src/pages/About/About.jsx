import React from "react";
import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import styles from "./About.module.css";
import hshecLogo from "../../assets/hshec_logo.png";
import {
  GraduationCap,
  Building2,
  CheckCircle2,
  BarChart3,
  Database,
  ShieldCheck,
  Eye,
  TrendingUp,
  Target,
  Compass,
  Award,
} from "lucide-react";

const About = () => {
  return (
    <div className={styles.aboutPage}>
      <Navbar />

      {/* ════════════ 1. Hero Section ════════════ */}
      <section className={styles.heroSection} aria-label="About us hero banner">
        <div className={styles.heroInner}>
          <img
            src={hshecLogo}
            alt="Haryana State Higher Education Council Logo"
            className={styles.logoImg}
          />
          <h1 className={styles.heroTitle}>MSCMEP</h1>
          <p className={styles.heroSubtitle}>Model Sanskriti Colleges — Monitoring & Evaluation Portal</p>
        </div>
      </section>

      <div className={styles.contentContainer}>
        {/* ════════════ 2. About HSHEC Section ════════════ */}
        <section className={styles.hshecSection} aria-labelledby="hshec-title">
          <div className={styles.sectionHeader}>
            <div className={styles.accentBar} />
            <h2 id="hshec-title" className={styles.sectionTitle}>
              Directorate of Higher Education
            </h2>

          </div>

          <div className={styles.textBlock}>
            <p className={styles.bodyParagraph}>
              Haryana State was carved out of erstwhile Punjab State in 1966. An incomparable heritage of antiquity, mysticism, spirituality, ancient kingdoms and a history of epic battles, multiple conquests, foreign settlers and invaders have cohered here to create a resilient, proud and robust state which has made Haryana a synonym of progress and development with the second highest per capita income in India.
            </p>
            <p className={styles.bodyParagraph}>
              Access, quality, equity, sustainability and future readiness in higher education are the guiding principles on which the vision of the State Government is based. There is strong evidence of linking education to higher growth and productivity.
            </p>
            <p className={styles.bodyParagraph}>
              In 1966, there was only Kurukshetra University, Kurukshetra and 02 government colleges. Presently the department has 38 Universities which include 01 Central University, 10 State Universities, 24 Private Universities, 3 Deemed Universities and 1 Institute of Eminence. The Governor of Haryana is the Chancellor of State Universities and the Visitor of Private Universities. Our universities are multidisciplinary with all major faculties and courses.
            </p>
            <p className={styles.bodyParagraph}>
              There are 180 Government Colleges, 02 Government Education Colleges, 97 Government Aided Colleges and 94 Self-financing colleges.
            </p>
            <p className={styles.bodyParagraph}>
              The State Government has a proactive policy of opening government colleges within a radius of 20 kms to give access to all students especially girls.
            </p>
          </div>

          <div className={styles.visionCardFull}>
            <h3 className={styles.highlightTitle}>Our Vision</h3>
            <div className={styles.visionGrid}>
              <div className={styles.visionItemCard}>
                <div className={styles.iconWrapper}><Target size={18} /></div>
                <span>To make Haryana a knowledge-based community in accordance with the principles and mandate of National Education Policy, 2020.</span>
              </div>
              <div className={styles.visionItemCard}>
                <div className={styles.iconWrapper}><Target size={18} /></div>
                <span>To provide greater opportunities of access to higher education and ensure inclusion of vulnerable groups like the poor, females and minorities.</span>
              </div>
              <div className={styles.visionItemCard}>
                <div className={styles.iconWrapper}><Target size={18} /></div>
                <span>To establish educational institutions focused on academics, research, vocational training and encourage institutions to engage in stretching the frontiers of knowledge.</span>
              </div>
              <div className={styles.visionItemCard}>
                <div className={styles.iconWrapper}><Target size={18} /></div>
                <span>To improve the quality of the educational institutions by investing in infrastructure, and faculty, academic reforms, improving governance and institutional strengthening.</span>
              </div>
              <div className={styles.visionItemCard}>
                <div className={styles.iconWrapper}><Target size={18} /></div>
                <span>To provide institutional autonomy and academic freedom to educational institutions.</span>
              </div>
              <div className={styles.visionItemCard}>
                <div className={styles.iconWrapper}><Target size={18} /></div>
                <span>To bridge the gap between educational output and industry demand through collaboration with industry.</span>
              </div>
              <div className={styles.visionItemCard}>
                <div className={styles.iconWrapper}><Target size={18} /></div>
                <span>To employ Information, Communication and Technology to share educational resources and improve the governance structure.</span>
              </div>
              <div className={styles.visionItemCard}>
                <div className={styles.iconWrapper}><Target size={18} /></div>
                <span>To create a culture of integrity, quality and excellence at an individual and institutional level.</span>
              </div>
              <div className={styles.visionItemCard}>
                <div className={styles.iconWrapper}><Target size={18} /></div>
                <span>To encourage international cooperation in the field of higher education to enhance the educational opportunities in the state.</span>
              </div>
            </div>
          </div>
        </section>

        {/* ════════════ 3. About the Platform Section ════════════ */}
        <section className={styles.platformSection} aria-labelledby="platform-title">
          <div className={styles.sectionHeader}>
            <div className={styles.accentBar} />
            <h2 id="platform-title" className={styles.sectionTitle}>
              Model Sanskriti Colleges Monitoring & Evaluation Platform
            </h2>
            <p className={styles.sectionSubtitle}>MSCMEP — Transitioning from paperwork to actionable datasets</p>
          </div>

          <div className={styles.platformCard}>
            <div className={styles.cardTopBar}>
              <span>OFFICIAL REGULATORY PORTAL</span>
              <span>REF: HSHEC/MSCMEP/2026</span>
            </div>
            <div className={styles.cardBody}>
              <div className={styles.textBlock}>
                <p className={styles.leadParagraph}>
                  MSCMEP is a specialized administrative evaluation portal designed by HSHEC to monitor, benchmark,
                  and enhance the development of Model Sanskriti Colleges in Haryana.
                </p>
                <p className={styles.bodyParagraph}>
                  Rather than dealing with physical files and disjointed reports, the platform lets colleges
                  digitally register profiles, perform self-assessments against 50 distinct NAAC grading criteria,
                  and submit three-year progress roadmaps. Centralized dashboards automatically aggregate these metrics,
                  allowing screening committees and administrators to make swift, data-driven decisions.
                </p>
              </div>

              <div className={styles.textBlock}>
                <h3 className={styles.highlightTitle}>Driving Accountability</h3>
                <p className={styles.bodyParagraph} style={{ marginBottom: "1rem" }}>
                  The portal establishes a continuous evaluation cycle. By mapping baseline metrics directly against
                  statewide benchmarks, the platform alerts principals to target performance gaps, ensures transparent
                  utilization of development grants, and maintains a clean audit trail for academic reviews.
                </p>
                <p className={styles.bodyParagraph}>
                  With automated scoring, digital document uploads, and integrated feedback systems, MSCMEP stands
                  as Haryana's definitive solution for institutional scaling and academic excellence.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ════════════ 4. Coverage & Impact Section ════════════ */}
        <section className={styles.statsSection} aria-label="Platform Coverage and Impact Statistics">
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <div className={styles.statIcon}><Building2 size={28} /></div>
              <span className={styles.statValue}>22</span>
              <span className={styles.statLabel}>Model Sanskriti Colleges</span>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statIcon}><Eye size={28} /></div>
              <span className={styles.statValue}>100%</span>
              <span className={styles.statLabel}>Centralized Monitoring</span>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statIcon}><Award size={28} /></div>
              <span className={styles.statValue}>50</span>
              <span className={styles.statLabel}>Evaluation Metrics</span>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statIcon}><TrendingUp size={28} /></div>
              <span className={styles.statValue}>3-Yr</span>
              <span className={styles.statLabel}>Progress Roadmaps</span>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statIcon}><Database size={28} /></div>
              <span className={styles.statValue}>Real-Time</span>
              <span className={styles.statLabel}>Data-Driven Insights</span>
            </div>
          </div>
        </section>

        {/* ════════════ 5. Key Features Section ════════════ */}
        <section className={styles.featuresSection} aria-labelledby="features-title">
          <div className={styles.sectionHeader}>
            <div className={styles.accentBar} />
            <h2 id="features-title" className={styles.sectionTitle}>Key Features & Capabilities</h2>
            <p className={styles.sectionSubtitle}>Designed for administrative efficiency and transparency</p>
          </div>

          <div className={styles.featuresGrid}>
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}><Eye size={20} /></div>
              <h3 className={styles.featureTitle}>Performance Monitoring</h3>
              <p className={styles.featureDesc}>
                Tracks ongoing college projects, student progression grids, and academic developments in real-time.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureIcon}><Award size={20} /></div>
              <h3 className={styles.featureTitle}>Evaluation & Assessment</h3>
              <p className={styles.featureDesc}>
                Calculates NAAC-aligned scores across criteria, including research, infrastructure, and outcomes.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureIcon}><TrendingUp size={20} /></div>
              <h3 className={styles.featureTitle}>Progress Tracking</h3>
              <p className={styles.featureDesc}>
                Monitors annual growth compared to baseline values, showing progress over a three-year roadmap.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureIcon}><BarChart3 size={20} /></div>
              <h3 className={styles.featureTitle}>Data Analytics & Reporting</h3>
              <p className={styles.featureDesc}>
                Generates district-wise reports, compliance charts, and data extracts for screening committees.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureIcon}><Compass size={20} /></div>
              <h3 className={styles.featureTitle}>Institutional Benchmarking</h3>
              <p className={styles.featureDesc}>
                Enables colleges to benchmark their metrics directly against criteria values and target milestones.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureIcon}><Building2 size={20} /></div>
              <h3 className={styles.featureTitle}>Centralized Dashboard</h3>
              <p className={styles.featureDesc}>
                Provides unified portals for Principals, DHE Admins, and Screening Committees to manage data.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureIcon}><ShieldCheck size={20} /></div>
              <h3 className={styles.featureTitle}>Transparency & Accountability</h3>
              <p className={styles.featureDesc}>
                Maintains a verifiable audit trail of submissions, status history revisions, and official feedback remarks.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureIcon}><CheckCircle2 size={20} /></div>
              <h3 className={styles.featureTitle}>Actionable Insights</h3>
              <p className={styles.featureDesc}>
                Identifies underperforming indices and alerts administrators to deploy specific remedial grants.
              </p>
            </div>
          </div>
        </section>

        {/* ════════════ 6. Vision & Mission ════════════ */}
        <section className={styles.visionMissionSection} aria-label="Council Vision and Mission statements">
          <div className={styles.visionMissionGrid}>
            <div className={styles.vmCard}>
              <div className={styles.vmHeader}>
                <span className={styles.vmIcon}><Eye size={24} /></span>
                <h3 className={styles.vmTitle}>Our Vision</h3>
              </div>
              <p className={styles.vmText}>
                To establish Model Sanskriti Colleges as benchmarks of academic excellence, research validation,
                and infrastructure adequacy, creating a standard of higher education in Haryana that competes on
                a national level.
              </p>
            </div>

            <div className={`${styles.vmCard} ${styles.vmCardOrange}`}>
              <div className={styles.vmHeader}>
                <span className={styles.vmIcon}><Target size={24} /></span>
                <h3 className={styles.vmTitle}>Our Mission</h3>
              </div>
              <p className={styles.vmText}>
                To foster a robust, digital monitoring and evaluation ecosystem that promotes transparency,
                drives data-backed administrative planning, and guides continuous self-correction and quality
                enhancement across all participating institutions.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* ════════════ 7. Footer Call-to-Action ════════════ */}
      <section className={styles.ctaSection} aria-label="Empowering Educational Excellence Call to Action">
        <span className={styles.ctaBadge}>Quality Assurance</span>
        <h2 className={styles.ctaText}>
          Empowering Educational Excellence Through Data-Driven Monitoring and Evaluation
        </h2>
      </section>

      <Footer />
    </div>
  );
};

export default About;
