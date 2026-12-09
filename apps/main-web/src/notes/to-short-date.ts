// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const toShortDate = (iso: string, locale: string): string =>
  new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }).format(new Date(iso));
