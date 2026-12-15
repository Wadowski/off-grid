// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { LinkAction } from "../../../../../../../../link-picker/components/link-action/link-action.js";
import { LINK_PICKER_NO_LINKED_IDS } from "../../../../../../../../link-picker/constants.js";
import { toLinkTargetTypes } from "../../../../../../../../link-picker/to-link-target-types.js";
import type { NoteLinkAction } from "../../types.js";

export const NoteLinkAdd = ({
  noteId,
  familyId,
  linkedFileIds,
  linkedEventIds,
  onLinked,
}: NoteLinkAction) => (
  <LinkAction
    testId="note-links-add"
    subject={{ type: "note", id: noteId }}
    targetTypes={toLinkTargetTypes("note")}
    familyId={familyId}
    linkedIdsByType={{
      "calendar-event": linkedEventIds,
      file: linkedFileIds,
      note: LINK_PICKER_NO_LINKED_IDS,
    }}
    onLinked={onLinked}
  />
);
