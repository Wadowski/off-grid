// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { Link } from "react-router-dom";
import { NOTES_DEFAULT_PATH } from "../../../../../../notes/constants.js";

export const SharedNoteNotShared = () => (
  <div data-testid="shared-note-not-shared">
    <Text variant="body" textId="notes.shared.notShared" />
    <Link to={NOTES_DEFAULT_PATH} data-testid="shared-note-back">
      <Text variant="action" textId="notes.shared.backToNotes" />
    </Link>
  </div>
);
