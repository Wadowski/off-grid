// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTES_ROUTE_ROOT, SMART_VIEW_ALL } from "./constants.js";
import type { NoteSelection } from "./types.js";

type NotesPathInput = Partial<Omit<NoteSelection, "tags">> & {
  readonly owner: string;
  readonly tags?: readonly string[];
};

const toSegment = (value: string): string => encodeURIComponent(value);

const toTagSearch = (tags: readonly string[]): string => {
  const params = new URLSearchParams();
  for (const tag of tags) {
    params.append("tag", tag);
  }
  const search = params.toString();
  return search.length === 0 ? "" : `?${search}`;
};

export const toNotesPath = ({
  owner,
  folder = SMART_VIEW_ALL,
  noteId = null,
  tags = [],
}: NotesPathInput): string => {
  const notePart = noteId === null ? "" : `/${toSegment(noteId)}`;
  return `${NOTES_ROUTE_ROOT}/${toSegment(owner)}/${toSegment(folder)}${notePart}${toTagSearch(tags)}`;
};
