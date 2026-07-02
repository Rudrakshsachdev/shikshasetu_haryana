// NAAC scoring rubric benchmarks and scoring rules

export const METRIC_BENCHMARKS = {
  "1.2.1": { label: "Add-on programs (last 5 years)", target: "≥25 programs", type: "sum", ranges: [{ min: 25, score: 4 }, { min: 15, score: 3 }, { min: 5, score: 2 }, { min: 1, score: 1 }, { min: 0, score: 0 }] },
  "1.2.2": { label: "Enrolled in Add-on programs (last 5 years)", target: "≥50%", type: "avg", ranges: [{ min: 50, score: 4 }, { min: 35, score: 3 }, { min: 20, score: 2 }, { min: 10, score: 1 }, { min: 0, score: 0 }] },
  "1.3.2": { label: "Project/internship students (latest year)", target: "≥35%", type: "latest", ranges: [{ min: 35, score: 4 }, { min: 20, score: 3 }, { min: 10, score: 2 }, { min: 5, score: 1 }, { min: 0, score: 0 }] },
  "1.4.1": { label: "Feedback collected from stakeholders", target: "Level A", type: "qualitative", options: { A: 4, B: 3, C: 2, D: 1, E: 0 } },
  
  "2.1.1": { label: "Enrolment percentage", target: "≥80%", type: "avg", ranges: [{ min: 80, score: 4 }, { min: 60, score: 3 }, { min: 40, score: 2 }, { min: 30, score: 1 }, { min: 0, score: 0 }] },
  "2.1.2": { label: "Reserved category seats filled %", target: "≥80%", type: "avg", ranges: [{ min: 80, score: 4 }, { min: 60, score: 3 }, { min: 50, score: 2 }, { min: 40, score: 1 }, { min: 0, score: 0 }] },
  "2.2.1": { label: "Student–Teacher Ratio", target: "<20:1", type: "ratio_lte", ranges: [{ max: 19.99, score: 4 }, { max: 30, score: 3 }, { max: 40, score: 2 }, { max: 50, score: 1 }, { max: Infinity, score: 0 }] },
  "2.4.1": { label: "Full-time teachers vs sanctioned %", target: "≥75%", type: "avg", ranges: [{ min: 75, score: 4 }, { min: 65, score: 3 }, { min: 50, score: 2 }, { min: 40, score: 1 }, { min: 0, score: 0 }] },
  "2.4.2": { label: "Teachers with NET/PhD %", target: "≥75%", type: "avg", ranges: [{ min: 75, score: 4 }, { min: 60, score: 3 }, { min: 50, score: 2 }, { min: 30, score: 1 }, { min: 0, score: 0 }] },
  "2.6.3": { label: "Pass percentage of students", target: "≥90%", type: "avg", ranges: [{ min: 90, score: 4 }, { min: 80, score: 3 }, { min: 70, score: 2 }, { min: 60, score: 1 }, { min: 0, score: 0 }] },
  
  "3.1.1": { label: "Research grants received (INR Lakhs)", target: "≥15 Lakhs", type: "sum", ranges: [{ min: 15, score: 4 }, { min: 10, score: 3 }, { min: 5, score: 2 }, { min: 1, score: 1 }, { min: 0, score: 0 }] },
  "3.2.2": { label: "Workshops/conferences conducted", target: "≥40", type: "sum", ranges: [{ min: 40, score: 4 }, { min: 30, score: 3 }, { min: 20, score: 2 }, { min: 5, score: 1 }, { min: 0, score: 0 }] },
  "3.3.1": { label: "Research papers per teacher", target: "≥10", type: "avg", ranges: [{ min: 10, score: 4 }, { min: 5, score: 3 }, { min: 3, score: 2 }, { min: 0.01, score: 1 }, { min: 0, score: 0 }] },
  "3.3.2": { label: "Books/chapters per teacher", target: "≥10", type: "avg", ranges: [{ min: 10, score: 4 }, { min: 5, score: 3 }, { min: 3, score: 2 }, { min: 0.01, score: 1 }, { min: 0, score: 0 }] },
  "3.4.3": { label: "NSS/NCC extension programs count", target: "≥40", type: "sum_ncc_nss", ranges: [{ min: 40, score: 4 }, { min: 20, score: 3 }, { min: 10, score: 2 }, { min: 5, score: 1 }, { min: 0, score: 0 }] },
  "3.5.1": { label: "MoUs/collaborations/linkages", target: "≥20", type: "sum", ranges: [{ min: 20, score: 4 }, { min: 15, score: 3 }, { min: 10, score: 2 }, { min: 1, score: 1 }, { min: 0, score: 0 }] },

  "4.1.2": { label: "Infra augmentation expenditure %", target: "≥25%", type: "avg", ranges: [{ min: 25, score: 4 }, { min: 10, score: 3 }, { min: 5, score: 2 }, { min: 1, score: 1 }, { min: 0, score: 0 }] },
  "4.3.2": { label: "Student–Computer ratio", target: "≤5:1", type: "latest", ranges: [{ max: 5, score: 4 }, { max: 15, score: 3 }, { max: 30, score: 2 }, { max: 40, score: 1 }, { max: Infinity, score: 0 }] },
  "4.4.1": { label: "Infra maintenance expenditure %", target: "≥25%", type: "avg", ranges: [{ min: 25, score: 4 }, { min: 20, score: 3 }, { min: 10, score: 2 }, { min: 1, score: 1 }, { min: 0, score: 0 }] },

  "5.1.1": { label: "Students benefited by scholarships %", target: "≥70%", type: "avg", ranges: [{ min: 70, score: 4 }, { min: 60, score: 3 }, { min: 50, score: 2 }, { min: 40, score: 1 }, { min: 0, score: 0 }] },
  "5.1.2": { label: "Capacity building initiatives", target: "Level A", type: "qualitative", options: { A: 4, B: 3, C: 2, D: 1, E: 0 } },
  "5.1.3": { label: "Competitive exam coaching %", target: "≥40%", type: "avg", ranges: [{ min: 40, score: 4 }, { min: 30, score: 3 }, { min: 20, score: 2 }, { min: 5, score: 1 }, { min: 0, score: 0 }] },
  "5.1.4": { label: "Grievance redressal mechanism", target: "Level A", type: "qualitative", options: { A: 4, B: 3, C: 2, D: 1, E: 0 } },
  "5.2.1": { label: "Placement + Higher Education %", target: "≥60%", type: "placement_progression", ranges: [{ min: 60, score: 4 }, { min: 40, score: 3 }, { min: 30, score: 2 }, { min: 10, score: 1 }, { min: 0, score: 0 }] },
  "5.2.2": { label: "Qualifying national/state exams %", target: "≥10%", type: "avg", ranges: [{ min: 10, score: 4 }, { min: 7, score: 3 }, { min: 4, score: 2 }, { min: 1, score: 1 }, { min: 0, score: 0 }] },
  "5.3.1": { label: "Awards in sports/cultural", target: "≥30", type: "sum", ranges: [{ min: 30, score: 4 }, { min: 20, score: 3 }, { min: 10, score: 2 }, { min: 5, score: 1 }, { min: 0, score: 0 }] },
  "5.3.2": { label: "sports/cultural participation count", target: "≥30", type: "avg", ranges: [{ min: 30, score: 4 }, { min: 20, score: 3 }, { min: 10, score: 2 }, { min: 5, score: 1 }, { min: 0, score: 0 }] },

  "6.2.2": { label: "E-governance implementation", target: "Level A", type: "qualitative", options: { A: 4, B: 3, C: 2, D: 1, E: 0 } },
  "6.3.2": { label: "Conference financial support %", target: "≥50%", type: "avg", ranges: [{ min: 50, score: 4 }, { min: 40, score: 3 }, { min: 20, score: 2 }, { min: 5, score: 1 }, { min: 0, score: 0 }] },
  "6.3.3": { label: "Staff in FDP/training programs %", target: "≥50%", type: "avg", ranges: [{ min: 50, score: 4 }, { min: 40, score: 3 }, { min: 30, score: 2 }, { min: 10, score: 1 }, { min: 0, score: 0 }] },
  "6.5.2": { label: "Quality assurance initiatives", target: "Level A", type: "qualitative", options: { A: 4, B: 3, C: 2, D: 1, E: 0 } },

  "7.1.2": { label: "Energy/waste/water/green facilities", target: "Level A", type: "qualitative", options: { A: 4, B: 3, C: 2, D: 1, E: 0 } },
  "7.1.3": { label: "Environmental/energy quality audits", target: "Level A", type: "qualitative", options: { A: 4, B: 3, C: 2, D: 1, E: 0 } },
};

export const CRITERION_GROUPS = {
  "Criterion 1": ["1.2.1", "1.2.2", "1.3.2", "1.4.1"],
  "Criterion 2": ["2.1.1", "2.1.2", "2.2.1", "2.4.1", "2.4.2", "2.6.3"],
  "Criterion 3": ["3.1.1", "3.2.2", "3.3.1", "3.3.2", "3.4.3", "3.5.1"],
  "Criterion 4": ["4.1.2", "4.3.2", "4.4.1"],
  "Criterion 5": ["5.1.1", "5.1.2", "5.1.3", "5.1.4", "5.2.1", "5.2.2", "5.3.1", "5.3.2"],
  "Criterion 6": ["6.2.2", "6.3.2", "6.3.3", "6.5.2"],
  "Criterion 7": ["7.1.2", "7.1.3"]
};

// Helper function to safely parse floats from text/percent/ratio
const safeFloat = (val) => {
  if (val === undefined || val === null || val === "") return 0.0;
  const str = String(val).trim().replace("%", "");
  if (str.includes(":")) {
    const parts = str.split(":");
    return parseFloat(parts[0]) || 0.0;
  }
  return parseFloat(str) || 0.0;
};

// Main calculator logic mirroring the Python scoring engine
export const calculateRealtimeScores = (criteriaData = {}) => {
  const scores = {};
  const details = {};

  const getNum = (key, year) => {
    const val = criteriaData[key];
    if (val && typeof val === "object" && year) {
      return safeFloat(val[year]);
    }
    return safeFloat(val);
  };

  const avgYears = (key, years) => {
    const sum = years.reduce((acc, y) => acc + getNum(key, y), 0);
    return years.length ? sum / years.length : 0;
  };

  const sumYears = (key, years) => {
    return years.reduce((acc, y) => acc + getNum(key, y), 0);
  };

  // Evaluate range
  const scoreRange = (val, ranges) => {
    for (const r of ranges) {
      if (r.min !== undefined && val >= r.min) return r.score;
      if (r.max !== undefined && val <= r.max) return r.score;
    }
    return 0;
  };

  // --- Criterion 1 ---
  const c2Sum = sumYears("c2", ["y1", "y2", "y3", "y4", "y5"]);
  scores["1.2.1"] = scoreRange(c2Sum, METRIC_BENCHMARKS["1.2.1"].ranges);
  details["1.2.1"] = { value: c2Sum, display: `${c2Sum}` };

  const c3Avg = avgYears("c3", ["y1", "y2", "y3", "y4", "y5"]);
  scores["1.2.2"] = scoreRange(c3Avg, METRIC_BENCHMARKS["1.2.2"].ranges);
  details["1.2.2"] = { value: c3Avg, display: `${c3Avg.toFixed(1)}%` };

  const c5Val = getNum("c5", "y5") || getNum("c5", "y4") || getNum("c5", "y3");
  scores["1.3.2"] = scoreRange(c5Val, METRIC_BENCHMARKS["1.3.2"].ranges);
  details["1.3.2"] = { value: c5Val, display: `${c5Val.toFixed(1)}%` };

  let c141Val = String(criteriaData["c1_4_1"] || "E").toUpperCase().trim();
  if (!["A", "B", "C", "D", "E"].includes(c141Val)) {
    c141Val = (c141Val === "YES" || criteriaData["c4"]) ? "C" : "E";
  }
  scores["1.4.1"] = METRIC_BENCHMARKS["1.4.1"].options[c141Val] || 0;
  details["1.4.1"] = { value: c141Val, display: c141Val };

  // --- Criterion 2 ---
  const c6Avg = avgYears("c6", ["y3", "y4", "y5"]);
  scores["2.1.1"] = scoreRange(c6Avg, METRIC_BENCHMARKS["2.1.1"].ranges);
  details["2.1.1"] = { value: c6Avg, display: `${c6Avg.toFixed(1)}%` };

  const c7Avg = avgYears("c7", ["y3", "y4", "y5"]);
  scores["2.1.2"] = scoreRange(c7Avg, METRIC_BENCHMARKS["2.1.2"].ranges);
  details["2.1.2"] = { value: c7Avg, display: `${c7Avg.toFixed(1)}%` };

  const c8Val = getNum("c8", "y5") || getNum("c8", "y4") || getNum("c8", "y3");
  scores["2.2.1"] = c8Val > 0 ? scoreRange(c8Val, METRIC_BENCHMARKS["2.2.1"].ranges) : 0;
  details["2.2.1"] = { value: c8Val, display: c8Val ? `${c8Val}:1` : "N/A" };

  const c10Avg = avgYears("c10", ["y3", "y4", "y5"]);
  scores["2.4.1"] = scoreRange(c10Avg, METRIC_BENCHMARKS["2.4.1"].ranges);
  details["2.4.1"] = { value: c10Avg, display: `${c10Avg.toFixed(1)}%` };

  const c11Avg = avgYears("c11", ["y3", "y4", "y5"]);
  scores["2.4.2"] = scoreRange(c11Avg, METRIC_BENCHMARKS["2.4.2"].ranges);
  details["2.4.2"] = { value: c11Avg, display: `${c11Avg.toFixed(1)}%` };

  const c14Avg = avgYears("c14", ["y3", "y4", "y5"]);
  scores["2.6.3"] = scoreRange(c14Avg, METRIC_BENCHMARKS["2.6.3"].ranges);
  details["2.6.3"] = { value: c14Avg, display: `${c14Avg.toFixed(1)}%` };

  // --- Criterion 3 ---
  const c15Sum = sumYears("c15", ["y1", "y2", "y3", "y4", "y5"]);
  scores["3.1.1"] = scoreRange(c15Sum, METRIC_BENCHMARKS["3.1.1"].ranges);
  details["3.1.1"] = { value: c15Sum, display: `${c15Sum} Lakhs` };

  const c17Sum = sumYears("c17", ["y1", "y2", "y3", "y4", "y5"]);
  scores["3.2.2"] = scoreRange(c17Sum, METRIC_BENCHMARKS["3.2.2"].ranges);
  details["3.2.2"] = { value: c17Sum, display: `${c17Sum}` };

  const c18Avg = avgYears("c18", ["y3", "y4", "y5"]);
  scores["3.3.1"] = scoreRange(c18Avg, METRIC_BENCHMARKS["3.3.1"].ranges);
  details["3.3.1"] = { value: c18Avg, display: c18Avg.toFixed(2) };

  const c20Avg = avgYears("c20", ["y3", "y4", "y5"]);
  scores["3.3.2"] = scoreRange(c20Avg, METRIC_BENCHMARKS["3.3.2"].ranges);
  details["3.3.2"] = { value: c20Avg, display: c20Avg.toFixed(2) };

  const c23Sum = sumYears("c23_ncc", ["y3", "y4", "y5"]) + sumYears("c23_nss", ["y3", "y4", "y5"]);
  scores["3.4.3"] = scoreRange(c23Sum, METRIC_BENCHMARKS["3.4.3"].ranges);
  details["3.4.3"] = { value: c23Sum, display: `${c23Sum}` };

  const c24Sum = sumYears("c24", ["y3", "y4", "y5"]);
  scores["3.5.1"] = scoreRange(c24Sum, METRIC_BENCHMARKS["3.5.1"].ranges);
  details["3.5.1"] = { value: c24Sum, display: `${c24Sum}` };

  // --- Criterion 4 ---
  const c26Avg = avgYears("c26", ["y3", "y4", "y5"]);
  scores["4.1.2"] = scoreRange(c26Avg, METRIC_BENCHMARKS["4.1.2"].ranges);
  details["4.1.2"] = { value: c26Avg, display: `${c26Avg.toFixed(1)}%` };

  const c29Val = getNum("c29", "y5") || getNum("c29", "y4");
  scores["4.3.2"] = c29Val > 0 ? scoreRange(c29Val, METRIC_BENCHMARKS["4.3.2"].ranges) : 0;
  details["4.3.2"] = { value: c29Val, display: c29Val ? `${c29Val}:1` : "N/A" };

  const c30Avg = avgYears("c30", ["y4", "y5"]);
  scores["4.4.1"] = scoreRange(c30Avg, METRIC_BENCHMARKS["4.4.1"].ranges);
  details["4.4.1"] = { value: c30Avg, display: `${c30Avg.toFixed(1)}%` };

  // --- Criterion 5 ---
  const c31Avg = avgYears("c31", ["y4", "y5"]);
  scores["5.1.1"] = scoreRange(c31Avg, METRIC_BENCHMARKS["5.1.1"].ranges);
  details["5.1.1"] = { value: c31Avg, display: `${c31Avg.toFixed(1)}%` };

  let c512Val = String(criteriaData["c5_1_2"] || "E").toUpperCase().trim();
  if (!["A", "B", "C", "D", "E"].includes(c512Val)) {
    if (c512Val.includes(",")) {
      const cnt = c512Val.split(",").filter(Boolean).length;
      c512Val = { 4: "A", 3: "B", 2: "C", 1: "D", 0: "E" }[cnt] || "E";
    } else {
      c512Val = "E";
    }
  }
  scores["5.1.2"] = METRIC_BENCHMARKS["5.1.2"].options[c512Val] || 0;
  details["5.1.2"] = { value: c512Val, display: c512Val };

  const c35Avg = avgYears("c35", ["y3", "y4", "y5"]);
  scores["5.1.3"] = scoreRange(c35Avg, METRIC_BENCHMARKS["5.1.3"].ranges);
  details["5.1.3"] = { value: c35Avg, display: `${c35Avg.toFixed(1)}%` };

  let c514Val = String(criteriaData["c5_1_4"] || "E").toUpperCase().trim();
  if (!["A", "B", "C", "D", "E"].includes(c514Val)) {
    if (c514Val.includes(",")) {
      const cnt = c514Val.split(",").filter(Boolean).length;
      c514Val = { 4: "A", 3: "B", 2: "C", 1: "D", 0: "E" }[cnt] || "E";
    } else {
      const c39Y5 = criteriaData["c39"]?.y5;
      c514Val = c39Y5 === "Yes" ? "C" : "E";
    }
  }
  scores["5.1.4"] = METRIC_BENCHMARKS["5.1.4"].options[c514Val] || 0;
  details["5.1.4"] = { value: c514Val, display: c514Val };

  const c32Avg = avgYears("c32", ["y4", "y5"]);
  const c33Avg = avgYears("c33", ["y4", "y5"]);
  const c521Sum = c32_avg_val => c32Avg + c33Avg;
  const placementSum = c521Sum();
  scores["5.2.1"] = scoreRange(placementSum, METRIC_BENCHMARKS["5.2.1"].ranges);
  details["5.2.1"] = { value: placementSum, display: `${placementSum.toFixed(1)}%` };

  const c36Avg = avgYears("c36", ["y1", "y2", "y3", "y4", "y5"]);
  scores["5.2.2"] = scoreRange(c36Avg, METRIC_BENCHMARKS["5.2.2"].ranges);
  details["5.2.2"] = { value: c36Avg, display: `${c36Avg.toFixed(1)}%` };

  const c37Sum = sumYears("c37", ["y3", "y4", "y5"]);
  scores["5.3.1"] = scoreRange(c37Sum, METRIC_BENCHMARKS["5.3.1"].ranges);
  details["5.3.1"] = { value: c37Sum, display: `${c37Sum}` };

  const c38Avg = avgYears("c38", ["y3", "y4", "y5"]);
  scores["5.3.2"] = scoreRange(c38Avg, METRIC_BENCHMARKS["5.3.2"].ranges);
  details["5.3.2"] = { value: c38Avg, display: c38Avg.toFixed(1) };

  // --- Criterion 6 ---
  let c622Val = String(criteriaData["c6_2_2"] || "E").toUpperCase().trim();
  if (!["A", "B", "C", "D", "E"].includes(c622Val)) {
    if (c622Val.includes(",")) {
      const cnt = c622Val.split(",").filter(Boolean).length;
      c622Val = { 4: "A", 3: "B", 2: "C", 1: "D", 0: "E" }[cnt] || "E";
    } else {
      const c42Y5 = criteriaData["c42"]?.y5;
      c622Val = c42Y5 === "Yes" ? "A" : "E";
    }
  }
  scores["6.2.2"] = METRIC_BENCHMARKS["6.2.2"].options[c622Val] || 0;
  details["6.2.2"] = { value: c622Val, display: c622Val };

  const c44Avg = avgYears("c44", ["y1", "y2", "y3", "y4", "y5"]);
  scores["6.3.2"] = scoreRange(c44Avg, METRIC_BENCHMARKS["6.3.2"].ranges);
  details["6.3.2"] = { value: c44Avg, display: `${c44Avg.toFixed(1)}%` };

  const c45Avg = avgYears("c45", ["y3", "y4", "y5"]);
  scores["6.3.3"] = scoreRange(c45Avg, METRIC_BENCHMARKS["6.3.3"].ranges);
  details["6.3.3"] = { value: c45Avg, display: `${c45Avg.toFixed(1)}%` };

  const q1 = criteriaData["c47_sub1"]?.y5 === "Yes";
  const q2 = criteriaData["c47_sub2"]?.y5 === "Yes";
  const q3 = criteriaData["c47_sub3"]?.y5 === "Yes";
  const q4 = !!criteriaData["c47_sub4"]?.y5;
  const qaCount = [q1, q2, q3, q4].filter(Boolean).length;
  const c652Val = { 4: "A", 3: "B", 2: "C", 1: "D", 0: "E" }[qaCount] || "E";
  scores["6.5.2"] = METRIC_BENCHMARKS["6.5.2"].options[c652Val] || 0;
  details["6.5.2"] = { value: c652Val, display: `${qaCount}/4 active` };

  // --- Criterion 7 ---
  let c712Val = String(criteriaData["c7_1_2"] || "E").toUpperCase().trim();
  if (!["A", "B", "C", "D", "E"].includes(c712Val)) {
    if (c712Val.includes(",")) {
      const cnt = c712Val.split(",").filter(Boolean).length;
      c712Val = { 5: "A", 4: "B", 3: "C", 2: "D", 1: "E", 0: "E" }[cnt] || "E";
    } else {
      const c49Y5 = criteriaData["c49"]?.y5;
      c712Val = c49Y5 === "Yes" ? "B" : "E";
    }
  }
  scores["7.1.2"] = METRIC_BENCHMARKS["7.1.2"].options[c712Val] || 0;
  details["7.1.2"] = { value: c712Val, display: c712Val };

  let c713Val = String(criteriaData["c7_1_3"] || "E").toUpperCase().trim();
  if (!["A", "B", "C", "D", "E"].includes(c713Val)) {
    if (c713Val.includes(",")) {
      const cnt = c713Val.split(",").filter(Boolean).length;
      c713Val = { 4: "A", 3: "B", 2: "C", 1: "D", 0: "E" }[cnt] || "E";
    } else {
      const c50Y5 = criteriaData["c50"]?.y5;
      c713Val = c50Y5 === "Yes" ? "B" : "E";
    }
  }
  scores["7.1.3"] = METRIC_BENCHMARKS["7.1.3"].options[c713Val] || 0;
  details["7.1.3"] = { value: c713Val, display: c713Val };

  // CGPA calculations
  const criterionScores = {};
  let totalPoints = 0;
  let metricCount = 0;

  Object.entries(CRITERION_GROUPS).forEach(([critName, metrics]) => {
    const critPoints = metrics.reduce((acc, m) => acc + (scores[m] || 0), 0);
    criterionScores[critName] = metrics.length ? Number((critPoints / metrics.length).toFixed(2)) : 0;
    totalPoints += critPoints;
    metricCount += metrics.length;
  });

  const cgpa = metricCount ? Number((totalPoints / metricCount).toFixed(2)) : 0.0;

  return {
    cgpa,
    criterionScores,
    metricScores: scores,
    metricDetails: details
  };
};
