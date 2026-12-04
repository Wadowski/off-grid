// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import type { RouteTransitionRecord } from "../steps/types.js";

export const ROUTE_TIMEOUT_MS = 10_000;
export const INSTANT_TRANSITION_SECONDS = 0.075;

export const installRouteTransitionRecorder = (): void => {
  const recorder = window as unknown as {
    __ogRouteTransitionLog?: RouteTransitionRecord[];
  };
  if (
    recorder.__ogRouteTransitionLog !== undefined ||
    typeof document.startViewTransition !== "function"
  ) {
    return;
  }
  const log: RouteTransitionRecord[] = [];
  recorder.__ogRouteTransitionLog = log;
  const startViewTransition = document.startViewTransition.bind(document);
  document.startViewTransition = (callback) => {
    const transition = startViewTransition(callback);
    const record: RouteTransitionRecord = {
      motion: document.documentElement.dataset.routeMotion ?? "",
      newPageSeconds: null,
      newViewSeconds: null,
      mainAnimationName: null,
    };
    log.push(record);
    transition.ready.then(
      () => {
        const root = document.documentElement;
        const mainNew = getComputedStyle(root, "::view-transition-new(og-main)");
        const viewNew = getComputedStyle(root, "::view-transition-new(og-view)");
        record.newPageSeconds = parseFloat(mainNew.animationDuration);
        record.newViewSeconds = Number.isNaN(parseFloat(viewNew.animationDuration))
          ? null
          : parseFloat(viewNew.animationDuration);
        record.mainAnimationName = mainNew.animationName;
      },
      () => undefined,
    );
    return transition;
  };
};

export const removeStartViewTransition = (): void => {
  Object.defineProperty(document, "startViewTransition", { value: undefined, configurable: true });
};

export const readRouteTransitions = (page: Page): Promise<RouteTransitionRecord[]> =>
  page.evaluate(
    () =>
      (window as unknown as { __ogRouteTransitionLog?: RouteTransitionRecord[] })
        .__ogRouteTransitionLog ?? [],
  );

export const clearRouteTransitionLog = (page: Page): Promise<void> =>
  page.evaluate(() => {
    const log = (window as unknown as { __ogRouteTransitionLog?: RouteTransitionRecord[] })
      .__ogRouteTransitionLog;
    if (log !== undefined) {
      log.length = 0;
    }
  });

export const lastTransitionOf = async (page: Page): Promise<RouteTransitionRecord> => {
  await expect
    .poll(async () => (await readRouteTransitions(page)).length, { timeout: ROUTE_TIMEOUT_MS })
    .toBeGreaterThan(0);
  const records = await readRouteTransitions(page);
  const last = records[records.length - 1];
  if (last === undefined) {
    throw new Error("No view transition was started.");
  }
  return last;
};
