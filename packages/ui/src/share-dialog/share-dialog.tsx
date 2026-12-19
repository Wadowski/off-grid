// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button } from "../button/button.js";
import { cssVar } from "../css-var.js";
import { Dialog } from "../dialog/dialog.js";
import { MaterialIcon } from "../material-icon/material-icon.js";
import { Text } from "../text/text.js";
import { ShareAddSection } from "./components/share-add-section/share-add-section.js";
import { ShareList } from "./components/share-list/share-list.js";
import { ShareOwnerLine } from "./components/share-owner-line/share-owner-line.js";
import {
  shareDialogErrorStyle,
  shareDialogHeaderStyle,
  shareDialogShellStyle,
  shareDialogStyle,
} from "./styles.js";
import type { ShareDialogProps } from "./types.js";

const HEADING_ID = "share-dialog-heading";

export const ShareDialog = ({
  labels,
  testId,
  narrow,
  dialogRef,
  isFamily,
  ownerLabel,
  search,
  sharing,
  onClose,
  onDismissRequest,
  onCloseButtonClick,
}: ShareDialogProps) => (
  <Dialog
    dialogRef={dialogRef}
    labelledBy={HEADING_ID}
    placement={narrow ? "sheet" : "center"}
    style={shareDialogStyle(narrow)}
    onClose={onClose}
    onDismissRequest={onDismissRequest}
    testId={testId}
  >
    <div style={shareDialogShellStyle}>
      <div style={shareDialogHeaderStyle}>
        <div id={HEADING_ID}>
          <Text variant="subheading" textId={labels.title} />
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          ariaLabelTextId={labels.close}
          onClick={onCloseButtonClick}
        >
          <MaterialIcon name="close" size="20px" color={cssVar("color-muted")} />
        </Button>
      </div>
      <ShareOwnerLine labels={labels} isFamily={isFamily} ownerLabel={ownerLabel} />
      <ShareAddSection labels={labels} search={search} sharing={sharing} />
      <ShareList labels={labels} sharing={sharing} />
      {sharing.actionErrorTextId === null ? null : (
        <div role="alert" style={shareDialogErrorStyle}>
          <Text variant="error" textId={sharing.actionErrorTextId} />
        </div>
      )}
    </div>
  </Dialog>
);
