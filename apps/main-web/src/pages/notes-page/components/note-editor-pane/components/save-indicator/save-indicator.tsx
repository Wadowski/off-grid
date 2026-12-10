// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text, cssVar } from "@offgrid/ui";
import { toSaveIndicatorTextId } from "../../../../../../notes/editor/to-save-indicator-text-id.js";
import { saveIndicatorStyle } from "./styles.js";
import type { SaveIndicatorProps } from "./types.js";

export const SaveIndicator = ({ status, onRetry }: SaveIndicatorProps) => {
  if (status === "conflict") {
    return null;
  }
  return (
    <div
      role="status"
      aria-live="polite"
      style={saveIndicatorStyle}
      data-testid="note-save-indicator"
      data-status={status}
    >
      {status === "saved" ? (
        <MaterialIcon name="check" size="16px" color={cssVar("color-muted")} />
      ) : null}
      <Text variant="caption" textId={toSaveIndicatorTextId(status)} />
      {status === "failed" ? (
        <Button
          type="button"
          variant="ghost"
          size="small"
          onClick={onRetry}
          data-testid="note-save-retry"
        >
          <Text variant="action" textId="notes.editor.retry" />
        </Button>
      ) : null}
    </div>
  );
};
