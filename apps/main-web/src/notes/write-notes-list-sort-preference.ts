// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { writeLocalStorageJson } from "../local-storage/write-local-storage-json.js";
import { NOTES_LIST_SORT_PREFERENCE_KEY } from "./constants.js";
import type { NotesListSortValue } from "./types.js";

export const writeNotesListSortPreference = (sort: NotesListSortValue): void =>
  writeLocalStorageJson(NOTES_LIST_SORT_PREFERENCE_KEY, { sort });
