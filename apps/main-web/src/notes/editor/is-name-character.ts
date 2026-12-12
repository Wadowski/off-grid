// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const isNameCharacter = (character: string): boolean => /^[\p{L}\p{N}_]$/u.test(character);
