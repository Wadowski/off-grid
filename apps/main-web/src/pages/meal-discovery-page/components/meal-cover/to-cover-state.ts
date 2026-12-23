// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ImageUrlState } from "../../../../files/types.js";

export const toCoverState = (
  fileId: string | null,
  status: ImageUrlState["status"],
): ImageUrlState["status"] => {
  if (fileId === null) {
    return "none";
  }
  return status === "none" ? "loading" : status;
};
