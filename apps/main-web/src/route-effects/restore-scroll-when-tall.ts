// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const restoreScrollWhenTall = (targetY: number, onRestored: () => void): (() => void) => {
  const scrollIfTall = (): boolean => {
    const maxScrollY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (maxScrollY < targetY) {
      return false;
    }
    window.scrollTo(0, targetY);
    onRestored();
    return true;
  };

  if (scrollIfTall()) {
    return () => undefined;
  }
  const observer = new ResizeObserver(() => {
    if (scrollIfTall()) {
      observer.disconnect();
    }
  });
  observer.observe(document.documentElement);
  return () => observer.disconnect();
};
