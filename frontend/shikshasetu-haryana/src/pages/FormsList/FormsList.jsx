import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Building2, FileSpreadsheet, ArrowRight } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { principalSidebarItems } from "../../data/mockSchemeData";
import { useAuth } from "../../context/AuthContext";
import styles from "./FormsList.module.css";

const FormsList = () => {
  const navigate = useNavigate();
  const { institutionCode } = useParams();
  const { user } = useAuth();
  const collegeCode = user?.college?.code || institutionCode || "unknown";

  useEffect(() => {
    if (user?.role === "principal") {
      const code = collegeCode !== "unknown" ? collegeCode : "C-24018";
      const base = window.location.pathname.includes("/institution/")
        ? "institution"
        : "institutions";
      navigate(`/${base}/${code}/dashboard/forms`, { replace: true });
    }
  }, [user, navigate, collegeCode]);

  const forms = [
    {
      id: "ANX1-PRO",
      title: "Institution Profile Form",
      description:
        "Submit basic institutional details, infrastructure, communication info, and staff information. This is Annexure I of the Model Sanskriti scheme.",
      icon: Building2,
      path: `/institutions/${collegeCode}/profile`,
    },
    {
      id: "ANX2-SA",
      title: "Self-Assessment Form",
      description:
        "Fill out the 50-point criteria checklist required for the Model Sanskriti Scheme application. This is Annexure II of the scheme.",
      icon: FileSpreadsheet,
      path: `/institutions/${collegeCode}/self-assessment`,
    },
  ];

  return (
    <DashboardLayout
      sidebarItems={principalSidebarItems}
      sidebarTitle="Principal Portal"
      topbarTitle="Application Forms"
      topbarMode="college"
    >
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Application Forms</h1>
          <p className={styles.subtitle}>
            Select a form to start or continue your application for the Model
            Sanskriti Institution Scheme.
          </p>
        </div>

        <div className={styles.grid}>
          {forms.map((form) => {
            const Icon = form.icon;
            return (
              <div key={form.id} className={styles.card}>
                <div className={styles.cardHeader}>
                  <div className={styles.iconWrapper}>
                    <Icon size={28} />
                  </div>
                  <span className={styles.formIdBadge}>{form.id}</span>
                </div>

                <div className={styles.cardBody}>
                  <h3 className={styles.cardTitle}>{form.title}</h3>
                  <p className={styles.cardDesc}>{form.description}</p>
                </div>

                <div className={styles.cardFooter}>
                  <button
                    type="button"
                    className={styles.openBtn}
                    onClick={() => navigate(form.path)}
                  >
                    Open Form
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default FormsList;
