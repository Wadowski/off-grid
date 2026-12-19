// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListPaneSkeleton } from "@offgrid/ui";
import { NOTES_LIST_SKELETON_COUNT } from "../../../../../../notes/constants.js";

export const NotesListSkeleton = () => (
  <ListPaneSkeleton testId="notes-list-skeleton" count={NOTES_LIST_SKELETON_COUNT} />
);
