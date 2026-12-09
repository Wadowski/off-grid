// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { Link } from "react-router-dom";
import { toSharedNotePath } from "../../../../../../notes/to-shared-note-path.js";
import { sharedNoteLinkStyle } from "./styles.js";
import type { SharedNoteLinkProps } from "./types.js";

export const SharedNoteLink = ({ sharerId, note, selected }: SharedNoteLinkProps) => (
  <Link
    to={toSharedNotePath(sharerId, note.id)}
    style={sharedNoteLinkStyle(selected)}
    aria-current={selected ? "page" : undefined}
    data-testid="rail-shared-note"
  >
    <Text variant="caption" element="span" value={note.title} />
  </Link>
);
