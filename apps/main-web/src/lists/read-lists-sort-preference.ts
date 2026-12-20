// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { readLocalStorageJson } from "../local-storage/read-local-storage-json.js";
import { DEFAULT_LISTS_LIST_SORT, LISTS_LIST_SORT_PREFERENCE_KEY } from "./constants.js";
import { listsSortPreferenceSchema } from "./lists-sort-preference-schema.js";
import type { ListsSortValue } from "./types.js";

export const readListsSortPreference = (): ListsSortValue =>
  readLocalStorageJson(LISTS_LIST_SORT_PREFERENCE_KEY, listsSortPreferenceSchema)?.sort ??
  DEFAULT_LISTS_LIST_SORT;
