// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SegmentedControl } from "@offgrid/ui";
import { WeekArrows } from "../../../meal-planner-page/components/week-arrows/week-arrows.js";
import { MemberSwitcher } from "../member-switcher/member-switcher.js";
import { centeredArrowsStyle, controlsRowStyle, controlsStackStyle } from "./styles.js";
import type { NutritionControlsProps } from "./types.js";

export const NutritionControls = ({
  wide,
  members,
  memberId,
  period,
  from,
  to,
  onSelectMember,
  onSelectPeriod,
  onStep,
}: NutritionControlsProps) => {
  const switcher = (
    <MemberSwitcher members={members} memberId={memberId} wide={wide} onSelect={onSelectMember} />
  );
  const arrows = (
    <div style={centeredArrowsStyle}>
      <WeekArrows
        period={period}
        from={from}
        to={to}
        spread={false}
        touch={!wide}
        onStep={onStep}
      />
    </div>
  );
  const periodToggle = (
    <SegmentedControl
      labelTextId="food.nutrition.periodLabel"
      size={wide ? "default" : "tall"}
      value={period}
      onChange={onSelectPeriod}
      options={[
        { value: "day", labelTextId: "food.nutrition.day" },
        { value: "week", labelTextId: "food.nutrition.week" },
      ]}
    />
  );

  return wide ? (
    <div style={controlsRowStyle}>
      {switcher}
      {arrows}
      {periodToggle}
    </div>
  ) : (
    <div style={controlsStackStyle}>
      {switcher}
      {periodToggle}
      {arrows}
    </div>
  );
};
