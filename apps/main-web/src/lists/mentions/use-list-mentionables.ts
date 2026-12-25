// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webListsClient } from "../../api/web-api-client.js";
import { useMentionables } from "../../mentions/use-mentionables.js";

export const useListMentionables = (listId: string) =>
  useMentionables(async () => (await webListsClient.listListMentionables(listId)).users, listId);
