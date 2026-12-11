// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, cssVar, MaterialIcon, Text } from "@offgrid/ui";
import { LINK_PICKER_ROW_ICON_SIZE } from "../../../../constants.js";
import {
  linkPickerNoteRowContentStyle,
  linkPickerNoteRowTextStyle,
  linkPickerNoteRowTrailingStyle,
  linkPickerNoteRowUnavailableStyle,
} from "./styles.js";
import type { LinkPickerNoteRowProps } from "./types.js";

export const LinkPickerNoteRow = ({ row, disabled, onChoose }: LinkPickerNoteRowProps) => {
  const unavailable = row.linked || disabled;

  return (
    <Button
      type="button"
      variant="ghost"
      align="start"
      fullWidth
      aria-disabled={unavailable}
      data-testid={`link-picker-row-${row.id}`}
      data-linked={row.linked}
      onClick={() => {
        if (!unavailable) {
          onChoose();
        }
      }}
    >
      <span
        style={{
          ...linkPickerNoteRowContentStyle,
          ...(unavailable ? linkPickerNoteRowUnavailableStyle : {}),
        }}
      >
        <MaterialIcon
          name="sticky_note_2"
          size={LINK_PICKER_ROW_ICON_SIZE}
          color={cssVar("app-notes-to")}
        />
        <span style={linkPickerNoteRowTextStyle}>
          {row.title === "" ? (
            <Text variant="body" textId="linkPicker.untitled" />
          ) : (
            <Text variant="body" value={row.title} />
          )}
          <Text
            variant="caption"
            textId={
              row.ownerKind === "personal" ? "linkPicker.owner.personal" : "linkPicker.owner.family"
            }
          />
        </span>
        {row.linked ? (
          <span style={linkPickerNoteRowTrailingStyle}>
            <Text variant="status" textId="linkPicker.alreadyLinked" />
          </span>
        ) : null}
      </span>
    </Button>
  );
};
