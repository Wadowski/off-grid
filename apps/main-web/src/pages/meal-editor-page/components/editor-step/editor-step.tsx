// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Checkbox, MaterialIcon, Text, Textarea } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import type { EditorStepProps } from "../../types.js";
import { EarlyPrepFields } from "./components/early-prep-fields/early-prep-fields.js";
import { editorStepHeaderStyle, editorStepNameStyle, editorStepStyle } from "./styles.js";

export const EditorStep = ({ number, step, owned, onChange, onRemove }: EditorStepProps) => {
  const { t } = useTranslation();

  return (
    <li style={editorStepStyle} data-testid={`meal-editor-step-${number}`}>
      <div style={editorStepHeaderStyle}>
        <Text
          variant="label"
          style={editorStepNameStyle}
          textId="food.mealStepRow.stepLabel"
          values={{ number }}
        />
        {owned ? (
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("food.mealEditor.removeStep", { number })}
            onClick={onRemove}
            data-testid={`meal-editor-remove-step-${number}`}
          >
            <MaterialIcon name="close" size="1.25rem" color="currentColor" />
          </Button>
        ) : null}
      </div>
      <Textarea
        label={<Text variant="label" textId="food.mealStepRow.stepLabel" values={{ number }} />}
        hideLabel
        rows={2}
        value={step.instruction}
        disabled={!owned}
        onChange={(event) => onChange({ ...step, instruction: event.target.value })}
        data-testid={`meal-editor-step-instruction-${number}`}
      />
      {owned ? (
        <Checkbox
          variant="switch"
          labelClassName="og-switch-row"
          label={<Text variant="label" textId="food.mealEditor.needsEarlyPrep" />}
          checked={step.prep !== undefined}
          onChange={(event) =>
            onChange({
              ...step,
              prep: event.target.checked ? { leadTimeHours: 1, prepLabel: "" } : undefined,
            })
          }
          data-testid={`meal-editor-early-prep-${number}`}
        />
      ) : null}
      {step.prep === undefined ? null : (
        <EarlyPrepFields number={number} step={step} disabled={!owned} onChange={onChange} />
      )}
    </li>
  );
};
