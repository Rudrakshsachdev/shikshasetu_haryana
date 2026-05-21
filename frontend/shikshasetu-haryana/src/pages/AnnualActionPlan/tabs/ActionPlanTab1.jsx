import React from "react";
import ActionPlanTab from "./ActionPlanTab";

const ActionPlanTab1 = (props) => {
  return (
    <ActionPlanTab
      {...props}
      title="CRITERION 1 — Enrolment & Academic Structure"
      criteria={[1, 2, 6, 7]}
    />
  );
};

export default ActionPlanTab1;
