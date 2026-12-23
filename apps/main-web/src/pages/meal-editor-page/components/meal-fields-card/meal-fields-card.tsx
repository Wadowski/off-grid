// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Card, Text, Textarea, TextField } from "@offgrid/ui";
import { MealCardHeading } from "../../../../layouts/meal-card-heading/meal-card-heading.js";
import type { MealFieldsCardProps } from "../../types.js";
import { MealCoverField } from "../meal-cover-field/meal-cover-field.js";
import { servingsFieldStyle } from "./styles.js";

export const MealFieldsCard = ({ draft, disabled, onChange }: MealFieldsCardProps) => (
  <Card variant="outlined" labelledBy="meal-details-fields-heading" testId="meal-fields-card">
    <MealCardHeading id="meal-details-fields-heading" textId="food.mealEditor.detailsHeading" />
    {disabled ? null : (
      <MealCoverField
        coverFileId={draft.coverFileId}
        onChange={(coverFileId) => onChange({ coverFileId })}
      />
    )}
    <TextField
      label={<Text variant="label" textId="food.mealEditor.title" />}
      value={draft.title}
      disabled={disabled}
      onChange={(event) => onChange({ title: event.target.value })}
      data-testid="meal-editor-title"
    />
    <Textarea
      label={<Text variant="label" textId="food.mealEditor.description" />}
      rows={3}
      value={draft.description}
      disabled={disabled}
      onChange={(event) => onChange({ description: event.target.value })}
      data-testid="meal-editor-description"
    />
    <div style={servingsFieldStyle}>
      <TextField
        label={<Text variant="label" textId="food.mealEditor.servings" />}
        type="number"
        value={draft.servings}
        disabled={disabled}
        onChange={(event) => onChange({ servings: event.target.value })}
        data-testid="meal-editor-servings"
      />
    </div>
  </Card>
);
