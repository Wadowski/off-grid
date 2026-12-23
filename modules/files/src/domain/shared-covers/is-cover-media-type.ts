// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { COVER_FILE_EXTENSIONS } from "../../constants.js";

export const isCoverMediaType = (mediaType: string): boolean =>
  Object.hasOwn(COVER_FILE_EXTENSIONS, mediaType);
