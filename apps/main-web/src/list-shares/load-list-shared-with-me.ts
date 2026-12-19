// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webListsClient } from "../api/web-api-client.js";

export const loadListSharedWithMe = async () => {
  const response = await webListsClient.listSharedWithMeLists();
  return response.groups;
};
