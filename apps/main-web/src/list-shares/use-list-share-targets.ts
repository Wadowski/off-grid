// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ShareTargetsState } from "@offgrid/ui";
import { useShareTargetSearch } from "../shares/use-share-target-search.js";
import { LIST_SHARE_SEARCH_DEBOUNCE_MS } from "./constants.js";
import { LIST_SHARE_TARGET_LOADER } from "./list-share-target-loader.js";

export const useListShareTargets = (
  familyId: string | undefined,
  excludedUserIds: readonly string[],
): ShareTargetsState =>
  useShareTargetSearch(
    LIST_SHARE_TARGET_LOADER,
    familyId,
    excludedUserIds,
    LIST_SHARE_SEARCH_DEBOUNCE_MS,
  );
