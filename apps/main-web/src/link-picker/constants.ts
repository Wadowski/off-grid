// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  LinkPickerSearchLabelTextId,
  LinkPickerTargetType,
  LinkPickerTypeTextId,
} from "./types.js";

export const LINK_PICKER_HEADING_ID = "link-picker-heading";

export const LINK_PICKER_SKELETON_ROWS = 4;

export const LINK_PICKER_ROW_ICON_SIZE = "20px";

export const LINK_PICKER_TARGET_TYPE_ORDER: readonly LinkPickerTargetType[] = [
  "calendar-event",
  "note",
  "file",
];

export const LINK_PICKER_TYPE_TEXT_IDS: Readonly<
  Record<LinkPickerTargetType, LinkPickerTypeTextId>
> = {
  "calendar-event": "linkPicker.type.calendar-event",
  file: "linkPicker.type.file",
  note: "linkPicker.type.note",
};

export const LINK_PICKER_NO_LINKED_IDS: ReadonlySet<string> = new Set();

export const LINK_PICKER_SEARCH_LABEL_TEXT_IDS: Readonly<
  Record<LinkPickerTargetType, LinkPickerSearchLabelTextId>
> = {
  "calendar-event": "linkPicker.searchLabel.calendar-event",
  file: "linkPicker.searchLabel.file",
  note: "linkPicker.searchLabel.note",
};
