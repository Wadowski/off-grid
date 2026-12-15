// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkPickerPick } from "../../link-picker/types.js";
import { attemptPendingLink } from "./attempt-pending-link.js";
import { LINK_CREATE_RETRY_DELAYS_MS } from "./constants.js";
import { wait } from "./wait.js";

export const createPendingLink = async (
  eventId: string,
  pick: LinkPickerPick,
): Promise<boolean> => {
  if (await attemptPendingLink(eventId, pick)) {
    return true;
  }
  for (const delayMs of LINK_CREATE_RETRY_DELAYS_MS) {
    await wait(delayMs);
    if (await attemptPendingLink(eventId, pick)) {
      return true;
    }
  }
  return false;
};
