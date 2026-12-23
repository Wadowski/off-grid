// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { COVER_MEDIA_TYPES } from "@offgrid/contracts";

export const isCoverImage = (mimeType: string | null): boolean =>
  mimeType !== null && (COVER_MEDIA_TYPES as readonly string[]).includes(mimeType);
