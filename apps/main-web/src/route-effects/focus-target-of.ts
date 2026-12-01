// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const focusTargetOf = (root: ParentNode): HTMLElement | null => {
  const heading = root.querySelector<HTMLElement>("main h1");
  if (heading !== null) {
    heading.tabIndex = -1;
    return heading;
  }
  return root.querySelector<HTMLElement>("main");
};
