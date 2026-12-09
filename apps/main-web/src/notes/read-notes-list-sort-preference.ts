// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { readLocalStorageJson } from "../local-storage/read-local-storage-json.js";
import { DEFAULT_NOTES_LIST_SORT, NOTES_LIST_SORT_PREFERENCE_KEY } from "./constants.js";
import { notesListSortPreferenceSchema } from "./notes-list-sort-preference-schema.js";
import type { NotesListSortValue } from "./types.js";

export const readNotesListSortPreference = (): NotesListSortValue =>
  readLocalStorageJson(NOTES_LIST_SORT_PREFERENCE_KEY, notesListSortPreferenceSchema)?.sort ??
  DEFAULT_NOTES_LIST_SORT;
