// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { RETIRED_MEAL_PLAN_SUBSCRIBERS } from "../../constants.js";
import type { CalendarSubscriberContext } from "../../types.js";

export const registerRetiredMealPlanSubscribers = (context: CalendarSubscriberContext): void => {
  for (const { name, event } of RETIRED_MEAL_PLAN_SUBSCRIBERS) {
    context.eventBus.subscribe({
      name,
      event,
      runAs: "calendar",
      handler: () => Promise.resolve(),
    });
  }
};
