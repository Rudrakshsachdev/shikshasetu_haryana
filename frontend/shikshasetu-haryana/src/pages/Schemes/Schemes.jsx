import React, { useState, useEffect } from "react";
import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import styles from "./Schemes.module.css";
import {
  FiSearch,
  FiCalendar,
  FiBriefcase,
  FiDollarSign,
  FiDownload,
  FiArrowLeft,
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiFilter,
} from "react-icons/fi";

const Schemes = ({ isPage = true }) => {
  const [view, setView] = useState("list"); // 'list' or 'detail'
  const [selectedScheme, setSelectedScheme] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Mock data for schemes
  const allSchemes = [
    {
      id: 1,
      name: "Model Sanskriti College Scheme",
      authority: "Government of Haryana — Department of Higher Education",
      category: "NEP 2020 Implementation",
      categoryColor: "#f47920",
      status: "ACTIVE",
      description:
        "Aims to establish district-level model colleges as demonstration institutions for NEP 2020 reforms focusing on multidisciplinary education, Sanskrit and IKS promotion, skill development, and employability enhancement.",
      deadline: "30 June 2026",
      eligibility: "Government Colleges",
      funding: "Up to ₹5 Crore",
      isFeatured: true,
      objectives: [
        "Transform selected colleges into multidisciplinary institutions.",
        "Promote Sanskrit and Indian Knowledge Systems (IKS).",
        "Enhance student employability through skill development.",
        "Implement NEP 2020 reforms as a pilot for other institutions.",
      ],
      steps: [
        {
          title: "Registration",
          desc: "College must register on the ShikshaSetu portal.",
        },
        {
          title: "IDP Submission",
          desc: "Submit the Institutional Development Plan (IDP).",
        },
        {
          title: "Verification",
          desc: "HSHEC team verifies the infrastructure and faculty data.",
        },
        {
          title: "Approval",
          desc: "Final approval by the Department of Higher Education.",
        },
      ],
      selectionCriteria: [
        "Available Land and Infrastructure",
        "Faculty Student Ratio",
        "Student Strength",
        "Number of Programmes",
        "Collaboration for Skill Training",
        "Availability of IDP",
        "Availability of Incubation Cell",
        "Classroom and Furniture",
        "Common Rooms",
        "Collaboration with Vocational Institutes",
        "Number of Science Labs",
        "Number of Computer Labs",
        "Number of Language Labs",
        "Number of Digital Labs",
        "Smart Classrooms",
        "Digital Library",
        "Auditorium",
        "Solar Panel",
        "Rain Water Harvesting",
      ],
    },
    {
      id: 2,
      name: "Faculty Development Program Grants",
      authority: "Haryana State Higher Education Council",
      category: "Faculty Development",
      categoryColor: "#0d1b2a",
      status: "ACTIVE",
      description:
        "Financial assistance for Ph.D. and NET qualified teachers to attend national and international conferences, workshops, and short-term training programs.",
      deadline: "15 May 2026",
      eligibility: "Permanent Faculty",
      funding: "₹50,000 - ₹2,00,000",
      isFeatured: false,
    },
    {
      id: 3,
      name: "Research Innovation and IPR Cell Fund",
      authority: "Department of Higher Education, Haryana",
      category: "Research and Innovation",
      categoryColor: "#f59e0b",
      status: "UPCOMING",
      description:
        "Grant for establishing Research and Innovation cells and Intellectual Property Rights (IPR) awareness centers in affiliated colleges.",
      deadline: "10 Aug 2026",
      eligibility: "All Affiliated Colleges",
      funding: "₹10 Lakh",
      isFeatured: false,
    },
    {
      id: 4,
      name: "Infrastructure Augmentation Scheme",
      authority: "Government of Haryana",
      category: "Infrastructure Development",
      categoryColor: "#10b981",
      status: "ACTIVE",
      description:
        "Funding for upgrading science laboratories, smart classrooms, and digital infrastructure to meet NEP 2020 standards.",
      deadline: "20 June 2026",
      eligibility: "Government & Aided Colleges",
      funding: "₹25 Lakh - ₹1 Crore",
      isFeatured: false,
    },
    {
      id: 5,
      name: "NAAC Accreditation Support Scheme",
      authority: "HSHEC",
      category: "Accreditation Support",
      categoryColor: "#3b82f6",
      status: "ACTIVE",
      description:
        "Mentorship and financial support for colleges preparing for NAAC accreditation or seeking to improve their current grade.",
      deadline: "Open Year Round",
      eligibility: "Unaccredited Colleges",
      funding: "₹5 Lakh",
      isFeatured: false,
    },
    {
      id: 6,
      name: "Student Scholarship and Freeship Program",
      authority: "Social Justice & Empowerment Dept, Haryana",
      category: "Student Support",
      categoryColor: "#ec4899",
      status: "CLOSED",
      description:
        "Post-matric scholarships for SC/ST and OBC students pursuing higher education in Haryana government colleges.",
      deadline: "Expired",
      eligibility: "SC/ST/OBC Students",
      funding: "Full Tuition + Stipend",
      isFeatured: false,
    },
  ];

  const handleViewDetails = (scheme) => {
    setSelectedScheme(scheme);
    setView("detail");
    if (isPage) window.scrollTo(0, 0);
  };

  const handleBackToList = () => {
    setView("list");
    setSelectedScheme(null);
    if (isPage) window.scrollTo(0, 0);
  };

  const featuredScheme = allSchemes.find((s) => s.isFeatured);
  const regularSchemes = allSchemes.filter((s) => !s.isFeatured);

  return (
    <div className={isPage ? styles.schemesContainer : styles.sectionContainer}>
      {isPage && <Navbar />}

      <main className={styles.mainContent}>
        {isPage && (
          <>
            {/* Page Hero Banner */}
            <section className={styles.heroBanner}>
              <div className={styles.heroInner}>
                <div className={styles.heroText}>
                  <span className={styles.govBadge}>
                    Government of Haryana — HSHEC
                  </span>
                  <h1 className={styles.heroTitle}>Schemes & Programs</h1>
                  <p className={styles.heroSubtitle}>
                    Explore all active government schemes, funding
                    opportunities, and academic programs available to affiliated
                    colleges across Haryana under NEP 2020.
                  </p>
                </div>
                <div className={styles.searchContainer}>
                  <FiSearch className={styles.searchIcon} />
                  <input
                    type="text"
                    className={styles.searchInput}
                    placeholder="Search schemes by name, category, or keyword..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </section>

            <div className={styles.orangeStrip}></div>
          </>
        )}

        {!isPage && (
          <div className={styles.heroInner} style={{ marginBottom: "40px" }}>
            <div className={styles.heroText}>
              <span
                className={styles.govBadge}
                style={{ backgroundColor: "#0d1b2a" }}
              >
                HSHEC Initiatives
              </span>
              <h2
                className={styles.heroTitle}
                style={{ color: "#0d1b2a", fontSize: "36px" }}
              >
                Active Schemes & Programs
              </h2>
              <p className={styles.heroSubtitle} style={{ color: "#4b5563" }}>
                Quickly browse and apply for key government initiatives directly
                from the dashboard.
              </p>
            </div>
          </div>
        )}

        {view === "list" ? (
          <div className={styles.contentWrapper}>
            {/* Left Filter Sidebar */}
            <aside className={styles.sidebar}>
              <h2 className={styles.sidebarTitle}>Filter Schemes</h2>

              <div className={styles.filterGroup}>
                <span className={styles.filterLabel}>Scheme Status</span>
                <div className={styles.filterOptions}>
                  <label className={`${styles.option} ${styles.activeOption}`}>
                    <input type="radio" name="status" defaultChecked /> All
                    Schemes
                  </label>
                  <label className={styles.option}>
                    <input type="radio" name="status" /> Currently Active
                  </label>
                  <label className={styles.option}>
                    <input type="radio" name="status" /> Closed or Expired
                  </label>
                </div>
              </div>

              <div className={styles.filterGroup}>
                <span className={styles.filterLabel}>Category</span>
                <div className={styles.filterOptions}>
                  <label className={styles.option}>
                    <input type="checkbox" /> Infrastructure Development
                  </label>
                  <label className={styles.option}>
                    <input type="checkbox" /> Faculty Development
                  </label>
                  <label className={styles.option}>
                    <input type="checkbox" /> Research and Innovation
                  </label>
                  <label className={styles.option}>
                    <input type="checkbox" /> Student Support
                  </label>
                  <label className={styles.option}>
                    <input type="checkbox" /> NEP 2020 Implementation
                  </label>
                  <label className={styles.option}>
                    <input type="checkbox" /> Sanskrit and IKS Promotion
                  </label>
                  <label className={styles.option}>
                    <input type="checkbox" /> Skill Development
                  </label>
                  <label className={styles.option}>
                    <input type="checkbox" /> Accreditation Support
                  </label>
                </div>
              </div>

              <div className={styles.filterGroup}>
                <span className={styles.filterLabel}>Eligibility</span>
                <div className={styles.filterOptions}>
                  <label className={styles.option}>
                    <input type="checkbox" /> Government Colleges
                  </label>
                  <label className={styles.option}>
                    <input type="checkbox" /> Private Colleges
                  </label>
                  <label className={styles.option}>
                    <input type="checkbox" /> Aided Colleges
                  </label>
                  <label className={styles.option}>
                    <input type="checkbox" /> All Affiliated Colleges
                  </label>
                </div>
              </div>

              <button className={styles.applyFiltersBtn}>Apply Filters</button>
              <a href="#" className={styles.clearFiltersBtn}>
                Clear All Filters
              </a>
            </aside>

            {/* Right Content Area */}
            <div className={styles.schemesListArea}>
              <div className={styles.resultsHeader}>
                <span className={styles.resultsCount}>
                  Showing 12 of 24 Schemes
                </span>
                <div className={styles.sortControl}>
                  <span>Sort by:</span>
                  <select className={styles.sortSelect}>
                    <option>Latest First</option>
                    <option>Oldest First</option>
                    <option>Deadline: Nearest First</option>
                    <option>Alphabetical A to Z</option>
                  </select>
                </div>
              </div>

              {/* Featured Scheme Card */}
              <div className={styles.featuredCard}>
                <span className={styles.featuredBadge}>Featured Scheme</span>
                <div className={styles.featuredHeader}>
                  <h2 className={styles.featuredTitle}>
                    {featuredScheme.name}
                  </h2>
                  <span
                    className={`${styles.statusBadge} ${styles.statusActive}`}
                  >
                    ACTIVE
                  </span>
                </div>
                <p className={styles.featuredAuthority}>
                  {featuredScheme.authority}
                </p>
                <p className={styles.featuredDescription}>
                  {featuredScheme.description}
                </p>

                <div className={styles.featuredMetadata}>
                  <div className={styles.featuredMetaItem}>
                    <FiCalendar />{" "}
                    <span>Deadline: {featuredScheme.deadline}</span>
                  </div>
                  <div className={styles.featuredMetaItem}>
                    <FiBriefcase /> <span>{featuredScheme.eligibility}</span>
                  </div>
                  <div className={styles.featuredMetaItem}>
                    <FiDollarSign />{" "}
                    <span>Grant: {featuredScheme.funding}</span>
                  </div>
                </div>

                <div className={styles.actionRow}>
                  <button
                    className={styles.primaryBtn}
                    onClick={() => handleViewDetails(featuredScheme)}
                  >
                    View Details
                  </button>
                  <button className={styles.secondaryBtn}>
                    <FiDownload /> Download Guidelines
                  </button>
                </div>
              </div>

              {/* Schemes Grid */}
              <div className={styles.schemesGrid}>
                {regularSchemes.map((scheme) => (
                  <div
                    key={scheme.id}
                    className={styles.schemeCard}
                    style={{ borderTopColor: scheme.categoryColor }}
                  >
                    <div className={styles.cardTopRow}>
                      <span
                        className={styles.categoryBadge}
                        style={{ backgroundColor: scheme.categoryColor }}
                      >
                        {scheme.category}
                      </span>
                      <span
                        className={`${styles.statusBadge} ${
                          scheme.status === "ACTIVE"
                            ? styles.statusActive
                            : scheme.status === "CLOSED"
                              ? styles.statusClosed
                              : styles.statusUpcoming
                        }`}
                      >
                        {scheme.status}
                      </span>
                    </div>
                    <h3 className={styles.schemeName}>{scheme.name}</h3>
                    <p className={styles.issuingAuthority}>
                      Issued by: {scheme.authority}
                    </p>
                    <p className={styles.schemeSummary}>{scheme.description}</p>

                    <div className={styles.metadataRow}>
                      <div className={styles.metaItem}>
                        <FiCalendar /> <span>{scheme.deadline}</span>
                      </div>
                      <div className={styles.metaDivider}></div>
                      <div className={styles.metaItem}>
                        <FiBriefcase /> <span>{scheme.eligibility}</span>
                      </div>
                      <div className={styles.metaDivider}></div>
                      <div className={styles.metaItem}>
                        <FiDollarSign />{" "}
                        <span>{scheme.funding.split(" - ")[0]}</span>
                      </div>
                    </div>

                    <div className={styles.actionRow}>
                      <button
                        className={styles.primaryBtn}
                        onClick={() => handleViewDetails(scheme)}
                      >
                        View Details
                      </button>
                      <button className={styles.secondaryBtn}>
                        <FiDownload />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              <div className={styles.paginationRow}>
                <button className={styles.pageBtn}>
                  <FiChevronLeft />
                </button>
                <button className={`${styles.pageBtn} ${styles.activePage}`}>
                  1
                </button>
                <button className={styles.pageBtn}>2</button>
                <button className={styles.pageBtn}>3</button>
                <button className={styles.pageBtn}>
                  <FiChevronRight />
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Detail View */
          <div className={styles.detailContainer}>
            <div className={styles.detailContent}>
              <div className={styles.backBtn} onClick={handleBackToList}>
                <FiArrowLeft /> Back to Schemes
              </div>

              <h1
                className={styles.heroTitle}
                style={{
                  color: "#0d1b2a",
                  fontSize: "28px",
                  marginBottom: "16px",
                }}
              >
                {selectedScheme.name}
              </h1>

              <h2 className={styles.sectionTitle}>About the Scheme</h2>
              <p
                className={styles.schemeSummary}
                style={{ height: "auto", display: "block", fontSize: "15px" }}
              >
                {selectedScheme.description}
              </p>

              {selectedScheme.objectives && (
                <>
                  <h2 className={styles.sectionTitle}>Objectives</h2>
                  <ul className={styles.bulletList}>
                    {selectedScheme.objectives.map((obj, i) => (
                      <li key={i} className={styles.bulletItem}>
                        {obj}
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {selectedScheme.selectionCriteria && (
                <>
                  <h2 className={styles.sectionTitle}>Eligibility Checklist</h2>
                  <div className={styles.checklist}>
                    {selectedScheme.selectionCriteria.map((item, i) => (
                      <div key={i} className={styles.checkItem}>
                        <FiCheckCircle className={styles.checkIcon} />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {selectedScheme.steps && (
                <>
                  <h2 className={styles.sectionTitle}>Application Procedure</h2>
                  <div className={styles.timeline}>
                    {selectedScheme.steps.map((step, i) => (
                      <div key={i} className={styles.timelineStep}>
                        <div className={styles.stepIndicator}>{i + 1}</div>
                        <h4 className={styles.stepTitle}>{step.title}</h4>
                        <p className={styles.stepDesc}>{step.desc}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            <aside className={styles.detailSidebar}>
              <div className={styles.stickySidebar}>
                <div className={styles.summaryCard}>
                  <h3 className={styles.summaryTitle}>Scheme Summary</h3>

                  <div className={styles.summaryItem}>
                    <div className={styles.summaryLabel}>Issuing Authority</div>
                    <div className={styles.summaryValue}>
                      {selectedScheme.authority}
                    </div>
                  </div>

                  <div className={styles.summaryItem}>
                    <div className={styles.summaryLabel}>Category</div>
                    <div className={styles.summaryValue}>
                      {selectedScheme.category}
                    </div>
                  </div>

                  <div className={styles.summaryItem}>
                    <div className={styles.summaryLabel}>Deadline</div>
                    <div className={styles.summaryValue}>
                      {selectedScheme.deadline}
                    </div>
                  </div>

                  <div className={styles.summaryItem}>
                    <div className={styles.summaryLabel}>Funding Amount</div>
                    <div className={styles.summaryValue}>
                      {selectedScheme.funding}
                    </div>
                  </div>

                  <div className={styles.summaryItem}>
                    <div className={styles.summaryLabel}>Eligibility</div>
                    <div className={styles.summaryValue}>
                      {selectedScheme.eligibility}
                    </div>
                  </div>

                  <div className={styles.summaryItem}>
                    <div className={styles.summaryLabel}>Contact Officer</div>
                    <div className={styles.summaryValue}>
                      Dr. R.K. Sharma
                      <br />
                      rksharma.hshec@gmail.com
                    </div>
                  </div>

                  <button className={styles.applyNowBtn}>Apply Now</button>
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* Assistance Strip removed per request */}
      </main>

      {isPage && <Footer />}
    </div>
  );
};

export default Schemes;
