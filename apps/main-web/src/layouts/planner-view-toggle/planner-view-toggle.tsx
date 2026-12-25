// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SegmentedControl } from "@offgrid/ui";
import { useNavigate } from "react-router-dom";
import { NUTRITION_PATH, PLANNER_PATH } from "../../food/constants.js";
import { plannerViewToggleStyle } from "./styles.js";
import type { PlannerView, PlannerViewToggleProps } from "./types.js";

export const PlannerViewToggle = ({ view, date, wide }: PlannerViewToggleProps) => {
  const navigate = useNavigate();
  const open = (next: PlannerView) => {
    if (next !== view) {
      navigate(`${next === "plan" ? PLANNER_PATH : NUTRITION_PATH}?date=${date}`);
    }
  };

  return (
    <div style={plannerViewToggleStyle(wide)}>
      <SegmentedControl
        labelTextId="food.nutrition.viewLabel"
        size={wide ? "default" : "tall"}
        value={view}
        onChange={open}
        options={[
          { value: "plan", labelTextId: "food.nutrition.plan" },
          { value: "nutrition", labelTextId: "food.nutrition.nutrition" },
        ]}
      />
    </div>
  );
};
