// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTES_SEARCH_DEBOUNCE_MS } from "../constants.js";
import { useShareTargetSearch } from "../../shares/use-share-target-search.js";
import { NOTE_SHARE_TARGET_LOADER } from "./note-share-target-loader.js";
import type { ShareTargetsState } from "./types.js";

export const useShareTargets = (
  familyId: string | undefined,
  excludedUserIds: readonly string[],
): ShareTargetsState =>
  useShareTargetSearch(
    NOTE_SHARE_TARGET_LOADER,
    familyId,
    excludedUserIds,
    NOTES_SEARCH_DEBOUNCE_MS,
  );
