// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { VERSION_DATE_LOCALE } from "./constants.js";

export const toVersionDateLabel = (createdAt: string): string =>
  new Date(createdAt).toLocaleDateString(VERSION_DATE_LOCALE, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
