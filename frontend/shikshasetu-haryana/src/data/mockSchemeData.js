/* ── Mock Data for Model Sanskiti College Scheme Portal ── */

// ─── Sidebar Navigation Items ───────────────────────────────────

export const principalSidebarItems = [
  { id: "dashboard", label: "Dashboard", path: "/college/dashboard", icon: "LayoutDashboard" },
  { id: "profile", label: "College Profile", path: "/college/profile", icon: "Building2" },
  { id: "assessment", label: "Self Assessment", path: "/college/self-assessment", icon: "FileText" },
  { id: "documents", label: "Documents", path: "#", icon: "Upload" },
  { id: "myprofile", label: "My Profile", path: "#", icon: "UserCircle" },
];

export const adminSidebarItems = [
  { id: "dashboard", label: "Dashboard", path: "/admin/dashboard", icon: "LayoutDashboard" },
  { id: "applications", label: "Applications", path: "#", icon: "FolderOpen" },
  { id: "analytics", label: "Analytics", path: "#", icon: "BarChart3" },
  { id: "reports", label: "Reports", path: "#", icon: "FileText" },
  { id: "settings", label: "Settings", path: "#", icon: "SlidersHorizontal" },
];

export const committeeSidebarItems = [
  { id: "dashboard", label: "Dashboard", path: "/committee/dashboard", icon: "LayoutDashboard" },
  { id: "assigned", label: "My Assignments", path: "#", icon: "FolderOpen" },
  { id: "reviewed", label: "Reviewed", path: "#", icon: "FileText" },
  { id: "myprofile", label: "My Profile", path: "#", icon: "UserCircle" },
];

// ─── College Principal Data ─────────────────────────────────────

export const principalProfile = {
  name: "Dr. Ramesh Kumar",
  college: "Government College, Karnal",
  applicationStatus: "Under Review", // Draft | Submitted | Under Review | Approved | Rejected
};

export const applicationSteps = [
  { id: 1, label: "College Profile (Annexure I)", status: "complete" },
  { id: 2, label: "Self Assessment (Annexure II)", status: "complete" },
  { id: 3, label: "Document Uploads", status: "incomplete" },
  { id: 4, label: "Submitted to DHE", status: "pending" },
];

export const principalNotices = [
  {
    id: 1,
    type: "deadline",
    title: "Last Date to Apply",
    detail: "30th June, 2026",
  },
  {
    id: 2,
    type: "download",
    title: "Scheme Guidelines",
    detail: "Download Model Sanskiti College Scheme Guidelines (PDF)",
  },
  {
    id: 3,
    type: "contact",
    title: "DHE Helpdesk",
    detail: "helpdesk-dhe@haryana.gov.in | 0172-2560245",
  },
];

// ─── DHE Admin Data ─────────────────────────────────────────────

export const adminStats = [
  { title: "Total Applications Received", value: "142", icon: "FileText" },
  { title: "Under Review", value: "38", icon: "FlaskConical" },
  { title: "Shortlisted", value: "67", icon: "BarChart3" },
  { title: "Rejected", value: "12", icon: "SlidersHorizontal" },
];

export const districtApplications = [
  {
    district: "Karnal",
    collegeName: "Government College, Karnal",
    submittedOn: "12 Apr 2026",
    status: "Shortlisted",
  },
  {
    district: "Ambala",
    collegeName: "Government College, Ambala Cantt.",
    submittedOn: "09 Apr 2026",
    status: "Under Review",
  },
  {
    district: "Hisar",
    collegeName: "Govt. College for Women, Hisar",
    submittedOn: "15 Apr 2026",
    status: "Submitted",
  },
  {
    district: "Rohtak",
    collegeName: "Pt. NRS Govt. College, Rohtak",
    submittedOn: "06 Apr 2026",
    status: "Rejected",
  },
  {
    district: "Gurugram",
    collegeName: "Government College, Gurugram",
    submittedOn: "18 Apr 2026",
    status: "Shortlisted",
  },
  {
    district: "Faridabad",
    collegeName: "Government College, Faridabad",
    submittedOn: "20 Apr 2026",
    status: "Draft",
  },
];

export const adminRecentActivity = [
  {
    text: "Government College, Karnal submitted application",
    time: "2 hours ago",
  },
  {
    text: "Govt. College for Women, Hisar uploaded documents",
    time: "5 hours ago",
  },
  {
    text: "Pt. NRS Govt. College, Rohtak application was rejected",
    time: "1 day ago",
  },
  {
    text: "Government College, Gurugram shortlisted by committee",
    time: "1 day ago",
  },
  {
    text: "Government College, Ambala Cantt. moved to review",
    time: "2 days ago",
  },
];

// ─── Screening Committee Data ───────────────────────────────────

export const committeeStats = [
  { title: "Assigned to Me", value: "8", icon: "FolderOpen" },
  { title: "Reviewed", value: "5", icon: "FileText" },
  { title: "Pending Review", value: "3", icon: "FlaskConical" },
];

export const committeeAssignments = [
  {
    collegeName: "Government College, Karnal",
    district: "Karnal",
    submittedOn: "12 Apr 2026",
    score: "82 / 100",
    status: "Reviewed",
  },
  {
    collegeName: "Government College, Ambala Cantt.",
    district: "Ambala",
    submittedOn: "09 Apr 2026",
    score: "—",
    status: "Pending Review",
  },
  {
    collegeName: "Govt. College for Women, Hisar",
    district: "Hisar",
    submittedOn: "15 Apr 2026",
    score: "71 / 100",
    status: "Recommended",
  },
  {
    collegeName: "Government College, Gurugram",
    district: "Gurugram",
    submittedOn: "18 Apr 2026",
    score: "—",
    status: "Pending Review",
  },
];

export const evaluationKPIs = [
  "Academic Excellence",
  "Student Outcomes",
  "Faculty Development",
  "Research & Innovation",
  "Governance & Reforms",
  "Community Engagement",
];
