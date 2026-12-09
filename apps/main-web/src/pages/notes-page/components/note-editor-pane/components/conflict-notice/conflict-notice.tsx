// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text, cssVar } from "@offgrid/ui";
import { conflictNoticeStyle, conflictActionsStyle, conflictTextStyle } from "./styles.js";
import type { ConflictNoticeProps } from "./types.js";

export const ConflictNotice = ({ onReload, onKeepCopy }: ConflictNoticeProps) => (
  <div role="alert" style={conflictNoticeStyle} data-testid="note-conflict-notice">
    <MaterialIcon name="sync_problem" size="20px" color={cssVar("color-danger")} />
    <div style={conflictTextStyle}>
      <Text variant="label" textId="notes.editor.conflictTitle" />
      <Text variant="caption" textId="notes.editor.conflictBody" />
    </div>
    <div style={conflictActionsStyle}>
      <Button
        type="button"
        variant="secondary"
        size="small"
        onClick={onReload}
        data-testid="conflict-reload"
      >
        <Text variant="action" textId="notes.editor.conflictReload" />
      </Button>
      <Button
        type="button"
        variant="primary"
        size="small"
        onClick={onKeepCopy}
        data-testid="conflict-keep-copy"
      >
        <Text variant="action" textId="notes.editor.conflictKeepCopy" />
      </Button>
    </div>
  </div>
);
