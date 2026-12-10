// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { NOTE_CONFLICT_CODE, NOTE_CONFLICT_STATUS } from "../constants.js";

export const isVersionConflict = (error: unknown): boolean =>
  error instanceof ApiError &&
  error.status === NOTE_CONFLICT_STATUS &&
  error.code === NOTE_CONFLICT_CODE;
