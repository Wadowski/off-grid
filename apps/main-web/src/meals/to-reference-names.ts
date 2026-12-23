// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const toReferenceNames = (
  entries: readonly { readonly code: string; readonly name: string }[],
  codes: readonly string[],
): readonly string[] =>
  codes.map((code) => entries.find((entry) => entry.code === code)?.name ?? code);
