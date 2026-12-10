// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { isNotFoundError } from "../is-not-found-error.js";
import { NOTE_SHARE_FORBIDDEN_STATUS, NOTE_SHARE_REFUSED_STATUS } from "./constants.js";
import type { ShareErrorTextId } from "./types.js";

export const toShareErrorTextId = (
  error: unknown,
  fallback: ShareErrorTextId,
): ShareErrorTextId => {
  if (!(error instanceof ApiError)) {
    return fallback;
  }
  if (error.status === NOTE_SHARE_REFUSED_STATUS) {
    return "notes.share.targetRefused";
  }
  if (error.status === NOTE_SHARE_FORBIDDEN_STATUS) {
    return "notes.share.forbidden";
  }
  if (isNotFoundError(error)) {
    return "notes.share.notFound";
  }
  return fallback;
};
