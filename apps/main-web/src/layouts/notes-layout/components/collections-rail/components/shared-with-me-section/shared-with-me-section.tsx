// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SharedWithMeSection as SharedWithMeSectionView } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { SHARED_OWNER } from "../../../../../../notes/constants.js";
import { toSharedNoteCount } from "../../../../../../notes/to-shared-note-count.js";
import { SharedNoteLink } from "../shared-note-link/shared-note-link.js";
import { NOTE_SHARED_WITH_ME_TEST_IDS } from "./constants.js";
import type { SharedWithMeSectionProps } from "./types.js";

export const SharedWithMeSection = ({ shared, selection }: SharedWithMeSectionProps) => {
  const { t } = useTranslation();
  const groups = shared.groups.map((group) => ({
    sharedByUserId: group.sharedByUserId,
    sharedByDisplayName: group.sharedByDisplayName,
    items: group.notes,
  }));
  return (
    <SharedWithMeSectionView
      labels={{
        heading: "notes.rail.sharedWithMe",
        countTextId: "notes.shared.count",
        loadFailed: "notes.shared.loadFailed",
        emptyTitle: "notes.empty.shared.title",
        emptyHint: "notes.empty.shared.body",
        groupLabel: (name) => t("notes.shared.groupLabel", { name }),
      }}
      testIds={NOTE_SHARED_WITH_ME_TEST_IDS}
      status={shared.status}
      groups={groups}
      count={toSharedNoteCount(shared.groups)}
      onRetry={() => void shared.retry()}
      renderItem={(sharerId, note) => (
        <SharedNoteLink
          sharerId={sharerId}
          note={note}
          selected={
            selection.owner === SHARED_OWNER &&
            selection.folder === sharerId &&
            selection.noteId === note.id
          }
        />
      )}
    />
  );
};
