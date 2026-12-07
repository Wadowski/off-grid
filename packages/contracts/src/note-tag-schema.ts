// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { NOTE_TAG_MAX_LENGTH } from "./constants.js";

export const noteTagSchema = z
  .string()
  .min(1)
  .max(NOTE_TAG_MAX_LENGTH)
  .regex(/^[\p{L}\p{N}_-]+$/u)
  .refine((tag) => tag === tag.toLowerCase(), "A tag must be lowercase.");
