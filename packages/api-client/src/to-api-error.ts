// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { errorResponseSchema } from "@offgrid/contracts";
import { ApiError } from "./api-error.js";

export const toApiError = async (response: Response): Promise<ApiError> => {
  const body = await response.json().catch(() => undefined);
  const parsed = errorResponseSchema.safeParse(body);
  if (parsed.success) {
    return new ApiError(response.status, parsed.data.code, parsed.data.message, body);
  }
  return new ApiError(
    response.status,
    "UNEXPECTED_RESPONSE",
    response.statusText || "Request failed.",
  );
};
