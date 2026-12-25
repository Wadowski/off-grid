// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ShareErrorTextIds } from "../shares/types.js";

export const LIST_SHARE_ERROR_TEXT_IDS: ShareErrorTextIds = {
  refused: "lists.share.targetRefused",
  forbidden: "lists.share.forbidden",
  notFound: "lists.share.notFound",
  saveFailed: "lists.share.saveFailed",
};

export const LIST_SHARE_SEARCH_DEBOUNCE_MS = 300;
