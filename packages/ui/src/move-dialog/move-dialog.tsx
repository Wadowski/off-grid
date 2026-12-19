// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button } from "../button/button.js";
import { Dialog } from "../dialog/dialog.js";
import { Text } from "../text/text.js";
import { MoveTargetGroup } from "./components/move-target-group/move-target-group.js";
import {
  moveDialogFooterStyle,
  moveDialogNoticeStyle,
  moveDialogShellStyle,
  moveDialogStyle,
} from "./styles.js";
import type { MoveDialogProps } from "./types.js";

export const MoveDialog = ({
  labels,
  testIds,
  headingId,
  titleValue,
  narrow,
  dismissOnBackdropClick,
  sections,
  selection,
  showCrossOwnerNotice,
  canSubmit,
  onSelect,
  onCancel,
  onSubmit,
}: MoveDialogProps) => (
  <Dialog
    labelledBy={headingId}
    onClose={onCancel}
    placement="sheet"
    style={moveDialogStyle(narrow)}
    testId={testIds.dialog}
    dismissOnBackdropClick={dismissOnBackdropClick}
  >
    <div style={moveDialogShellStyle}>
      <div id={headingId}>
        <Text variant="subheading" textId={labels.title} values={{ title: titleValue }} />
      </div>
      <Text variant="caption" textId={labels.hint} />
      {sections.map((section) => (
        <MoveTargetGroup
          key={section.key}
          labels={labels}
          section={section}
          selectedFolderId={selection?.key === section.key ? selection.folderId : undefined}
          onSelect={(folderId) => onSelect(section.key, folderId)}
        />
      ))}
      {showCrossOwnerNotice ? (
        <div style={moveDialogNoticeStyle}>
          <Text variant="caption" textId={labels.crossOwnerNotice} />
        </div>
      ) : null}
      <div style={moveDialogFooterStyle}>
        <Button variant="ghost" onClick={onCancel} data-testid={testIds.cancel}>
          <Text variant="action" textId={labels.cancel} />
        </Button>
        <Button
          variant="primary"
          disabled={!canSubmit}
          onClick={onSubmit}
          data-testid={testIds.submit}
        >
          <Text variant="action" textId={labels.submit} />
        </Button>
      </div>
    </div>
  </Dialog>
);
