import React from "react";
import styles from "../AnnualActionPlanForm.module.css";

export const CRITERIA_METADATA = {
  1: {
    label: "Number of Students Enrolled per Year",
    notes: "Enter total annual student headcount",
  },
  2: {
    label: "Programmes/Disciplines Offered per Academic Session",
    notes: "Count distinct streams e.g. Arts, Science, Commerce, Engineering",
  },
  3: {
    label: "Add-on / Certificate / Value-added / MOOC Programs (5 yrs)",
    notes: "Total count of such programs offered or facilitated over 5 years",
  },
  4: {
    label: "Students Enrolled in Add-on / MOOC Programs (%)",
    notes: "Percentage of total students who completed at least one such program",
  },
  5: {
    label: "Students in Internships / Field Work / Projects (%)",
    notes: "Percentage for the latest completed academic year only",
  },
  6: {
    label: "Enrolment Percentage",
    notes: "Seats filled divided by total seats available",
  },
  7: {
    label: "Reserved Category Seats Filled (%)",
    notes: "SC/ST/OBC reserved seats filled, exclusive of supernumerary seats",
  },
  8: {
    label: "Student–Full-Time Teacher Ratio",
    notes: "Enter left-side number only e.g. enter 18 for 18:1. Lower is better.",
  },
  9: {
    label: "Full-Time Teachers vs Sanctioned Posts (%)",
    notes: "Full-time teachers filled divided by total sanctioned posts",
  },
  10: {
    label: "Full-Time Teachers with NET/SET/Ph.D or Higher (%)",
    notes: "Count only highest qualification per teacher",
  },
  11: {
    label: "Pass Percentage of Students (5 yrs)",
    notes: "Average pass percentage across last 5 academic years",
  },
  12: {
    label: "Research Grants Received in INR Lakhs (5 yrs)",
    notes: "Total grants from government and non-government agencies",
  },
  13: {
    label: "Workshops / Seminars / Conferences Conducted (5 yrs)",
    notes: "Include Research Methodology, IPR, Entrepreneurship events",
  },
  14: {
    label: "Research Papers per Teacher UGC CARE List (5 yrs)",
    notes: "Total papers divided by number of full-time teachers",
  },
  15: {
    label: "Books / Chapters / Conference Papers per Teacher (5 yrs)",
    notes: "Total publications divided by number of full-time teachers",
  },
  16: {
    label: "Extension and Outreach Programs NSS/NCC etc (5 yrs)",
    notes: "Include Swachh Bharat, AIDS awareness, NGO/industry collaborations",
  },
  17: {
    label: "MoUs / Collaborations / Linkages (5 yrs)",
    notes: "Active MoUs for student/faculty exchange, internships, research",
  },
  18: {
    label: "Student–Computer Ratio",
    notes: "Enter left-side number only e.g. enter 4 for 4:1. Lower is better.",
  },
  19: {
    label: "Students Benefited by Scholarships / Freeships (%)",
    notes: "From government, NGO, or individual philanthropist sources",
  },
  20: {
    label: "Students Benefited by Career Counseling / Exam Guidance (%)",
    notes: "Guidance for competitive exams or career counseling sessions",
  },
  21: {
    label: "Placement / Progression to Higher Education (%)",
    notes: "Outgoing students placed in jobs or enrolled in higher education",
  },
  22: {
    label: "Students Qualifying State/National/International Exams (%)",
    notes: "JAM, CLAT, GATE, GMAT, CAT, GRE, TOEFL, Civil Services etc.",
  },
  23: {
    label: "Awards / Medals in Sports and Cultural Activities (5 yrs)",
    notes: "University/state/national/international level. Team event counts as one.",
  },
  24: {
    label: "Participation in Sports and Cultural Programs (5 yrs)",
    notes: "Average number of events participated in, organized by any institution",
  },
  25: {
    label: "Teachers Supported to Attend Conferences (%)",
    notes: "Financial support for conferences, workshops, or professional body membership",
  },
  26: {
    label: "Staff Participating in FDP / Professional Training (%)",
    notes: "Both teaching and non-teaching staff across all training types",
  },
};

export const BENCHMARKS = {
  1: { type: "exact", value: 3000, isPercent: false },
  2: { type: "gte", value: 4, isPercent: false },
  3: { type: "gte", value: 25, isPercent: false },
  4: { type: "gte", value: 50, isPercent: true },
  5: { type: "gte", value: 35, isPercent: true },
  6: { type: "gte", value: 80, isPercent: true },
  7: { type: "gte", value: 80, isPercent: true },
  8: { type: "lt", value: 20, isPercent: false },
  9: { type: "gte", value: 75, isPercent: true },
  10: { type: "gte", value: 75, isPercent: true },
  11: { type: "gte", value: 90, isPercent: true },
  12: { type: "gte", value: 15, isPercent: false },
  13: { type: "gte", value: 40, isPercent: false },
  14: { type: "gte", value: 10, isPercent: false },
  15: { type: "gte", value: 10, isPercent: false },
  16: { type: "gte", value: 40, isPercent: false },
  17: { type: "gte", value: 20, isPercent: false },
  18: { type: "lte", value: 5, isPercent: false },
  19: { type: "gte", value: 70, isPercent: true },
  20: { type: "gte", value: 40, isPercent: true },
  21: { type: "gte", value: 60, isPercent: true },
  22: { type: "gte", value: 10, isPercent: true },
  23: { type: "gte", value: 30, isPercent: false },
  24: { type: "gte", value: 30, isPercent: false },
  25: { type: "gte", value: 50, isPercent: true },
  26: { type: "gte", value: 50, isPercent: true },
};

const ActionPlanTab = ({ title, subtitle, criteria, data, onChange, readOnly, evaluate }) => {
  const handleObjChange = (key, subKey, value) => {
    const obj = data[key] || {};
    onChange({ ...data, [key]: { ...obj, [subKey]: value } });
  };

  const renderCriteriaInputs = (criterionNum) => {
    const key = `c${criterionNum}`;
    const benchmark = BENCHMARKS[criterionNum];
    const fields = [
      { subKey: "baseline", label: "Baseline" },
      { subKey: "yr1", label: "Year 1 (Mar 2027)" },
      { subKey: "yr2", label: "Year 2 (Mar 2028)" },
      { subKey: "yr3", label: "Year 3 (Mar 2029)" },
    ];

    return (
      <div className={styles.row}>
        {fields.map(({ subKey, label }) => {
          const val = data[key]?.[subKey] || "";
          const color = evaluate(val, benchmark.value, benchmark.type);
          const colorClass = 
            color === "green" ? styles.inputGreen :
            color === "red" ? styles.inputRed :
            styles.inputEmpty;

          return (
            <div key={subKey} style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <small style={{ fontSize: "11px", color: "#64748b", fontWeight: "600" }}>{label}</small>
              <input
                type="number"
                value={val}
                onChange={(e) => handleObjChange(key, subKey, e.target.value)}
                disabled={readOnly}
                className={`${styles.tableInput} ${colorClass}`}
                style={{ width: "100%", minWidth: "80px" }}
              />
            </div>
          );
        })}
      </div>
    );
  };

  const getBenchmarkSymbol = (type) => {
    if (type === "gte") return "≥";
    if (type === "lte") return "≤";
    if (type === "lt") return "<";
    if (type === "exact") return "=";
    return "=";
  };

  return (
    <div className={styles.tabContent}>
      <h2 className={styles.tabTitle}>{title}</h2>
      {subtitle && <p className={styles.tabSubtitle}>{subtitle}</p>}
      
      <div className={styles.tableContainer}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th style={{ width: "5%" }} className={styles.textCenter}>S.No.</th>
              <th style={{ width: "45%" }}>Description</th>
              <th style={{ width: "50%" }}>Data Input</th>
            </tr>
          </thead>
          <tbody>
            {criteria.map((cNum) => {
              const meta = CRITERIA_METADATA[cNum];
              const benchmark = BENCHMARKS[cNum];
              if (!meta) return null;

              return (
                <tr key={cNum}>
                  <td className={styles.textCenter} style={{ fontWeight: "700" }}>{cNum}</td>
                  <td>
                    <div style={{ fontWeight: "600", fontSize: "0.95rem", color: "#1e293b" }}>{meta.label}</div>
                    {meta.notes && <span className={styles.fieldHelpText}>{meta.notes}</span>}
                    {benchmark && (
                      <span className={styles.benchmarkTag}>
                        Benchmark: {getBenchmarkSymbol(benchmark.type)} {benchmark.value}
                        {benchmark.isPercent ? "%" : ""}
                      </span>
                    )}
                  </td>
                  <td>{renderCriteriaInputs(cNum)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ActionPlanTab;
