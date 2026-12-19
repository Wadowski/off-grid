// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webNotesClient } from "../../api/web-api-client.js";
import type { ShareTargetLoader } from "../../shares/types.js";

export const NOTE_SHARE_TARGET_LOADER: ShareTargetLoader = (query, familyId) =>
  webNotesClient.listNoteShareTargets(query, familyId);
