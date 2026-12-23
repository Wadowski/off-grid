// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Card, MealStepRow } from "@offgrid/ui";
import { MealCardHeading } from "../../../../layouts/meal-card-heading/meal-card-heading.js";
import { mealStepsListStyle } from "./styles.js";
import type { MealStepsCardProps } from "./types.js";

export const MealStepsCard = ({ steps }: MealStepsCardProps) => (
  <Card variant="outlined" labelledBy="meal-steps-heading" testId="meal-steps-card">
    <MealCardHeading id="meal-steps-heading" textId="food.mealDetails.stepsHeading" />
    <ol style={mealStepsListStyle}>
      {steps.map((step, index) => (
        <MealStepRow
          key={`${index}-${step.instruction}`}
          number={index + 1}
          instruction={step.instruction}
          prep={step.prep}
        />
      ))}
    </ol>
  </Card>
);
