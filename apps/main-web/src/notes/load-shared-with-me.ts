// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webNotesClient } from "../api/web-api-client.js";

export const loadSharedWithMe = async () => {
  const response = await webNotesClient.listSharedWithMe();
  return response.groups;
};
