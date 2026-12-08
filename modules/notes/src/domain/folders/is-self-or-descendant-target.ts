// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const isSelfOrDescendantTarget = (
  folderId: string,
  targetParentChain: readonly string[],
): boolean => targetParentChain.includes(folderId);
