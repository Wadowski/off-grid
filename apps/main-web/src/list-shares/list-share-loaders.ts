// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webListsClient } from "../api/web-api-client.js";
import type { ShareLoaders } from "../shares/types.js";

export const LIST_SHARE_LOADERS: ShareLoaders = {
  listShares: (listId, familyId) => webListsClient.listListShares(listId, familyId),
  shareResource: (listId, userId, level, familyId) =>
    webListsClient.shareList(listId, { sharedWithUserId: userId, accessType: level }, familyId),
  changeShare: (listId, userId, level, familyId) =>
    webListsClient.updateListShare(listId, userId, { accessType: level }, familyId),
  removeShare: (listId, userId, familyId) =>
    webListsClient.removeListShare(listId, userId, familyId),
};
