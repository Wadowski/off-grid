// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { calendarEventSchema } from "@offgrid/contracts";
import type { FoodMealPlanItem } from "../../food/types.js";

export type CalendarEventDetails = ReturnType<typeof calendarEventSchema.parse>;

export type CalendarEventStatus = "loading" | "ready" | "notFound" | "failed";

export type EventDetailsLayout = "page" | "dialog";

export type CalendarEventState = {
  readonly status: CalendarEventStatus;
  readonly event: CalendarEventDetails | undefined;
  readonly retry: () => void;
};

export type EventDetailsShellProps = {
  readonly event: CalendarEventDetails | undefined;
  readonly status: CalendarEventStatus;
  readonly retry: () => void;
  readonly timeZone: string;
  readonly onEdit: () => void;
  readonly onDelete: () => void;
  readonly onSaveReminders: (offsets: readonly number[]) => Promise<void>;
};

export type PlannedMealReference = NonNullable<CalendarEventDetails["plannedMeal"]>;

export type PlannedMealState =
  | { readonly status: "loading" }
  | { readonly status: "ready"; readonly item: FoodMealPlanItem | undefined };
