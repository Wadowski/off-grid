// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTES_LIST_SORT_ORDERS } from "./constants.js";
import type { NotesListSortValue } from "./types.js";

export const toSortOrder = (sort: NotesListSortValue) => NOTES_LIST_SORT_ORDERS[sort];
