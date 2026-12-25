// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { CurrentUserId } from "@offgrid/http";
import type {
  CALENDAR_COLORS,
  CalendarEventResponse,
  familyMemberAddedV1,
  familyMemberRemovedV1,
  MealPlanItemPrepStep,
  mealPlanItemCreatedV1,
  mealPlanItemCreatedV2,
  mealPlanItemCreatedV3,
  mealPlanItemRemovedV1,
  mealPlanItemRemovedV2,
  mealPlanItemUpdatedV1,
  mealPlanItemUpdatedV2,
  mealPlanItemUpdatedV3,
} from "@offgrid/contracts";
import type { EventBus, EventOf } from "@offgrid/event-bus";
import type { MembershipChange } from "@offgrid/family-projection";
import type { Logger } from "@offgrid/observability";
import type {
  SourceLinkKey,
  SourceLinkRecord,
} from "./infrastructure/source-links/source-link-types.js";

export interface CalendarSubscriberContext {
  readonly eventBus: EventBus;
  readonly db: ModuleDatabase;
}

export interface CalendarWorker {
  readonly name: string;
  start(): Promise<void>;
  stop(): Promise<void>;
}

export interface CalendarWorkerContext {
  readonly db: ModuleDatabase;
  readonly logger: Logger;
}

export interface FamilyCalendarInsertInput {
  readonly calendarId: string;
  readonly familyId: string;
  readonly name: string;
}

export interface CalendarRecord {
  readonly calendarId: string;
  readonly name: string;
  readonly color: string;
  readonly familyId: string | null;
  readonly userId: string | null;
  readonly isDefault: boolean;
  readonly managedByModule: string | null;
}

export type CalendarOutcome<Value> =
  { readonly outcome: "found"; readonly value: Value } | { readonly outcome: "not-found" };

export interface CalendarRouteContext {
  readonly db: ModuleDatabase;
  readonly currentUserId: CurrentUserId;
}

export type CalendarColor = (typeof CALENDAR_COLORS)[number];

export interface NewCalendarInput {
  readonly name: string;
  readonly color: CalendarColor;
  readonly familyId?: string;
}

export interface NewCalendar {
  readonly calendarId: string;
  readonly familyId?: string;
  readonly userId?: string;
  readonly name: string;
  readonly color: CalendarColor;
}

export interface CalendarChangeInput {
  readonly name?: string;
  readonly color?: CalendarColor;
}

export type UpdateCalendarOutcome =
  | { readonly outcome: "found"; readonly value: CalendarRecord }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "system-calendar" };

export type RemoveCalendarOutcome =
  | { readonly outcome: "found"; readonly value: CalendarRecord }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "default-calendar" }
  | { readonly outcome: "system-calendar" };

export interface CalendarEventRecord {
  readonly eventId: string;
  readonly calendarId: string;
  readonly familyId: string | null;
  readonly userId: string | null;
  readonly title: string;
  readonly location: string | null;
  readonly description: string | null;
  readonly isAllDay: boolean;
  readonly startsAt: Date;
  readonly endsAt: Date;
  readonly version: number;
}

export interface NewCalendarEvent {
  readonly eventId: string;
  readonly calendarId: string;
  readonly familyId?: string;
  readonly userId?: string;
  readonly title: string;
  readonly location: string | null;
  readonly description: string | null;
  readonly isAllDay: boolean;
  readonly startsAt: Date;
  readonly endsAt: Date;
}

export interface CalendarEventChanges {
  readonly title?: string;
  readonly location?: string | null;
  readonly description?: string | null;
  readonly calendarId?: string;
  readonly isAllDay?: boolean;
  readonly startsAt?: Date;
  readonly endsAt?: Date;
}

export type PlannedMeal = NonNullable<CalendarEventResponse["plannedMeal"]>;

export interface CalendarViewEventRecord extends CalendarEventRecord {
  readonly calendarName: string;
  readonly calendarColor: string;
}

export interface EventGuest {
  readonly userId: string;
  readonly invitedAt: string;
}

export type EventGuestListing =
  | { readonly outcome: "found"; readonly guests: readonly EventGuest[] }
  | { readonly outcome: "not-found" };

export type RemoveEventGuestOutcome =
  { readonly outcome: "removed" } | { readonly outcome: "not-found" };

export type EventSearchOrder = "start" | "search";

export type EventSearchPhase = "upcoming" | "past";

export interface EventSearchCursor {
  readonly startsAt: Date;
  readonly eventId: string;
  readonly phase?: EventSearchPhase;
}

export interface EventSearchCriteria {
  readonly title: string | undefined;
  readonly endsAfter: Date;
  readonly after: EventSearchCursor | undefined;
  readonly limit: number;
  readonly order: EventSearchOrder;
}

export type EventSearchWindow = Pick<EventSearchCriteria, "title" | "endsAfter" | "after"> & {
  readonly take: number;
};

export interface EventSearchPage {
  readonly records: CalendarViewEventRecord[];
  readonly next: EventSearchCursor | null;
}

export interface MealPlanItemEventInput {
  readonly userId: string;
  readonly sourceVersion: number;
  readonly itemId: string;
  readonly date: string;
  readonly foodType: string;
  readonly startTime: string;
  readonly durationMinutes: number;
  readonly title: string;
  readonly prep?: {
    readonly mealVersionId: string;
    readonly steps: readonly MealPlanItemPrepStep[];
  };
}

export interface FamilyMealPlanItemEventInput extends Omit<MealPlanItemEventInput, "userId"> {
  readonly familyId: string;
  readonly assigneeUserIds: readonly string[];
}

export interface FamilyMealPlanItemRemovalInput {
  readonly familyId: string;
  readonly itemId: string;
  readonly sourceVersion: number;
}

export type SourceKey = Pick<SourceLinkKey, "sourceType" | "sourceId">;

export type UserSourceKey = Pick<SourceLinkKey, "sourceType" | "sourceId" | "userId">;

export interface SourceAudienceRecord extends SourceKey {
  readonly familyId: string;
  readonly userIds: readonly string[];
  readonly sourceVersion: number;
  readonly isRemoved: boolean;
}

export interface SourceMemberChange extends MembershipChange {
  readonly occurredAt: Date;
}

export interface EventSlot {
  readonly startsAt: Date;
  readonly endsAt: Date;
}

export interface MealPlanPrepContext {
  readonly userId: string;
  readonly calendarId: string;
  readonly itemId: string;
  readonly sourceVersion: number;
  readonly foodType: string;
  readonly mealTitle: string;
  readonly mealStartsAt: Date;
  readonly plannedDate: string;
  readonly mealVersionId: string;
  readonly timeZone: string;
  readonly now: Date;
}

export interface StartReminder {
  readonly eventId: string;
  readonly userId: string;
  readonly startsAt: Date;
}

export interface RescheduleOptions {
  readonly now: Date;
  readonly notifyPastStart: boolean;
}

export type MealPlanItemEvent =
  | EventOf<typeof mealPlanItemCreatedV1>
  | EventOf<typeof mealPlanItemUpdatedV1>
  | EventOf<typeof mealPlanItemCreatedV2>
  | EventOf<typeof mealPlanItemUpdatedV2>
  | EventOf<typeof mealPlanItemRemovedV1>
  | EventOf<typeof mealPlanItemCreatedV3>
  | EventOf<typeof mealPlanItemUpdatedV3>
  | EventOf<typeof mealPlanItemRemovedV2>;

export type MealPlanItemRemovalEvent =
  EventOf<typeof mealPlanItemRemovedV1> | EventOf<typeof mealPlanItemRemovedV2>;

export type MealPlanItemChangeEvent = Exclude<MealPlanItemEvent, MealPlanItemRemovalEvent>;

export type MealPlanSubscriptionEvent =
  MealPlanItemEvent | EventOf<typeof familyMemberAddedV1> | EventOf<typeof familyMemberRemovedV1>;

export interface SourceLinkRow extends Omit<SourceLinkRecord, "plannedDate"> {
  readonly plannedDate: Date | null;
}

export type SourceLinkFilter =
  | Pick<SourceLinkRecord, "eventId">
  | (Pick<SourceLinkKey, "sourceType" | "userId"> & Partial<Pick<SourceLinkKey, "sourceId">>);
