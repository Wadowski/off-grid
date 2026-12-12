// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Dialog, MaterialIcon, Text } from "@offgrid/ui";
import { useRef } from "react";
import { LINK_PICKER_TITLE_TEXT_IDS } from "../../../../../../../../../../link-picker/constants.js";
import { NOTE_LINK_CHOOSER_HEADING_ID } from "./constants.js";
import { noteLinkChooserActionsStyle, noteLinkChooserDialogStyle } from "./styles.js";
import type { NoteLinkChooserProps } from "./types.js";

export const NoteLinkChooser = ({ onChoose, onCancel }: NoteLinkChooserProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <Dialog
      dialogRef={dialogRef}
      labelledBy={NOTE_LINK_CHOOSER_HEADING_ID}
      placement="sheet"
      dismissOnBackdropClick
      style={noteLinkChooserDialogStyle}
      onClose={onCancel}
      testId="note-link-chooser"
    >
      <h2 id={NOTE_LINK_CHOOSER_HEADING_ID}>
        <Text variant="subheading" textId="notes.links.add" />
      </h2>
      <div style={noteLinkChooserActionsStyle}>
        <Button
          type="button"
          variant="secondary"
          fullWidth
          data-testid="note-link-choose-file"
          onClick={() => onChoose("file")}
        >
          <MaterialIcon name="description" size="20px" color="currentColor" />
          <Text variant="action" textId={LINK_PICKER_TITLE_TEXT_IDS.file} />
        </Button>
        <Button
          type="button"
          variant="secondary"
          fullWidth
          data-testid="note-link-choose-event"
          onClick={() => onChoose("calendar-event")}
        >
          <MaterialIcon name="event" size="20px" color="currentColor" />
          <Text variant="action" textId={LINK_PICKER_TITLE_TEXT_IDS["calendar-event"]} />
        </Button>
        <Button
          type="button"
          variant="ghost"
          fullWidth
          data-testid="note-link-chooser-cancel"
          onClick={onCancel}
        >
          <Text variant="action" textId="linkPicker.cancel" />
        </Button>
      </div>
    </Dialog>
  );
};
