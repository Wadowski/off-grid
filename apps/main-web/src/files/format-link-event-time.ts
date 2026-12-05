// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const formatLinkEventTime = (
  startsAt: string,
  timeZone: string,
  language?: string,
): string =>
  new Intl.DateTimeFormat(language, { timeStyle: "short", timeZone }).format(new Date(startsAt));
