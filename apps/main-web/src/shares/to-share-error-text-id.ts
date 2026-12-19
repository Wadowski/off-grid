// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import type { ParseKeys } from "i18next";
import { isNotFoundError } from "../notes/is-not-found-error.js";
import { SHARE_FORBIDDEN_STATUS, SHARE_REFUSED_STATUS } from "./constants.js";
import type { ShareErrorTextIds } from "./types.js";

export const toShareErrorTextId = (
  error: unknown,
  ids: ShareErrorTextIds,
  fallback: ParseKeys,
): ParseKeys => {
  if (!(error instanceof ApiError)) {
    return fallback;
  }
  if (error.status === SHARE_REFUSED_STATUS) {
    return ids.refused;
  }
  if (error.status === SHARE_FORBIDDEN_STATUS) {
    return ids.forbidden;
  }
  if (isNotFoundError(error)) {
    return ids.notFound;
  }
  return fallback;
};
