// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { Logger } from "@offgrid/observability";
import { reconcileAllMealPlanEvents } from "../../application/meal-plan-events/reconcile-all-meal-plan-events.js";
import type { CalendarWorker } from "../../types.js";

interface MealPlanReconcileOptions {
  readonly db: ModuleDatabase;
  readonly logger: Logger;
  readonly intervalMs: number;
}

// Repairs meal-plan calendar events the user deleted. The nightly run uses a 24 hour interval.
export const createMealPlanReconcileWorker = (
  options: MealPlanReconcileOptions,
): CalendarWorker => {
  let timer: ReturnType<typeof setInterval> | undefined;
  let running: Promise<void> | undefined;

  const runOnce = async (): Promise<void> => {
    try {
      const recreated = await reconcileAllMealPlanEvents(options.db);
      if (recreated > 0) {
        options.logger.info("calendar meal plan events reconciled", { recreated });
      }
    } catch (error) {
      options.logger.error("calendar meal plan reconcile failed", {
        error: error instanceof Error ? error.name : "unknown",
      });
    }
  };

  const runUnlessRunning = (): void => {
    if (running !== undefined) {
      return;
    }
    running = runOnce().finally(() => {
      running = undefined;
    });
  };

  return {
    name: "calendar-meal-plan-reconcile",
    start: async () => {
      if (timer !== undefined) {
        return;
      }
      timer = setInterval(runUnlessRunning, options.intervalMs);
    },
    stop: async () => {
      if (timer !== undefined) {
        clearInterval(timer);
        timer = undefined;
      }
      await running;
    },
  };
};
