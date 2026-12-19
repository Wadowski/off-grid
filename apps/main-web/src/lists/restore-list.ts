// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webListsClient } from "../api/web-api-client.js";

export const restoreList = (listId: string) => webListsClient.restoreList(listId);
