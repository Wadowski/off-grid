// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webRelationsClient } from "../../api/web-api-client.js";
import type { LinkPickerPick } from "../../link-picker/types.js";

export const linkPendingItems = async (
  eventId: string,
  picks: readonly LinkPickerPick[],
): Promise<readonly LinkPickerPick[]> => {
  const failed: LinkPickerPick[] = [];
  for (const pick of picks) {
    try {
      await webRelationsClient.createCrossEntityLink(
        {
          sourceType: "calendar-event",
          sourceId: eventId,
          targetType: pick.targetType,
          targetId: pick.targetId,
        },
        pick.familyId ?? undefined,
      );
    } catch {
      failed.push(pick);
    }
  }
  return failed;
};
