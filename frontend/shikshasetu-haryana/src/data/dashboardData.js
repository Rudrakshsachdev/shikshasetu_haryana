export const collegeSidebarItems = [
  {
    id: "dashboard",
    label: "Dashboard",
    path: "/dashboard",
    icon: "LayoutDashboard",
  },
  { id: "submit", label: "Submit Data", path: "#", icon: "Upload" },
  {
    id: "research",
    label: "Research & Innovation",
    path: "#",
    icon: "FlaskConical",
  },
  { id: "documents", label: "Documents", path: "#", icon: "FolderOpen" },
  { id: "profile", label: "Profile", path: "#", icon: "UserCircle" },
];

export const adminSidebarItems = [
  {
    id: "dashboard",
    label: "Dashboard",
    path: "/admin/dashboard",
    icon: "LayoutDashboard",
  },
  { id: "colleges", label: "Colleges", path: "#", icon: "Building2" },
  { id: "analytics", label: "Analytics", path: "#", icon: "BarChart3" },
  { id: "reports", label: "Reports", path: "#", icon: "FileText" },
  { id: "filters", label: "Filters", path: "#", icon: "SlidersHorizontal" },
];

export const collegeSummary = [
  { title: "Total Students", value: "6,240", trend: "+4.8%", trendUp: true },
  { title: "Total Faculty", value: "312", trend: "+1.9%", trendUp: true },
  { title: "Number of Programs", value: "24", trend: "+2", trendUp: true },
  { title: "Research Activities", value: "68", trend: "+9.1%", trendUp: true },
];

export const studentsPerProgram = [
  { name: "B.Sc", students: 1420 },
  { name: "B.A", students: 1280 },
  { name: "B.Com", students: 980 },
  { name: "B.Tech", students: 1160 },
  { name: "M.Sc", students: 620 },
  { name: "M.A", students: 780 },
];

export const studentCategoryDistribution = [
  { name: "General", value: 42 },
  { name: "OBC", value: 31 },
  { name: "SC", value: 20 },
  { name: "ST", value: 7 },
];

export const recentActivity = [
  {
    title: "Annual Enrollment Report Submitted",
    detail: "Uploaded by Academic Section",
    time: "2 hours ago",
    status: "Submitted",
  },
  {
    title: "Faculty Qualification Data Updated",
    detail: "Compliance Cell update completed",
    time: "Yesterday",
    status: "Updated",
  },
  {
    title: "Research Grant Utilization Sheet Added",
    detail: "Finance Office document upload",
    time: "2 days ago",
    status: "New",
  },
  {
    title: "Program Accreditation Annexure Revised",
    detail: "NAAC support document updated",
    time: "3 days ago",
    status: "Revised",
  },
];

export const adminSummary = [
  { title: "Total Colleges", value: "132", trend: "+3", trendUp: true },
  { title: "Total Students", value: "2,18,450", trend: "+5.2%", trendUp: true },
  { title: "Total Faculty", value: "9,840", trend: "+2.1%", trendUp: true },
  { title: "Eligible Colleges", value: "104", trend: "78.8%", trendUp: true },
];

export const collegesTable = [
  {
    name: "Government College Ambala",
    students: 4260,
    programs: 18,
    status: "Eligible",
  },
  {
    name: "Pt. NRS Govt College Rohtak",
    students: 3890,
    programs: 14,
    status: "Review",
  },
  {
    name: "Govt College Hisar",
    students: 5120,
    programs: 22,
    status: "Eligible",
  },
  {
    name: "Govt College Karnal",
    students: 2980,
    programs: 12,
    status: "Pending",
  },
  {
    name: "Govt College Gurugram",
    students: 6010,
    programs: 26,
    status: "Eligible",
  },
  {
    name: "Govt College Faridabad",
    students: 4765,
    programs: 19,
    status: "Review",
  },
];

export const collegeComparisonData = [
  { name: "Ambala", students: 4260, faculty: 180, programs: 18 },
  { name: "Rohtak", students: 3890, faculty: 162, programs: 14 },
  { name: "Hisar", students: 5120, faculty: 228, programs: 22 },
  { name: "Karnal", students: 2980, faculty: 134, programs: 12 },
  { name: "Gurugram", students: 6010, faculty: 244, programs: 26 },
];

export const growthTrendsData = [
  { year: "2021", colleges: 112, students: 182500 },
  { year: "2022", colleges: 118, students: 194200 },
  { year: "2023", colleges: 124, students: 203800 },
  { year: "2024", colleges: 128, students: 210450 },
  { year: "2025", colleges: 132, students: 218450 },
];

export const adminStatusDistribution = [
  { name: "Eligible", value: 104 },
  { name: "Review", value: 18 },
  { name: "Pending", value: 10 },
];

export const adminMonthlyReportsData = [
  { month: "Jan", submitted: 96, approved: 82 },
  { month: "Feb", submitted: 102, approved: 89 },
  { month: "Mar", submitted: 111, approved: 95 },
  { month: "Apr", submitted: 119, approved: 103 },
  { month: "May", submitted: 121, approved: 106 },
  { month: "Jun", submitted: 126, approved: 110 },
];

export const districtPerformanceData = [
  { district: "Hisar", score: 91 },
  { district: "Rohtak", score: 88 },
  { district: "Karnal", score: 84 },
  { district: "Ambala", score: 86 },
  { district: "Gurugram", score: 93 },
];

export const adminInsights = [
  {
    title: "High Priority",
    detail: "10 colleges are pending compliance verification for this quarter.",
    tone: "critical",
  },
  {
    title: "Positive Trend",
    detail: "Approved reports increased by 12.4% compared to last quarter.",
    tone: "positive",
  },
  {
    title: "Resource Allocation",
    detail:
      "Rohtak and Karnal districts require faculty-data reconciliation support.",
    tone: "neutral",
  },
];

export const filterOptions = {
  studentStrength: ["Under 3000", "3000-5000", "Above 5000"],
  programs: ["Below 15", "15-20", "Above 20"],
  accreditation: ["A++", "A+", "A", "B++"],
};
