// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { focusTargetOf } from "./focus-target-of.js";

export const focusRouteHeading = (root: Document): (() => void) => {
  const focusHeadingOrMain = () => {
    focusTargetOf(root)?.focus({ preventScroll: true });
  };
  focusHeadingOrMain();
  const observer = new MutationObserver(() => {
    const active = root.activeElement;
    if (active === null || active === root.body || active === root.querySelector("main")) {
      focusHeadingOrMain();
    }
  });
  observer.observe(root.body, { childList: true, subtree: true });
  return () => observer.disconnect();
};
