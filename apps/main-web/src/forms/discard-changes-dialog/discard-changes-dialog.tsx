// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Dialog, Text } from "@offgrid/ui";
import { useIsNarrow } from "../../media/use-is-narrow.js";
import {
  discardDialogFooterStyle,
  discardDialogShellStyle,
  discardDialogStyle,
  discardDialogTextStyle,
} from "./styles.js";
import type { DiscardChangesDialogProps } from "./types.js";

export const DiscardChangesDialog = ({ onKeepEditing, onDiscard }: DiscardChangesDialogProps) => {
  const narrow = useIsNarrow();
  return (
    <Dialog
      style={discardDialogStyle(narrow)}
      placement="sheet"
      labelledBy="discard-changes-heading"
      onClose={onKeepEditing}
      onDismissRequest={onKeepEditing}
      testId="discard-changes-dialog"
    >
      <div style={discardDialogShellStyle}>
        <div style={discardDialogTextStyle}>
          <div id="discard-changes-heading">
            <Text variant="subheading" textId="common.discard.heading" />
          </div>
          <Text variant="body" textId="common.discard.body" />
        </div>
        <div style={discardDialogFooterStyle}>
          <Button
            type="button"
            variant="ghost"
            autoFocus
            onClick={onKeepEditing}
            data-testid="discard-changes-keep-editing"
          >
            <Text variant="action" textId="common.discard.keepEditing" />
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={onDiscard}
            data-testid="discard-changes-confirm"
          >
            <Text variant="action" textId="common.discard.confirm" />
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
