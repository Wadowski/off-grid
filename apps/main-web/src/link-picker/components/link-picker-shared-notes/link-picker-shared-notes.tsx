// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { LinkPickerNoteRow } from "../link-picker-note-list/components/link-picker-note-row/link-picker-note-row.js";
import { linkPickerSharedGroupStyle } from "./styles.js";
import type { LinkPickerSharedNotesProps } from "./types.js";

export const LinkPickerSharedNotes = ({
  groups,
  disabled,
  onChoose,
}: LinkPickerSharedNotesProps) => (
  <>
    <Text variant="caption" textId="linkPicker.section.shared" />
    {groups.map((group) => (
      <div key={group.sharedByUserId} style={linkPickerSharedGroupStyle}>
        <Text
          variant="caption"
          textId="linkPicker.sharedBy"
          values={{ name: group.sharedByDisplayName }}
        />
        {group.rows.map((row) => (
          <LinkPickerNoteRow
            key={row.id}
            row={row}
            captionTextId="linkPicker.canEdit"
            disabled={disabled}
            onChoose={() => onChoose(row.id, row.title)}
          />
        ))}
      </div>
    ))}
  </>
);
