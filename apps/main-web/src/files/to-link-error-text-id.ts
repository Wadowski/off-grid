// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { LINK_UNAVAILABLE_STATUSES } from "./constants.js";
import type { LinkErrorTextId } from "./types.js";

export const toLinkErrorTextId = (error: unknown): LinkErrorTextId =>
  error instanceof ApiError && LINK_UNAVAILABLE_STATUSES.includes(error.status)
    ? "files.links.picker.errors.notFound"
    : "files.links.picker.errors.failed";
