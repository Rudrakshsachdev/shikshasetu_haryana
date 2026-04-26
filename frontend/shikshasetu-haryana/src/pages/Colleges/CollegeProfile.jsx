import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/Footer/Footer';
import styles from './Colleges.module.css'; // Reusing some styles
import { 
  FiArrowLeft, FiMapPin, FiPhone, FiMail, 
  FiGlobe, FiCalendar, FiUsers, FiExternalLink,
  FiFileText, FiAward, FiPieChart, FiMonitor,
  FiBookOpen, FiActivity, FiSearch, FiCheck
} from 'react-icons/fi';

const CollegeProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Overview');

  // Mock Profile Data
  const college = {
    name: "Government College for Women, Gurugram",
    type: "Government College",
    district: "Gurugram",
    established: "1959",
    university: "Gurugram University",
    naac: "A++",
    naacColor: "#15803d",
    studentCount: "4,500+",
    website: "www.gcwggn.ac.in",
    email: "principal@gcwggn.ac.in",
    phone: "0124-2320218",
    address: "Mehrauli Road, Sector 14, Gurugram, Haryana 122001",
    about: "Government College for Women, Gurugram is a premier institution dedicated to excellence in higher education for women. Established in 1959, it has been a beacon of academic progress and social change in the region.",
    tabs: ["Overview", "Programs", "Faculty", "Infrastructure", "Research", "Assessment"]
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'Overview':
        return (
          <div className={styles.tabContent}>
            <h2 className={styles.sectionTitle}>About the Institution</h2>
            <p className={styles.aboutText}>{college.about}</p>
            
            <h2 className={styles.sectionTitle} style={{ marginTop: '32px' }}>Communication Details</h2>
            <div className={styles.contactGrid}>
              <div className={styles.contactItem}>
                <FiMapPin /> <div><strong>Address:</strong> {college.address}</div>
              </div>
              <div className={styles.contactItem}>
                <FiPhone /> <div><strong>Phone:</strong> {college.phone}</div>
              </div>
              <div className={styles.contactItem}>
                <FiMail /> <div><strong>Email:</strong> {college.email}</div>
              </div>
              <div className={styles.contactItem}>
                <FiGlobe /> <div><strong>Website:</strong> {college.website}</div>
              </div>
            </div>
          </div>
        );
      case 'Programs':
        return (
          <div className={styles.tabContent}>
            <h2 className={styles.sectionTitle}>Academic Programs</h2>
            <div className={styles.programTable}>
              <div className={styles.tableRowHeader}>
                <span>Program Name</span>
                <span>Level</span>
                <span>Duration</span>
                <span>Seats</span>
              </div>
              {[
                { name: "B.A. General", level: "UG", duration: "3 Years", seats: 600 },
                { name: "B.Sc. Medical", level: "UG", duration: "3 Years", seats: 120 },
                { name: "B.Sc. Non-Medical", level: "UG", duration: "3 Years", seats: 180 },
                { name: "B.Com.", level: "UG", duration: "3 Years", seats: 240 },
                { name: "M.A. English", level: "PG", duration: "2 Years", seats: 40 },
                { name: "M.Sc. Physics", level: "PG", duration: "2 Years", seats: 30 }
              ].map((p, i) => (
                <div key={i} className={styles.tableRow}>
                  <span>{p.name}</span>
                  <span>{p.level}</span>
                  <span>{p.duration}</span>
                  <span>{p.seats}</span>
                </div>
              ))}
            </div>
          </div>
        );
      case 'Infrastructure':
        return (
          <div className={styles.tabContent}>
            <h2 className={styles.sectionTitle}>Infrastructure & Facilities</h2>
            <div className={styles.infraGrid}>
              {[
                { icon: <FiMonitor />, label: "Computer Labs", count: 8, status: "Excellent" },
                { icon: <FiBookOpen />, label: "Digital Library", count: 1, status: "Active" },
                { icon: <FiAward />, label: "Auditorium", count: 1, status: "800 Capacity" },
                { icon: <FiActivity />, label: "Sports Facility", count: 4, status: "Active" },
                { icon: <FiCheck />, label: "Solar Panels", count: 1, status: "Sustainable" },
                { icon: <FiCheck />, label: "Rain Water Harvesting", count: 1, status: "Active" }
              ].map((f, i) => (
                <div key={i} className={styles.infraCard}>
                  <div className={styles.infraIconBox}>{f.icon}</div>
                  <div className={styles.infraInfo}>
                    <div className={styles.infraLabel}>{f.label}</div>
                    <div className={styles.infraStatus}>{f.status}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      default:
        return <div className={styles.tabContent}>Content for {activeTab} will be implemented here.</div>;
    }
  };

  return (
    <div className={styles.collegesContainer}>
      <Navbar />
      
      <main className={styles.mainContent}>
        <div className={styles.profileHero}>
          <div className={styles.profileHeroInner}>
            <button className={styles.backBtn} onClick={() => navigate('/colleges')}>
              <FiArrowLeft /> Back to Directory
            </button>
            <div className={styles.profileHeader}>
              <div className={styles.profileAvatarLarge}>
                {college.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
              </div>
              <div className={styles.profileHeaderText}>
                <h1 className={styles.profileName}>{college.name}</h1>
                <div className={styles.profileSubtitle}>
                  <FiMapPin /> {college.district} | <FiAward /> Affiliated to {college.university}
                </div>
              </div>
              <div className={styles.profileNaac}>
                <div className={styles.naacBadge} style={{ backgroundColor: college.naacColor, padding: '8px 20px', fontSize: '14px' }}>
                  NAAC {college.naac}
                </div>
                <span className={styles.established}>ESTD: {college.established}</span>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.profileLayout}>
          <div className={styles.profileContent}>
            <div className={styles.tabList}>
              {college.tabs.map(tab => (
                <button 
                  key={tab} 
                  className={`${styles.tabBtn} ${activeTab === tab ? styles.tabBtnActive : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className={styles.tabContainer}>
              {renderTabContent()}
            </div>
          </div>

          <aside className={styles.profileSidebar}>
            <div className={styles.stickyProfileSidebar}>
              <div className={styles.summaryCardDark}>
                <h3 className={styles.summaryTitleWhite}>At a Glance</h3>
                
                <div className={styles.glanceItem}>
                  <FiAward className={styles.glanceIcon} />
                  <div className={styles.glanceText}>
                    <span className={styles.glanceLabel}>Accreditation</span>
                    <span className={styles.glanceValue}>NAAC Grade {college.naac}</span>
                  </div>
                </div>

                <div className={styles.glanceItem}>
                  <FiUsers className={styles.glanceIcon} />
                  <div className={styles.glanceText}>
                    <span className={styles.glanceLabel}>Student Body</span>
                    <span className={styles.glanceValue}>{college.studentCount} Students</span>
                  </div>
                </div>

                <div className={styles.glanceItem}>
                  <FiCalendar className={styles.glanceIcon} />
                  <div className={styles.glanceText}>
                    <span className={styles.glanceLabel}>Foundation Year</span>
                    <span className={styles.glanceValue}>{college.established}</span>
                  </div>
                </div>

                <div className={styles.glanceItem}>
                  <FiSearch className={styles.glanceIcon} />
                  <div className={styles.glanceText}>
                    <span className={styles.glanceLabel}>Aishe Code</span>
                    <span className={styles.glanceValue}>C-27415</span>
                  </div>
                </div>

                <button className={styles.visitWebsiteBtn}>
                  Visit Official Website <FiExternalLink />
                </button>
                <button className={styles.downloadProfileBtn}>
                  Download Profile PDF <FiFileText />
                </button>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
};

// Add profile-specific styles to the same CSS module or a new one. 
// I will append them to Colleges.module.css.

export default CollegeProfile;
