// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { LinkPickerEventList } from "../link-picker-event-list/link-picker-event-list.js";
import { LinkPickerFileList } from "../link-picker-file-list/link-picker-file-list.js";
import { LinkPickerNoteList } from "../link-picker-note-list/link-picker-note-list.js";
import type { LinkPickerSourceSwitchProps } from "./types.js";

export const LinkPickerSource = ({ targetType, ...sourceProps }: LinkPickerSourceSwitchProps) => {
  if (targetType === "calendar-event") {
    return <LinkPickerEventList {...sourceProps} />;
  }
  if (targetType === "file") {
    return <LinkPickerFileList {...sourceProps} />;
  }
  return <LinkPickerNoteList {...sourceProps} />;
};
