import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/Footer/Footer';
import styles from './Colleges.module.css';
import { 
  FiSearch, FiMapPin, FiBriefcase, FiBookOpen, 
  FiExternalLink, FiPlus, FiX, FiCheck, FiChevronRight,
  FiGrid, FiList, FiCheckCircle, FiInfo, FiLayers
} from 'react-icons/fi';

const DISTRICTS = [
  "Ambala", "Bhiwani", "Charkhi Dadri", "Faridabad", "Fatehabad", 
  "Gurugram", "Hansi", "Hisar", "Jhajjar", "Jind", "Kaithal", "Karnal", 
  "Kurukshetra", "Mahendragarh", "Nuh", "Palwal", "Panchkula", 
  "Panipat", "Rewari", "Rohtak", "Sirsa", "Sonipat", "Yamunanagar"
];

const Colleges = () => {
  const [viewMode, setViewMode] = useState('grid');
  const [compareList, setCompareList] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModelSanskritiOnly, setIsModelSanskritiOnly] = useState(false);
  
  // Mock College Data
  const colleges = [
    {
      id: 1,
      name: "Dr. B. R. Ambedkar Government College, Kaithal",
      type: "Government College",
      district: "Kaithal",
      university: "Kurukshetra University",
      naac: "B+",
      naacColor: "#3b82f6",
      courses: ["B.A.", "B.Sc.", "B.Com."],
      extraCourses: 4,
      infra: { lab: true, library: true, auditorium: false, smart: true, incubator: false },
      isModelSanskriti: false,
      isVerified: true
    },
    {
      id: 2,
      name: "Government College, Karnal",
      type: "Government College",
      district: "Karnal",
      university: "Kurukshetra University",
      naac: "A",
      naacColor: "#0d9488",
      courses: ["B.A.", "B.Sc.", "B.Com.", "M.A."],
      extraCourses: 10,
      infra: { lab: true, library: true, auditorium: true, smart: true, incubator: false },
      isModelSanskriti: true,
      isVerified: true
    },
    {
      id: 3,
      name: "Government Girls College, Kurukshetra",
      type: "Government College",
      district: "Kurukshetra",
      university: "Kurukshetra University",
      naac: "B++",
      naacColor: "#1d4ed8",
      courses: ["B.A.", "B.Sc.", "BBA"],
      extraCourses: 5,
      infra: { lab: true, library: true, auditorium: true, smart: true, incubator: true },
      isModelSanskriti: false,
      isVerified: true
    },
    {
      id: 4,
      name: "Government College, Panchkula",
      type: "Government College",
      district: "Panchkula",
      university: "Kurukshetra University",
      naac: "A",
      naacColor: "#0d9488",
      courses: ["B.A.", "B.Sc.", "B.Com.", "BCA"],
      extraCourses: 8,
      infra: { lab: true, library: true, auditorium: true, smart: true, incubator: false },
      isModelSanskriti: true,
      isVerified: true
    },
    {
      id: 5,
      name: "DBG Government College, Panipat",
      type: "Government College",
      district: "Panipat",
      university: "Kurukshetra University",
      naac: "B+",
      naacColor: "#3b82f6",
      courses: ["B.A.", "B.Sc.", "B.Com."],
      extraCourses: 3,
      infra: { lab: true, library: true, auditorium: false, smart: true, incubator: false },
      isModelSanskriti: false,
      isVerified: true
    },
    {
      id: 6,
      name: "Government College, Chhachhrauli",
      type: "Government College",
      district: "Yamunanagar",
      university: "Kurukshetra University",
      naac: "B",
      naacColor: "#ef4444",
      courses: ["B.A.", "B.Com."],
      extraCourses: 2,
      infra: { lab: true, library: true, auditorium: false, smart: false, incubator: false },
      isModelSanskriti: false,
      isVerified: true
    },
    {
      id: 7,
      name: "Government College, Faridabad",
      type: "Government College",
      district: "Faridabad",
      university: "MDU Rohtak",
      naac: "A",
      naacColor: "#0d9488",
      courses: ["B.A.", "B.Sc.", "M.Com.", "BCA"],
      extraCourses: 12,
      infra: { lab: true, library: true, auditorium: true, smart: true, incubator: false },
      isModelSanskriti: true,
      isVerified: true
    },
    {
      id: 8,
      name: "Government College, Jhajjar",
      type: "Government College",
      district: "Jhajjar",
      university: "MDU Rohtak",
      naac: "B+",
      naacColor: "#3b82f6",
      courses: ["B.A.", "B.Sc.", "B.Com."],
      extraCourses: 4,
      infra: { lab: true, library: true, auditorium: false, smart: true, incubator: false },
      isModelSanskriti: false,
      isVerified: true
    },
    {
      id: 9,
      name: "Government Post Graduate Nehru College, Jhajjar",
      type: "Government College",
      district: "Jhajjar",
      university: "MDU Rohtak",
      naac: "A",
      naacColor: "#0d9488",
      courses: ["B.A.", "B.Sc.", "M.A.", "M.Sc."],
      extraCourses: 15,
      infra: { lab: true, library: true, auditorium: true, smart: true, incubator: true },
      isModelSanskriti: true,
      isVerified: true
    },
    {
      id: 10,
      name: "Government College, Palwal",
      type: "Government College",
      district: "Palwal",
      university: "MDU Rohtak",
      naac: "B++",
      naacColor: "#1d4ed8",
      courses: ["B.A.", "B.Sc.", "B.Com."],
      extraCourses: 5,
      infra: { lab: true, library: true, auditorium: false, smart: true, incubator: false },
      isModelSanskriti: false,
      isVerified: true
    },
    {
      id: 11,
      name: "Government College, Rohtak",
      type: "Government College",
      district: "Rohtak",
      university: "MDU Rohtak",
      naac: "A",
      naacColor: "#0d9488",
      courses: ["B.A.", "B.Sc.", "B.Com.", "M.Com."],
      extraCourses: 14,
      infra: { lab: true, library: true, auditorium: true, smart: true, incubator: false },
      isModelSanskriti: true,
      isVerified: true
    },
    {
      id: 12,
      name: "Government College, Bhiwani",
      type: "Government College",
      district: "Bhiwani",
      university: "CBLU Bhiwani",
      naac: "A",
      naacColor: "#0d9488",
      courses: ["B.A.", "B.Sc.", "B.Com.", "M.Sc."],
      extraCourses: 9,
      infra: { lab: true, library: true, auditorium: true, smart: true, incubator: false },
      isModelSanskriti: true,
      isVerified: true
    },
    {
      id: 13,
      name: "Government College for Women, Badhra",
      type: "Government College",
      district: "Charkhi Dadri",
      university: "CBLU Bhiwani",
      naac: "B",
      naacColor: "#ef4444",
      courses: ["B.A.", "B.Com."],
      extraCourses: 2,
      infra: { lab: true, library: true, auditorium: false, smart: false, incubator: false },
      isModelSanskriti: false,
      isVerified: true
    },
    {
      id: 14,
      name: "Government College for Women, Bhoria Kalan (Fatehabad)",
      type: "Government College",
      district: "Fatehabad",
      university: "CDLU Sirsa",
      naac: "B",
      naacColor: "#ef4444",
      courses: ["B.A.", "B.Com."],
      extraCourses: 1,
      infra: { lab: true, library: true, auditorium: false, smart: false, incubator: false },
      isModelSanskriti: false,
      isVerified: true
    },
    {
      id: 15,
      name: "Government College, Sirsa",
      type: "Government College",
      district: "Sirsa",
      university: "CDLU Sirsa",
      naac: "A",
      naacColor: "#0d9488",
      courses: ["B.A.", "B.Sc.", "B.Com.", "M.A."],
      extraCourses: 11,
      infra: { lab: true, library: true, auditorium: true, smart: true, incubator: false },
      isModelSanskriti: true,
      isVerified: true
    },
    {
      id: 16,
      name: "Government College, Jind",
      type: "Government College",
      district: "Jind",
      university: "CRSU Jind",
      naac: "B++",
      naacColor: "#1d4ed8",
      courses: ["B.A.", "B.Sc.", "B.Com."],
      extraCourses: 6,
      infra: { lab: true, library: true, auditorium: false, smart: true, incubator: false },
      isModelSanskriti: false,
      isVerified: true
    },
    {
      id: 17,
      name: "Dronacharya Government College, Gurugram",
      type: "Government College",
      district: "Gurugram",
      university: "Gurugram University",
      naac: "A",
      naacColor: "#0d9488",
      courses: ["B.A.", "B.Sc.", "B.Com.", "M.A.", "BCA"],
      extraCourses: 13,
      infra: { lab: true, library: true, auditorium: true, smart: true, incubator: true },
      isModelSanskriti: true,
      isVerified: true
    },
    {
      id: 18,
      name: "Government College, Nagina",
      type: "Government College",
      district: "Nuh",
      university: "MDU Rohtak",
      naac: "B",
      naacColor: "#ef4444",
      courses: ["B.A.", "B.Com."],
      extraCourses: 2,
      infra: { lab: true, library: true, auditorium: false, smart: false, incubator: false },
      isModelSanskriti: false,
      isVerified: true
    },
    {
      id: 19,
      name: "Government College, Hisar",
      type: "Government College",
      district: "Hisar",
      university: "GJU Hisar",
      naac: "A",
      naacColor: "#0d9488",
      courses: ["B.A.", "B.Sc.", "B.Com.", "M.A.", "M.Sc."],
      extraCourses: 18,
      infra: { lab: true, library: true, auditorium: true, smart: true, incubator: true },
      isModelSanskriti: true,
      isVerified: true
    },
    {
      id: 20,
      name: "Government College, Narnaul",
      type: "Government College",
      district: "Mahendragarh",
      university: "IGU Meerpur",
      naac: "B++",
      naacColor: "#1d4ed8",
      courses: ["B.A.", "B.Sc.", "B.Com."],
      extraCourses: 7,
      infra: { lab: true, library: true, auditorium: false, smart: true, incubator: false },
      isModelSanskriti: false,
      isVerified: true
    },
    {
      id: 21,
      name: "Government College for Women, Rewari",
      type: "Government College",
      district: "Rewari",
      university: "IGU Meerpur",
      naac: "A",
      naacColor: "#0d9488",
      courses: ["B.A.", "B.Sc.", "B.Com.", "M.A."],
      extraCourses: 10,
      infra: { lab: true, library: true, auditorium: true, smart: true, incubator: false },
      isModelSanskriti: true,
      isVerified: true
    },
    {
      id: 22,
      name: "Government College for Women, Gohana",
      type: "Government College",
      district: "Sonipat",
      university: "MDU Rohtak",
      naac: "B+",
      naacColor: "#3b82f6",
      courses: ["B.A.", "B.Com.", "B.Sc."],
      extraCourses: 4,
      infra: { lab: true, library: true, auditorium: false, smart: true, incubator: false },
      isModelSanskriti: false,
      isVerified: true
    }
  ];


  const handleCompareToggle = (college) => {
    if (compareList.find(c => c.id === college.id)) {
      setCompareList(compareList.filter(c => c.id !== college.id));
    } else {
      if (compareList.length < 3) {
        setCompareList([...compareList, college]);
      } else {
        alert("You can compare up to 3 colleges at a time.");
      }
    }
  };

  const removeCompare = (id) => {
    setCompareList(compareList.filter(c => c.id !== id));
  };

  return (
    <div className={styles.collegesContainer}>
      <Navbar />
      
      <main className={styles.mainContent}>
        {/* Page Hero Banner */}
        <section className={styles.heroBanner}>
          <div className={styles.heroInner}>
            <div className={styles.heroLeft}>
              <span className={styles.govBadge}>Haryana State Higher Education Council</span>
              <h1 className={styles.heroTitle}>College Explorer</h1>
              <p className={styles.heroSubtitle}>
                Search, explore, and compare all government and private affiliated colleges across 22 districts of Haryana — find the right institution for your academic journey.
              </p>
              
              <div className={styles.heroStats}>
                <div className={styles.statItem}>
                  <span className={styles.statNumber}>900+</span>
                  <span className={styles.statLabel}>Affiliated Colleges</span>
                </div>
                <div className={styles.statItem}>
                  <span className={styles.statNumber}>22</span>
                  <span className={styles.statLabel}>Districts Covered</span>
                </div>
                <div className={styles.statItem}>
                  <span className={styles.statNumber}>50+</span>
                  <span className={styles.statLabel}>Courses & Programs</span>
                </div>
              </div>
            </div>

            <div className={styles.heroRight}>
              <div className={styles.searchWrapper}>
                <input 
                  type="text" 
                  className={styles.searchInput} 
                  placeholder="Search colleges by name, district, course..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button className={styles.searchBtn}>Search</button>
              </div>
              <div className={styles.quickFilters}>
                <button className={`${styles.filterPill} ${styles.filterPillActive}`}>Government</button>
                <button className={styles.filterPill}>Private</button>
                <button className={styles.filterPill}>NAAC A+</button>
                <button className={styles.filterPill}>Near Me</button>
              </div>
            </div>
          </div>
        </section>

        <div className={styles.orangeStrip}></div>

        <div className={styles.contentArea}>
          {/* Left Sidebar Filters */}
          <aside className={styles.sidebar}>
            <h2 className={styles.sidebarTitle}>Filter Colleges</h2>

            <div className={styles.filterGroup}>
              <div className={styles.filterLabel}>
                <span>District</span>
                <span className={styles.selectAll}>Select All</span>
              </div>
              <div className={styles.optionsList}>
                {DISTRICTS.map(d => (
                  <label key={d} className={styles.option}>
                    <input type="checkbox" /> 
                    <span className={styles.customCheckbox}><FiCheck /></span>
                    {d}
                  </label>
                ))}
              </div>
            </div>

            <div className={styles.filterGroup}>
              <span className={styles.filterLabel}>College Type</span>
              <div className={styles.optionsList}>
                <label className={styles.option}>
                  <input type="radio" name="type" />
                  <span className={styles.customRadio}></span> All
                </label>
                <label className={styles.option}>
                  <input type="radio" name="type" />
                  <span className={styles.customRadio}></span> Government
                </label>
                <label className={styles.option}>
                  <input type="radio" name="type" />
                  <span className={styles.customRadio}></span> Private
                </label>
                <label className={styles.option}>
                  <input type="radio" name="type" />
                  <span className={styles.customRadio}></span> Aided
                </label>
              </div>
            </div>

            <div className={styles.filterGroup}>
              <span className={styles.filterLabel}>NAAC Grade</span>
              <div className={styles.optionsList}>
                {["A++", "A+", "A", "B++", "B+", "B", "C"].map(g => (
                  <label key={g} className={styles.option}>
                    <input type="checkbox" /> 
                    <span className={styles.customCheckbox}><FiCheck /></span>
                    Grade {g}
                  </label>
                ))}
              </div>
            </div>

            <div className={styles.filterGroup}>
              <div 
                className={styles.toggleSwitch}
                onClick={() => setIsModelSanskritiOnly(!isModelSanskritiOnly)}
              >
                <div className={`${styles.switch} ${isModelSanskritiOnly ? styles.switchActive : ''}`}>
                  <div className={`${styles.knob} ${isModelSanskritiOnly ? styles.knobActive : ''}`}></div>
                </div>
                <span style={{ fontSize: '12px', fontWeight: '700' }}>Show Only Model Sanskiti Colleges</span>
              </div>
            </div>

            <button className={styles.primaryBtn} style={{ width: '100%', marginTop: '20px', fontSize: '12px' }}>
              Apply Filters
            </button>
            <button className={styles.clearAll} style={{ width: '100%', marginTop: '12px', border: 'none', background: 'none' }}>
              Clear All Filters
            </button>
          </aside>

          {/* Center Card Grid */}
          <div className={styles.gridArea}>
            <div className={styles.resultsStrip}>
              <span className={styles.resultsCount}>Showing 24 of 900+ Colleges</span>
              <div className={styles.gridActions}>
                <select className={styles.sortSelect}>
                  <option>Sort by: Name A-Z</option>
                  <option>NAAC Grade: Best First</option>
                  <option>District: A-Z</option>
                </select>
                <div className={styles.viewToggle}>
                  <button 
                    className={`${styles.toggleBtn} ${viewMode === 'grid' ? styles.toggleBtnActive : ''}`}
                    onClick={() => setViewMode('grid')}
                  >
                    <FiGrid />
                  </button>
                  <button 
                    className={`${styles.toggleBtn} ${viewMode === 'list' ? styles.toggleBtnActive : ''}`}
                    onClick={() => setViewMode('list')}
                  >
                    <FiList />
                  </button>
                </div>
              </div>
            </div>

            <div className={styles.collegeGrid}>
              {colleges.map(college => (
                <div key={college.id} className={styles.collegeCard}>
                  <div className={styles.cardHeader}>
                    <div className={styles.avatar}>
                      {college.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                    </div>
                    <span className={styles.naacBadge} style={{ backgroundColor: college.naacColor }}>
                      {college.naac}
                    </span>
                  </div>
                  <h3 className={styles.collegeName}>
                    {college.name}
                    {college.isVerified && (
                      <span className={styles.verifiedBadge} title="Verified Institution">
                        <FiCheckCircle size={10} /> Verified
                      </span>
                    )}
                  </h3>
                  <p className={styles.collegeType}>{college.type}</p>
                  
                  <div className={styles.metaList}>
                    <div className={styles.metaItem}>
                      <FiMapPin /> <span>{college.district}, Haryana</span>
                    </div>
                    <div className={styles.metaItem}>
                      <FiBriefcase /> <span>{college.university}</span>
                    </div>
                    <div className={styles.metaItem}>
                      <FiBookOpen /> <span>{college.courses.join(', ')} +{college.extraCourses}</span>
                    </div>
                  </div>

                  <div className={styles.infraIcons}>
                    <FiGrid className={`${styles.infraIcon} ${college.infra.lab ? styles.infraIconActive : ''}`} title="Labs" />
                    <FiList className={`${styles.infraIcon} ${college.infra.library ? styles.infraIconActive : ''}`} title="Library" />
                    <FiLayers className={`${styles.infraIcon} ${college.infra.auditorium ? styles.infraIconActive : ''}`} title="Auditorium" />
                    <FiCheckCircle className={`${styles.infraIcon} ${college.infra.smart ? styles.infraIconActive : ''}`} title="Smart Class" />
                    <FiInfo className={`${styles.infraIcon} ${college.infra.incubator ? styles.infraIconActive : ''}`} title="Incubation" />
                  </div>

                  <div className={styles.cardFooter}>
                    <label className={styles.compareToggle}>
                      <input 
                        type="checkbox" 
                        checked={compareList.some(c => c.id === college.id)}
                        onChange={() => handleCompareToggle(college)}
                      />
                      <span className={styles.customCheckbox}><FiCheck /></span>
                      Compare
                    </label>
                    <Link to={`/colleges/${college.id}`} className={styles.viewProfileBtn}>
                      View Profile <FiChevronRight />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Comparison Panel */}
          <aside className={`${styles.comparisonPanel} ${compareList.length > 0 ? styles.panelVisible : ''}`}>
            <div className={styles.panelHeader}>
              <h2 className={styles.panelTitle}>Compare Colleges</h2>
              <span className={styles.countBadge}>{compareList.length}/3</span>
            </div>

            <div className={styles.slotList}>
              {compareList.map(c => (
                <div key={c.id} className={styles.collegeSlot}>
                  <FiX className={styles.removeBtn} onClick={() => removeCompare(c.id)} />
                  <h4 className={styles.slotName}>{c.name}</h4>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className={styles.naacBadge} style={{ backgroundColor: c.naacColor, padding: '2px 6px', fontSize: '8px' }}>
                      {c.naac}
                    </span>
                    <span style={{ fontSize: '10px', color: '#64748b' }}>{c.district}</span>
                  </div>
                </div>
              ))}
              
              {[...Array(3 - compareList.length)].map((_, i) => (
                <div key={i} className={styles.emptySlot}>
                  <FiPlus /> Add a College
                </div>
              ))}
            </div>

            <div className={styles.panelFooter}>
              <button className={styles.compareNowBtn} disabled={compareList.length < 2}>
                Compare Now
              </button>
              <span className={styles.clearAll} onClick={() => setCompareList([])}>Clear All</span>
            </div>
          </aside>
        </div>

        {/* Assistance Strip */}
        <section className={styles.assistanceStrip}>
          <div className={styles.assistanceInner}>
            <div className={styles.assistanceContent}>
              <h2 className={styles.assistanceTitle}>Is Your College Missing from the Directory?</h2>
              <p className={styles.assistanceText}>
                If your institution is affiliated to a Haryana university and does not appear in the directory, please register on ShikshaSetu or contact the HSHEC helpdesk for assistance.
              </p>
            </div>
            <div className={styles.assistanceBtns}>
              <button className={styles.primaryBtn}>Register Your College</button>
              <button className={styles.secondaryBtn}>Contact Helpdesk</button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Colleges;
