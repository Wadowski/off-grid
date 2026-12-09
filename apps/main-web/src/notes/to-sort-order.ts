import { NOTES_LIST_SORT_ORDERS } from "./constants.js";
import type { NotesListSortValue } from "./types.js";

export const toSortOrder = (sort: NotesListSortValue) => NOTES_LIST_SORT_ORDERS[sort];
