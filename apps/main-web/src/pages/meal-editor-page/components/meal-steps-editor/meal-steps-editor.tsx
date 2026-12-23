// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Card, MaterialIcon, Text } from "@offgrid/ui";
import { useRef } from "react";
import { MealCardHeading } from "../../../../layouts/meal-card-heading/meal-card-heading.js";
import type { MealStepsEditorProps } from "../../types.js";
import { EditorStep } from "../editor-step/editor-step.js";
import { addStepStyle, editorStepsStyle } from "./styles.js";

export const MealStepsEditor = ({ steps, owned, onChange }: MealStepsEditorProps) => {
  const addRef = useRef<HTMLButtonElement>(null);

  return (
    <Card variant="outlined" labelledBy="meal-editor-steps-heading">
      <MealCardHeading id="meal-editor-steps-heading" textId="food.mealEditor.steps" />
      <ol style={editorStepsStyle}>
        {steps.map((step, index) => (
          <EditorStep
            key={index}
            number={index + 1}
            step={step}
            owned={owned}
            onChange={(changed) =>
              onChange({ steps: steps.map((item, at) => (at === index ? changed : item)) })
            }
            onRemove={() => {
              onChange({ steps: steps.filter((_, at) => at !== index) });
              addRef.current?.focus();
            }}
          />
        ))}
      </ol>
      {owned ? (
        <div style={addStepStyle}>
          <Button
            ref={addRef}
            variant="secondary"
            onClick={() => onChange({ steps: [...steps, { instruction: "" }] })}
            data-testid="meal-editor-add-step"
          >
            <MaterialIcon name="add" size="1.125rem" color="currentColor" />
            <Text variant="label" textId="food.mealEditor.addStep" />
          </Button>
        </div>
      ) : null}
    </Card>
  );
};
