// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTE_TITLE_MAX_LENGTH } from "@offgrid/contracts";

export const toCopyTitle = (
  title: string,
  formatCopyTitle: (title: string) => string,
  untitledCopyTitle: string,
): string => {
  const trimmed = title.trim();
  if (trimmed === "") {
    return untitledCopyTitle;
  }
  const roomForTitle = NOTE_TITLE_MAX_LENGTH - formatCopyTitle("").length;
  return formatCopyTitle(trimmed.slice(0, roomForTitle));
};
