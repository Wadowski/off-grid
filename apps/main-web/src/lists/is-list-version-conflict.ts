// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { LIST_VERSION_CONFLICT_CODE, LIST_VERSION_CONFLICT_STATUS } from "./constants.js";

export const isListVersionConflict = (error: unknown): boolean =>
  error instanceof ApiError &&
  error.status === LIST_VERSION_CONFLICT_STATUS &&
  error.code === LIST_VERSION_CONFLICT_CODE;
