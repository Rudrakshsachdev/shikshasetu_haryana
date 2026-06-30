import React, { useState } from "react";
import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import styles from "./UserManual.module.css";

const UserManual = () => {
  const [activeTab, setActiveTab] = useState("intro");

  const sections = [
    {
      id: "intro",
      title: "1. Introduction to MSCMEP",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="16" x2="12" y2="12"></line>
          <line x1="12" y1="8" x2="12.01" y2="8"></line>
        </svg>
      ),
      content: (
        <div>
          <h3>Overview of the Portal</h3>
          <p>
            The <strong>Model Sanskriti's College — Monitoring & Evaluation Portal (MSCMEP)</strong> is a centralized digital gateway developed by the <strong>Haryana State Higher Education Council (HSHEC)</strong>. It is designed to track, evaluate, and facilitate development plans for the 22 government colleges designated as Model Sanskriti Colleges across Haryana.
          </p>
          <p>
            Replacing traditional paper-based and email-based reporting workflows, MSCMEP provides a unified, structured, and auditable solution for colleges to submit data on academic progress, infrastructure quality, and long-term action roadmaps.
          </p>
          <div className={styles.alertBox}>
            <strong>Important Objectives:</strong>
            <ul>
              <li>Streamline monitoring under the National Education Policy (NEP 2020) framework.</li>
              <li>Ensure transparency in developmental grant utilization and institutional progress.</li>
              <li>Enable data-driven benchmarking and peer comparison.</li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: "signup",
      title: "2. Institution Registration",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
          <circle cx="8.5" cy="7" r="4"></circle>
          <line x1="20" y1="8" x2="20" y2="14"></line>
          <line x1="23" y1="11" x2="17" y2="11"></line>
        </svg>
      ),
      content: (
        <div>
          <h3>How to Register Your College</h3>
          <p>
            To begin using the portal, each Model Sanskriti College must register an institutional administrator profile. Follow these steps:
          </p>
          <ol>
            <li>Navigate to the homepage and click the <strong>Register Institution</strong> button.</li>
            <li>Fill in the registration form:
              <ul>
                <li><strong>College Name:</strong> Select your respective college from the dropdown list. Only the designated 22 Model Sanskriti government colleges are selectable.</li>
                <li><strong>Email Address:</strong> Provide the official institutional email address assigned to your principal/college administration.</li>
                <li><strong>Password:</strong> Enter a strong, secure password.</li>
              </ul>
            </li>
            <li>Click <strong>Submit Registration</strong>.</li>
          </ol>
          <div className={styles.warningBox}>
            <strong>Email Whitelist Restrictions:</strong>
            <p>
              Please note that registration is strictly whitelisted. Only authorized official emails belonging to the designated government college principals can successfully register and access this portal. If you receive an authorization error, contact the helpdesk at <strong>modelsanskriticollege@gmail.com</strong>.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "login",
      title: "3. Portal Login & Security",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
        </svg>
      ),
      content: (
        <div>
          <h3>Logging In & Resetting Credentials</h3>
          <p>
            Once successfully registered, you can log in to your dashboard anytime using your registered official email and password.
          </p>
          <h4>Forgot Password Flow</h4>
          <p>
            If you forget your password, you can request a secure reset:
          </p>
          <ol>
            <li>Click the <strong>Forgot Password?</strong> link on the Login screen.</li>
            <li>Enter your registered official email address.</li>
            <li>The system will verify if the email exists in the database. If it does not exist, an error message will display.</li>
            <li>If the email is verified, a secure reset link will be dispatched to your inbox (active for 30 minutes).</li>
            <li>Click the link, enter your new password, and submit.</li>
          </ol>
        </div>
      ),
    },
    {
      id: "profile",
      title: "4. Institutional Profile",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
          <polyline points="9 22 9 12 15 12 15 22"></polyline>
        </svg>
      ),
      content: (
        <div>
          <h3>Filling out College Profile Details</h3>
          <p>
            The first submission requirement on your dashboard is the <strong>Institutional Profile</strong>. This section gathers essential metadata about your college, including:
          </p>
          <ul>
            <li><strong>Principal Contact Details:</strong> Name, phone number, and official email ID.</li>
            <li><strong>College Metadata:</strong> Year of establishment, campus size (in acres), total student strength, and NIRF ranking (if applicable).</li>
            <li><strong>AISHE Code:</strong> Your college's official AISHE registry identifier.</li>
            <li><strong>Location Mapping:</strong> District name and geographic coordinates (latitude and longitude).</li>
          </ul>
          <p>
            Ensure all values are accurate before hitting <strong>Save Draft</strong> or <strong>Submit</strong>. Once submitted, profile data is frozen and can only be unlocked for edits by DHE administrators.
          </p>
        </div>
      ),
    },
    {
      id: "naac",
      title: "5. NAAC Self-Assessment",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
          <line x1="16" y1="13" x2="8" y2="13"></line>
          <line x1="16" y1="17" x2="8" y2="17"></line>
          <polyline points="10 9 9 9 8 9"></polyline>
        </svg>
      ),
      content: (
        <div>
          <h3>Submitting Criteria Self-Assessments</h3>
          <p>
            Colleges must evaluate their performance against critical NAAC indicators across 7 primary criteria:
          </p>
          <ol>
            <li>Curricular Aspects</li>
            <li>Teaching-Learning and Evaluation</li>
            <li>Research, Innovations, and Extension</li>
            <li>Infrastructure and Learning Resources</li>
            <li>Student Support and Progression</li>
            <li>Governance, Leadership, and Management</li>
            <li>Institutional Values and Best Practices</li>
          </ol>
          <p>
            For each section, enter your quantitative score (0-4 scale) and upload matching <strong>verifying PDF documents</strong> (maximum size 10MB per file). These PDF uploads are stored securely on Cloudinary and will be reviewed by the screening committee.
          </p>
        </div>
      ),
    },
    {
      id: "actionplan",
      title: "6. Three-Year Action Plan",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 3h18v18H3z"></path>
          <path d="M12 8v8"></path>
          <path d="M8 12h8"></path>
        </svg>
      ),
      content: (
        <div>
          <h3>Annual & Three-Year Development Roadmap</h3>
          <p>
            Colleges are required to upload a strategic <strong>Three-Year Action Plan</strong> outlining targets for growth, infrastructure improvements, research milestones, and skill-development workshops.
          </p>
          <p>
            The Action Plan requires:
          </p>
          <ul>
            <li><strong>Annual Targets:</strong> Concrete objectives to be met in the first, second, and third years.</li>
            <li><strong>Fund Allocation Proposals:</strong> Details on expected budget expenditures and grants required from the Higher Education Council.</li>
            <li><strong>Approval Status:</strong> Submission status will be displayed as "Draft", "Pending Review", "Approved", or "Returned for Correction".</li>
          </ul>
        </div>
      ),
    },
    {
      id: "support",
      title: "7. Support & Contact Info",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
        </svg>
      ),
      content: (
        <div>
          <h3>Need Help?</h3>
          <p>
            For any queries, technical support, or password unlock requests, please contact the portal helpdesk:
          </p>
          <div className={styles.supportCard}>
            <p><strong>Email Address:</strong> <a href="mailto:modelsanskriticollege@gmail.com">modelsanskriticollege@gmail.com</a></p>
            <p><strong>Phone Number:</strong> 01722570743 (Available 9:00 AM - 5:00 PM on Working Days)</p>
            <p><strong>Office Address:</strong> Haryana State Higher Education Council, Takniki Shiksha Sadan, Sector-04, Panchkula, Haryana</p>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className={styles.pageWrapper}>
      <Navbar />
      <main className={styles.mainContainer}>
        {/* Banner */}
        <section className={styles.banner}>
          <h1 className={styles.bannerTitle}>MSCMEP User Manual</h1>
          <p className={styles.bannerSubtitle}>
            Step-by-step guidance on registration, profile creation, NAAC self-assessment, and strategic roadmap submissions.
          </p>
        </section>

        {/* Manual Layout */}
        <div className={styles.contentGrid}>
          {/* Left Navigation */}
          <aside className={styles.sidebar}>
            <h3 className={styles.sidebarTitle}>Table of Contents</h3>
            <ul className={styles.navLinks}>
              {sections.map((sec) => (
                <li key={sec.id}>
                  <button
                    className={`${styles.navItem} ${activeTab === sec.id ? styles.navItemActive : ""}`}
                    onClick={() => setActiveTab(sec.id)}
                  >
                    {sec.icon}
                    <span>{sec.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          {/* Right Content */}
          <article className={styles.contentArea} key={activeTab}>
            {sections.find((sec) => sec.id === activeTab)?.content}
          </article>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default UserManual;
