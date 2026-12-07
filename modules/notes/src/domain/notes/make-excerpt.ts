// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTE_EXCERPT_MAX_LENGTH } from "@offgrid/contracts";

export const makeExcerpt = (content: string): string =>
  content.replace(/\s+/g, " ").trim().slice(0, NOTE_EXCERPT_MAX_LENGTH);
