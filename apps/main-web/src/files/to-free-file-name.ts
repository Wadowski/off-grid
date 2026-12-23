// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const toFreeFileName = (name: string, attempt: number): string => {
  if (attempt < 2) {
    return name;
  }
  const dot = name.lastIndexOf(".");
  return dot <= 0 ? `${name} (${attempt})` : `${name.slice(0, dot)} (${attempt})${name.slice(dot)}`;
};
