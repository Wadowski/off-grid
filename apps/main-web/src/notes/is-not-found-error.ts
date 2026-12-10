// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";

export const isNotFoundError = (error: unknown): boolean =>
  error instanceof ApiError && error.status === 404;
