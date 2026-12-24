// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, MaterialIcon, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { formatNoteTimestamp } from "../../../../../../notes/format-note-timestamp.js";
import { noteMetaLineStyle, noteMetaDotStyle } from "./styles.js";
import type { NoteMetaLineProps } from "./types.js";

export const NoteMetaLine = ({ isFamily, ownerLabel, updatedAt, trailing }: NoteMetaLineProps) => {
  const { t, i18n } = useTranslation();
  return (
    <div style={noteMetaLineStyle} data-testid="note-meta-line">
      <MaterialIcon
        name={isFamily ? "family_restroom" : "person"}
        size="16px"
        color={cssVar("color-muted")}
      />
      {isFamily ? (
        ownerLabel === null ? (
          <Text variant="caption" textId="notes.editor.ownerFamily" />
        ) : (
          <Text variant="caption" value={ownerLabel} />
        )
      ) : (
        <Text variant="caption" textId="notes.editor.ownerPersonal" />
      )}
      {updatedAt === undefined ? null : (
        <>
          <span aria-hidden="true" style={noteMetaDotStyle} />
          <Text
            variant="caption"
            textId="notes.editor.edited"
            values={{
              time: formatNoteTimestamp(
                new Date(updatedAt),
                new Date(),
                i18n.language,
                t("notes.list.yesterday"),
              ),
            }}
          />
        </>
      )}
      {trailing}
    </div>
  );
};
