// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { writeLocalStorageJson } from "../local-storage/write-local-storage-json.js";
import { LISTS_LIST_SORT_PREFERENCE_KEY } from "./constants.js";
import type { ListsSortValue } from "./types.js";

export const writeListsSortPreference = (sort: ListsSortValue): void =>
  writeLocalStorageJson(LISTS_LIST_SORT_PREFERENCE_KEY, { sort });
