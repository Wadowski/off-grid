// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ZodError } from "zod";

export const isLinkPairRefusal = (error: ZodError): boolean =>
  error.issues.some((issue) => issue.code === "custom");
