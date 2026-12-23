// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { COVER_FILE_EXTENSIONS, COVER_FILE_STEM } from "../../constants.js";

export const toCoverFileName = (mediaType: string): string => {
  const extension = Object.entries(COVER_FILE_EXTENSIONS).find(([type]) => type === mediaType)?.[1];
  return extension === undefined ? COVER_FILE_STEM : `${COVER_FILE_STEM}.${extension}`;
};
