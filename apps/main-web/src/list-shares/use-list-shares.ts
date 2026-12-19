// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useShares } from "../shares/use-shares.js";
import type { SharesState } from "@offgrid/ui";
import { LIST_SHARE_ERROR_TEXT_IDS } from "./constants.js";
import { LIST_SHARE_LOADERS } from "./list-share-loaders.js";

export const useListShares = (
  listId: string,
  familyId: string | undefined,
  enabled: boolean,
  onNotFound: () => void,
): SharesState =>
  useShares(listId, familyId, enabled, onNotFound, LIST_SHARE_LOADERS, LIST_SHARE_ERROR_TEXT_IDS);
