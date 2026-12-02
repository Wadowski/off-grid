// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { focusTargetOf } from "./focus-target-of.js";

export const focusRouteHeading = (root: Document): (() => void) => {
  const target = focusTargetOf(root);
  target?.focus({ preventScroll: true });
  if (target === null || target.tagName === "H1") {
    return () => undefined;
  }
  const observer = new MutationObserver(() => {
    const heading = focusTargetOf(root);
    if (heading?.tagName === "H1") {
      observer.disconnect();
      heading.focus({ preventScroll: true });
    }
  });
  observer.observe(root.body, { childList: true, subtree: true });
  return () => observer.disconnect();
};
