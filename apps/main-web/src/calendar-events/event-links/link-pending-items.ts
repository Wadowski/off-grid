// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkPickerPick } from "../../link-picker/types.js";
import { createPendingLink } from "./create-pending-link.js";

export const linkPendingItems = async (
  eventId: string,
  picks: readonly LinkPickerPick[],
): Promise<readonly LinkPickerPick[]> => {
  const failed: LinkPickerPick[] = [];
  for (const pick of picks) {
    if (!(await createPendingLink(eventId, pick))) {
      failed.push(pick);
    }
  }
  return failed;
};
