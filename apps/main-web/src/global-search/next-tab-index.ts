// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const nextTabIndex = (tabCount: number, currentIndex: number, key: string): number => {
  const step = key === "ArrowRight" ? 1 : -1;
  return (currentIndex + step + tabCount) % tabCount;
};
