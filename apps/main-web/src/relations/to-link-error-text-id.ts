// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { LINK_FORBIDDEN_STATUS, LINK_UNAVAILABLE_STATUSES } from "./constants.js";
import type { LinkEntityErrorTextId } from "./types.js";

export const toLinkErrorTextId = (error: unknown): LinkEntityErrorTextId => {
  if (!(error instanceof ApiError)) {
    return "linkPicker.errors.failed";
  }
  if (error.status === LINK_FORBIDDEN_STATUS) {
    return "linkPicker.errors.forbidden";
  }
  return LINK_UNAVAILABLE_STATUSES.includes(error.status)
    ? "linkPicker.errors.notFound"
    : "linkPicker.errors.failed";
};
