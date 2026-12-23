// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Tag } from "../tag/tag.js";
import { Text } from "../text/text.js";
import type { MealStepPrep, MealStepRowProps } from "./types.js";

const StepPrepCallout = ({ prep }: { readonly prep: MealStepPrep }) => (
  <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
    <Tag tone="accent">
      <Text variant="label" textId="food.mealStepRow.earlyPrep" />
    </Tag>
    <Text variant="caption" value={prep.prepLabel} />
    <Text
      variant="caption"
      textId="food.mealStepRow.leadTime"
      values={{ hours: prep.leadTimeHours }}
    />
  </div>
);

export const MealStepRow = ({ number, instruction, prep }: MealStepRowProps) => (
  <li style={{ display: "grid", gap: "8px" }}>
    <Text variant="label" textId="food.mealStepRow.stepLabel" values={{ number }} />
    <Text variant="body" value={instruction} />
    {prep === undefined ? null : <StepPrepCallout prep={prep} />}
  </li>
);
