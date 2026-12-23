// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { isCoverMediaType } from "../../domain/shared-covers/is-cover-media-type.js";
import { insertSharedCover } from "../../infrastructure/shared-covers/insert-shared-cover.js";
import type { SharedCoverAnnouncement } from "../../types.js";
import { resolveContentTarget } from "../files/resolve-content-target.js";
import { readAsUser } from "../read-as-user.js";

export const recordSharedCover = (
  db: ModuleDatabase,
  announcement: SharedCoverAnnouncement,
): Promise<void> =>
  readAsUser(db, announcement.userId, async (tx) => {
    const target = await resolveContentTarget(tx, announcement.fileId, null);
    if (target.outcome !== "found" || !isCoverMediaType(target.value.version.mimeType)) {
      return;
    }
    await insertSharedCover(tx, { ...announcement, versionId: target.value.version.versionId });
  });
