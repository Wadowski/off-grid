// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { SHARED_OWNER } from "../../../../../../notes/constants.js";
import { SharedNoteLink } from "../shared-note-link/shared-note-link.js";
import {
  sharerDotStyle,
  sharerGroupStyle,
  sharerHeaderStyle,
  sharerNoteListStyle,
} from "./styles.js";
import type { SharerGroupProps } from "./types.js";

export const SharerGroup = ({ group, index, selection }: SharerGroupProps) => {
  const { t } = useTranslation();
  const name = group.sharedByDisplayName;
  return (
    <div style={sharerGroupStyle} data-testid="rail-shared-sharer">
      <div style={sharerHeaderStyle}>
        <span aria-hidden="true" style={sharerDotStyle(index)} />
        <Text variant="label" element="span" value={name} />
        <Text variant="caption" element="span" value={String(group.notes.length)} />
      </div>
      <ul aria-label={t("notes.shared.groupLabel", { name })} style={sharerNoteListStyle}>
        {group.notes.map((note) => (
          <li key={note.id}>
            <SharedNoteLink
              sharerId={group.sharedByUserId}
              note={note}
              selected={
                selection.owner === SHARED_OWNER &&
                selection.folder === group.sharedByUserId &&
                selection.noteId === note.id
              }
            />
          </li>
        ))}
      </ul>
    </div>
  );
};
