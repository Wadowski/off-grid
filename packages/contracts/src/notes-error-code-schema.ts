// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

export const notesErrorCodeSchema = z.enum([
  "NOT_FOUND",
  "VALIDATION_FAILED",
  "UNAUTHENTICATED",
  "FORBIDDEN",
  "VERSION_CONFLICT",
  "NAME_TAKEN",
  "INVALID_MOVE",
  "NOT_TRASHED",
]);
