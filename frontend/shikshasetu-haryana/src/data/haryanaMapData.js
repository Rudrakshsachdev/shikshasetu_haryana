export const STATE_STATS = {
  totalColleges: "945",
  govtColleges: "182",
  naacColleges: "340",
  totalStudents: "6.5L+"
};

export const DISTRICT_DATA = {
  "Ambala": { id: "Ambala", name: "Ambala", total: 42, govt: 8, private: 28, aided: 6, naac: 15, students: "32,000" },
  "Bhiwani": { id: "Bhiwani", name: "Bhiwani", total: 58, govt: 12, private: 40, aided: 6, naac: 18, students: "41,000" },
  "Charkhi Dadri": { id: "Charkhi Dadri", name: "Charkhi Dadri", total: 18, govt: 4, private: 12, aided: 2, naac: 5, students: "12,500" },
  "Faridabad": { id: "Faridabad", name: "Faridabad", total: 75, govt: 9, private: 60, aided: 6, naac: 25, students: "58,000" },
  "Fatehabad": { id: "Fatehabad", name: "Fatehabad", total: 24, govt: 5, private: 16, aided: 3, naac: 8, students: "18,000" },
  "Gurugram": { id: "Gurugram", name: "Gurugram", total: 85, govt: 10, private: 70, aided: 5, naac: 35, students: "72,000" },
  "Hisar": { id: "Hisar", name: "Hisar", total: 68, govt: 15, private: 45, aided: 8, naac: 28, students: "55,000" },
  "Jhajjar": { id: "Jhajjar", name: "Jhajjar", total: 32, govt: 7, private: 22, aided: 3, naac: 10, students: "24,000" },
  "Jind": { id: "Jind", name: "Jind", total: 45, govt: 10, private: 30, aided: 5, naac: 14, students: "35,000" },
  "Kaithal": { id: "Kaithal", name: "Kaithal", total: 38, govt: 8, private: 25, aided: 5, naac: 16, students: "28,000" },
  "Karnal": { id: "Karnal", name: "Karnal", total: 52, govt: 9, private: 35, aided: 8, naac: 22, students: "42,000" },
  "Kurukshetra": { id: "Kurukshetra", name: "Kurukshetra", total: 48, govt: 7, private: 32, aided: 9, naac: 26, students: "38,000" },
  "Mahendragarh": { id: "Mahendragarh", name: "Mahendragarh", total: 40, govt: 8, private: 28, aided: 4, naac: 12, students: "31,000" },
  "Nuh": { id: "Nuh", name: "Nuh", total: 14, govt: 4, private: 9, aided: 1, naac: 3, students: "9,000" },
  "Palwal": { id: "Palwal", name: "Palwal", total: 28, govt: 6, private: 20, aided: 2, naac: 8, students: "21,000" },
  "Panchkula": { id: "Panchkula", name: "Panchkula", total: 22, govt: 5, private: 15, aided: 2, naac: 10, students: "16,000" },
  "Panipat": { id: "Panipat", name: "Panipat", total: 35, govt: 6, private: 24, aided: 5, naac: 15, students: "26,000" },
  "Rewari": { id: "Rewari", name: "Rewari", total: 42, govt: 9, private: 28, aided: 5, naac: 16, students: "33,000" },
  "Rohtak": { id: "Rohtak", name: "Rohtak", total: 72, govt: 12, private: 50, aided: 10, naac: 32, students: "65,000" },
  "Sirsa": { id: "Sirsa", name: "Sirsa", total: 36, govt: 8, private: 24, aided: 4, naac: 12, students: "27,000" },
  "Sonipat": { id: "Sonipat", name: "Sonipat", total: 60, govt: 11, private: 42, aided: 7, naac: 24, students: "48,000" },
  "Yamunanagar": { id: "Yamunanagar", name: "Yamunanagar", total: 45, govt: 8, private: 30, aided: 7, naac: 20, students: "34,000" }
};

export const TOP_COLLEGES = {
  "Gurugram": [
    { id: "g1", name: "Govt College for Women", type: "Government", naac: "A++", naacColor: "#15803d" },
    { id: "g2", name: "Dronacharya Govt College", type: "Government", naac: "A+", naacColor: "#16a34a" },
    { id: "g3", name: "Amity University College", type: "Private", naac: "A", naacColor: "#0d9488" }
  ],
  "Rohtak": [
    { id: "r1", name: "Pt. N.R.S. Govt College", type: "Government", naac: "A", naacColor: "#0d9488" },
    { id: "r2", name: "Hindu College", type: "Aided", naac: "A+", naacColor: "#16a34a" },
    { id: "r3", name: "Vaish College", type: "Aided", naac: "B++", naacColor: "#1d4ed8" }
  ],
  "Hisar": [
    { id: "h1", name: "Govt Post Graduate College", type: "Government", naac: "A", naacColor: "#0d9488" },
    { id: "h2", name: "DN College", type: "Aided", naac: "A", naacColor: "#0d9488" },
    { id: "h3", name: "CRM Jat College", type: "Aided", naac: "B+", naacColor: "#3b82f6" }
  ]
};

// Fallback for districts without specific top colleges mock data
export const getTopColleges = (districtName) => {
  if (TOP_COLLEGES[districtName]) return TOP_COLLEGES[districtName];
  return [
    { id: "d1", name: `Govt College, ${districtName}`, type: "Government", naac: "B++", naacColor: "#1d4ed8" },
    { id: "d2", name: `Model College ${districtName}`, type: "Government", naac: "B+", naacColor: "#3b82f6" },
    { id: "d3", name: `Private Inst. ${districtName}`, type: "Private", naac: "C", naacColor: "#f59e0b" }
  ];
};
