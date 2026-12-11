// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  LinkPickerSearchLabelTextId,
  LinkPickerTargetType,
  LinkPickerTitleTextId,
} from "./types.js";

export const LINK_PICKER_HEADING_ID = "link-picker-heading";

export const LINK_PICKER_SKELETON_ROWS = 4;

export const LINK_PICKER_ROW_ICON_SIZE = "20px";

export const LINK_PICKER_TITLE_TEXT_IDS: Readonly<
  Record<LinkPickerTargetType, LinkPickerTitleTextId>
> = {
  "calendar-event": "linkPicker.title.calendar-event",
  file: "linkPicker.title.file",
  note: "linkPicker.title.note",
};

export const LINK_PICKER_SEARCH_LABEL_TEXT_IDS: Readonly<
  Record<LinkPickerTargetType, LinkPickerSearchLabelTextId>
> = {
  "calendar-event": "linkPicker.searchLabel.calendar-event",
  file: "linkPicker.searchLabel.file",
  note: "linkPicker.searchLabel.note",
};
