// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon } from "../material-icon/material-icon.js";
import { Text } from "../text/text.js";
import { VisuallyHidden } from "../visually-hidden/visually-hidden.js";
import {
  mealStepBodyStyle,
  mealStepNumberStyle,
  mealStepPrepStyle,
  mealStepRowStyle,
} from "./styles.js";
import type { MealStepRowProps } from "./types.js";

export const MealStepRow = ({ number, instruction, prep }: MealStepRowProps) => (
  <li style={mealStepRowStyle}>
    <span aria-hidden="true" style={mealStepNumberStyle}>
      {number}
    </span>
    <div style={mealStepBodyStyle}>
      <VisuallyHidden>
        <Text variant="label" textId="food.mealStepRow.stepLabel" values={{ number }} />
      </VisuallyHidden>
      <Text variant="body" value={instruction} />
      {prep === undefined ? null : (
        <span style={mealStepPrepStyle}>
          <MaterialIcon name="schedule" size="0.875rem" color="currentColor" />
          <Text
            variant="caption"
            textId="food.mealStepRow.prep"
            values={{ label: prep.prepLabel, hours: prep.leadTimeHours }}
          />
        </span>
      )}
    </div>
  </li>
);
