// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { COVER_MEDIA_TYPES } from "./constants.js";

export const isCoverImage = (mimeType: string | null): boolean =>
  mimeType !== null && COVER_MEDIA_TYPES.includes(mimeType);
