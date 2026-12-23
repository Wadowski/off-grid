// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const toVersionDateLabel = (createdAt: string, language: string): string =>
  new Intl.DateTimeFormat(language, { month: "short", day: "numeric", year: "numeric" }).format(
    new Date(createdAt),
  );
