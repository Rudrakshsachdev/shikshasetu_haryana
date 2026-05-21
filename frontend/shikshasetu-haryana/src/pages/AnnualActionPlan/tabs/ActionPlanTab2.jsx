import React from "react";
import ActionPlanTab from "./ActionPlanTab";

const ActionPlanTab2 = (props) => {
  return (
    <ActionPlanTab
      {...props}
      title="CRITERION 2 — Add-On Programs & Skill Development"
      criteria={[3, 4, 5]}
    />
  );
};

export default ActionPlanTab2;
