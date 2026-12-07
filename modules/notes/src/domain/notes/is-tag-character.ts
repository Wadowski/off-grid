// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const isTagCharacter = (character: string): boolean => /^[a-z0-9_-]$/i.test(character);
