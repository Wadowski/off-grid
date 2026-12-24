// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { plannerDialogActionsStyle } from "../../dialog-styles.js";
import type { DialogActionsProps } from "./types.js";

export const DialogActions = ({
  narrow,
  textId,
  disabled,
  saving,
  testIdPrefix,
  onCancel,
  onSubmit,
}: DialogActionsProps) => (
  <div style={plannerDialogActionsStyle}>
    <Button
      variant={narrow ? "secondary" : "ghost"}
      size={narrow ? "medium" : "small"}
      fullWidth={narrow}
      onClick={onCancel}
      data-testid={`${testIdPrefix}-cancel`}
    >
      <Text variant={narrow ? "action" : "link"} textId="food.planner.cancel" />
    </Button>
    <Button
      size={narrow ? "medium" : "small"}
      fullWidth={narrow}
      disabled={disabled}
      state={saving ? "loading" : "idle"}
      onClick={onSubmit}
      data-testid={`${testIdPrefix}-save`}
    >
      <Text variant="action" textId={textId} />
    </Button>
  </div>
);
