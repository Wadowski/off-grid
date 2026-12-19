// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SharedItemRow } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { toShortDate } from "../../../../../../notes/to-short-date.js";
import { toSharedNotePath } from "../../../../../../notes/to-shared-note-path.js";
import { AccessLabel } from "../../../access-label/access-label.js";
import { renderMobileListLink } from "../../../../render-mobile-list-link.js";
import type { SharedNoteRowProps } from "./types.js";

export const SharedNoteRow = ({ sharerId, note }: SharedNoteRowProps) => {
  const { i18n } = useTranslation();
  return (
    <SharedItemRow
      labels={{ untitled: "notes.mobile.untitled" }}
      testId="shared-note-row"
      to={toSharedNotePath(sharerId, note.id)}
      renderLink={renderMobileListLink}
      title={note.title}
      excerpt={note.excerpt}
      dateLabel={toShortDate(note.updatedAt, i18n.language)}
      access={<AccessLabel canEdit={note.accessType === "edit"} />}
    />
  );
};
