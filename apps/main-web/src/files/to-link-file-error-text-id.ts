// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { LINK_UNAVAILABLE_STATUSES } from "./constants.js";
import type { LinkFileErrorTextId } from "./types.js";

export const toLinkFileErrorTextId = (error: unknown): LinkFileErrorTextId =>
  error instanceof ApiError && LINK_UNAVAILABLE_STATUSES.includes(error.status)
    ? "calendar.eventDetails.links.filePicker.errors.notFound"
    : "calendar.eventDetails.links.filePicker.errors.failed";
