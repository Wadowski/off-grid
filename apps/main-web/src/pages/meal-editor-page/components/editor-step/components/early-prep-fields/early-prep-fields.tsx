// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text, TextField } from "@offgrid/ui";
import type { EarlyPrepFieldsProps } from "../../../../types.js";
import { earlyPrepFieldsStyle } from "../../styles.js";

export const EarlyPrepFields = ({ number, step, disabled, onChange }: EarlyPrepFieldsProps) => {
  const prep = step.prep ?? { leadTimeHours: 1, prepLabel: "" };

  return (
    <div style={earlyPrepFieldsStyle}>
      <TextField
        label={<Text variant="label" textId="food.mealEditor.leadTimeHours" />}
        type="number"
        value={String(prep.leadTimeHours)}
        disabled={disabled}
        onChange={(event) =>
          onChange({ ...step, prep: { ...prep, leadTimeHours: Number(event.target.value) } })
        }
        data-testid={`meal-editor-lead-time-${number}`}
      />
      <TextField
        label={<Text variant="label" textId="food.mealEditor.prepLabel" />}
        value={prep.prepLabel}
        disabled={disabled}
        onChange={(event) =>
          onChange({ ...step, prep: { ...prep, prepLabel: event.target.value } })
        }
        data-testid={`meal-editor-prep-label-${number}`}
      />
    </div>
  );
};
