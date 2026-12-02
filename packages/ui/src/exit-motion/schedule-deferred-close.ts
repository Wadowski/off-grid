// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EXIT_FALLBACK_MARGIN_MS, INSTANT_EXIT_MAX_MS } from "./constants.js";
import { isPanelFadeEnd } from "./is-panel-fade-end.js";

export const scheduleDeferredClose = (
  element: HTMLElement,
  onClose: () => void,
  exitDurationMs: number,
): (() => void) => {
  if (exitDurationMs <= INSTANT_EXIT_MAX_MS) {
    onClose();
    return () => undefined;
  }

  const pending = new AbortController();
  const finish = (): void => {
    if (pending.signal.aborted) {
      return;
    }
    pending.abort();
    onClose();
  };

  element.addEventListener(
    "transitionend",
    (event) => {
      if (isPanelFadeEnd(element, event)) {
        finish();
      }
    },
    { signal: pending.signal },
  );

  const fallbackTimer = setTimeout(finish, exitDurationMs + EXIT_FALLBACK_MARGIN_MS);
  pending.signal.addEventListener("abort", () => clearTimeout(fallbackTimer));

  return () => pending.abort();
};
