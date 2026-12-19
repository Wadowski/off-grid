// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import { toShareErrorTextId as toSharedShareErrorTextId } from "../../shares/to-share-error-text-id.js";
import { NOTE_SHARE_ERROR_TEXT_IDS } from "./constants.js";

export const toShareErrorTextId = (error: unknown, fallback: ParseKeys): ParseKeys =>
  toSharedShareErrorTextId(error, NOTE_SHARE_ERROR_TEXT_IDS, fallback);
