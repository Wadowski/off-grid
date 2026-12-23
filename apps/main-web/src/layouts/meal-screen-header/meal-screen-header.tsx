// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon } from "@offgrid/ui";
import { RouteMotionLink } from "../../route-transitions/route-motion-link/route-motion-link.js";
import {
  mealScreenActionsStyle,
  mealScreenBackLinkStyle,
  mealScreenHeaderStyle,
  mealScreenSubtitleStyle,
  mealScreenTitleBlockStyle,
  mealScreenTitleRowStyle,
  mealScreenTitleStyle,
} from "./styles.js";
import type { MealScreenHeaderProps } from "./types.js";

export const MealScreenHeader = ({
  backTo,
  backLabel,
  title,
  subtitle,
  actions,
}: MealScreenHeaderProps) => (
  <header style={mealScreenHeaderStyle}>
    <RouteMotionLink
      motion="fade"
      to={backTo}
      style={mealScreenBackLinkStyle}
      data-testid="meal-screen-back"
    >
      <MaterialIcon name="chevron_left" size="1rem" color="currentColor" />
      {backLabel}
    </RouteMotionLink>
    <div style={mealScreenTitleRowStyle}>
      <div style={mealScreenTitleBlockStyle}>
        <h1 style={mealScreenTitleStyle} data-testid="meal-screen-title">
          {title}
        </h1>
        {subtitle === undefined ? null : <div style={mealScreenSubtitleStyle}>{subtitle}</div>}
      </div>
      {actions === undefined ? null : <div style={mealScreenActionsStyle}>{actions}</div>}
    </div>
  </header>
);
