// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SHEET_MEDIA_QUERY } from "./constants.js";

export const isNarrowViewport = (): boolean => window.matchMedia(SHEET_MEDIA_QUERY).matches;
