// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  ListType,
  NewCalendarEventInput,
  calendarEventSchema,
  crossEntityLinkSchema,
  createListCalendarEventRequestSchema,
  createListItemRequestSchema,
  createListRequestSchema,
  listListQuerySchema,
  setListItemCheckedRequestSchema,
  updateListItemRequestSchema,
  updateListRequestSchema,
} from "@offgrid/contracts";
import type { GrantableAccess } from "@offgrid/access-control";
import type { BackgroundWorker } from "@offgrid/background-worker";
import type { ModuleDatabase } from "@offgrid/db";
import type { MentionCandidate } from "@offgrid/mentions";
import type { Logger } from "@offgrid/observability";
import type { EventBus } from "@offgrid/event-bus";
import type { FastifyRequest } from "fastify";
import type { z } from "zod";

export type ListScope = "personal" | "family";

export type CreateListInput = z.output<typeof createListRequestSchema>;

export type UpdateListInput = z.output<typeof updateListRequestSchema>;

export type ListListQuery = z.output<typeof listListQuerySchema>;

export interface ListFieldChanges {
  readonly title?: string;
  readonly archived?: boolean;
}

export type ListSortColumn = "updatedAt" | "createdAt" | "title";

export interface ListVisibility {
  readonly userId: string;
  readonly familyIds: readonly string[];
}

export interface ListsActor {
  readonly userId: string;
  readonly familyId: string | null;
}

export interface MentionChanges {
  readonly removedUserIds: string[];
  readonly addedUserIds: string[];
}

export interface ListOwner {
  readonly ownerUserId: string | null;
  readonly ownerFamilyId: string | null;
}

export interface ListRecord extends ListOwner {
  readonly id: string;
  readonly title: string;
  readonly listType: ListType;
  readonly archived: boolean;
  readonly deletedAt: Date | null;
  readonly mentions: readonly MentionCandidate[];
  readonly version: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface ListSummaryRecord extends ListRecord {
  readonly itemCount: number;
  readonly checkedCount: number;
  readonly sharedWithCount: number;
}

export interface ListItemStats {
  readonly itemCount: number;
  readonly checkedCount: number;
  readonly sharedWithCount: number;
}

export interface ListCounts {
  readonly all: number;
  readonly general: number;
  readonly shopping: number;
  readonly personal: number;
  readonly families: readonly { readonly familyId: string; readonly count: number }[];
  readonly trash: number;
}

export interface ListRow {
  readonly listId: string;
  readonly familyId: string | null;
  readonly userId: string | null;
  readonly title: string;
  readonly listType: string;
  readonly archived: boolean;
  readonly version: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly deletedAt: Date | null;
}

export interface ListCursor {
  readonly sortValue: string;
  readonly id: string;
}

export type ListOutcome<Value> =
  | { readonly outcome: "found"; readonly value: Value }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "forbidden" };

export interface ListPage {
  readonly items: readonly ListSummaryRecord[];
  readonly nextCursor: string | null;
  readonly total: number;
}

export interface ListsBaseRouteContext {
  readonly db: ModuleDatabase;
  readonly logger: Logger;
  readonly currentUserId: (request: FastifyRequest) => string | null;
  readonly currentFamilyId: (request: FastifyRequest) => string | null;
}

export interface ListsRouteContext extends ListsBaseRouteContext {
  readonly calendarPorts: ListCalendarPortsFactory;
}

export interface ListsSubscriberContext {
  readonly eventBus: EventBus;
  readonly db: ModuleDatabase;
}

export interface ListsModuleOptions {
  readonly trashRetentionDays: number;
  readonly calendarPorts: ListCalendarPortsFactory;
}

export interface ListsWorkerContext {
  readonly db: ModuleDatabase;
  readonly logger: Logger;
}

export type ListsWorker = BackgroundWorker;

export interface ListsTrashPurgeCounts {
  readonly purgedCount: number;
}

export interface FamilyMemberRoleChange {
  readonly familyId: string;
  readonly userId: string;
  readonly isAdmin: boolean;
  readonly sourceVersion: number | null;
}

export type ListShareAccess = GrantableAccess;

export interface DirectoryEntry {
  readonly userId: string;
  readonly displayName: string;
}

export interface ListShareFullRow {
  readonly listId: string;
  readonly sharedWithUserId: string;
  readonly accessType: string;
  readonly sharedByUserId: string;
  readonly familyId: string | null;
  readonly userId: string | null;
  readonly version: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface ListShareRecord {
  readonly listId: string;
  readonly ownerUserId: string | null;
  readonly ownerFamilyId: string | null;
  readonly sharedWithUserId: string;
  readonly sharedWithDisplayName: string;
  readonly accessType: ListShareAccess;
  readonly sharedByUserId: string;
  readonly version: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface ListShareRemoval extends ListOwner {
  readonly listId: string;
  readonly sharedWithUserId: string;
  readonly removedByUserId: string | null;
  readonly reason: ListShareRemovalReason;
  readonly sourceVersion: number;
}

export type ListShareRemovalReason = "removed" | "left" | "sharer-left";

export interface ShareTargetCursor {
  readonly displayName: string;
  readonly userId: string;
}

export interface ShareTargetPage {
  readonly users: readonly DirectoryEntry[];
  readonly nextCursor: string | null;
}

export interface SharedListEntry {
  readonly sharedByUserId: string;
  readonly sharedByDisplayName: string;
  readonly listId: string;
  readonly title: string;
  readonly mentions: readonly MentionCandidate[];
  readonly listType: ListType;
  readonly archived: boolean;
  readonly accessType: ListShareAccess;
  readonly version: number;
  readonly updatedAt: Date;
}

export interface SharedListsGroup {
  readonly sharedByUserId: string;
  readonly sharedByDisplayName: string;
  readonly lists: readonly SharedListItem[];
}

export interface SharedListItem {
  readonly id: string;
  readonly title: string;
  readonly mentions: readonly MentionCandidate[];
  readonly listType: ListType;
  readonly archived: boolean;
  readonly accessType: ListShareAccess;
  readonly version: number;
  readonly updatedAt: Date;
}

export type ShareListOutcome =
  | { readonly outcome: "created" | "changed" | "unchanged"; readonly value: ListShareRecord }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "forbidden" }
  | { readonly outcome: "target-refused" };

export type ShareChangeOutcome =
  | { readonly outcome: "found"; readonly value: ListShareRecord }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "forbidden" };

export type ShareRemovalOutcome =
  | { readonly outcome: "removed" }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "forbidden" };

export type ListSharesOutcome =
  | { readonly outcome: "found"; readonly value: readonly ListShareRecord[] }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "forbidden" };

export type ShareTargetPageOutcome =
  | { readonly outcome: "found"; readonly value: ShareTargetPage }
  | { readonly outcome: "invalid-cursor" };

export type ManageableListShareOutcome =
  | { readonly outcome: "found"; readonly list: ListRow; readonly share: ListShareFullRow }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "forbidden" };

export interface NewListShareInput {
  readonly listId: string;
  readonly ownerUserId: string | null;
  readonly ownerFamilyId: string | null;
  readonly sharedWithUserId: string;
  readonly accessType: ListShareAccess;
  readonly sharedByUserId: string;
}

export interface ErrorSqlStateView {
  readonly code?: unknown;
  readonly cause?: { readonly code?: unknown; readonly originalCode?: unknown };
  readonly meta?: {
    readonly code?: unknown;
    readonly driverAdapterError?: { readonly cause?: { readonly originalCode?: unknown } };
  };
}
export type CreateListItemInput = z.output<typeof createListItemRequestSchema>;

export type UpdateListItemInput = z.output<typeof updateListItemRequestSchema>;

export type SetListItemCheckedInput = z.output<typeof setListItemCheckedRequestSchema>;

export interface ListItemRow {
  readonly itemId: string;
  readonly listId: string;
  readonly listType: string;
  readonly familyId: string | null;
  readonly userId: string | null;
  readonly text: string;
  readonly normalizedText: string;
  readonly status: string;
  readonly assigneeUserId: string | null;
  readonly position: number;
  readonly version: number;
  readonly createdByUserId: string;
  readonly updatedByUserId: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly deletedAt: Date | null;
}

export interface ListItemStatusRow {
  readonly listType: string;
  readonly status: string;
  readonly isDone: boolean;
  readonly sortOrder: number;
}

export interface ListItemRecord extends ListOwner {
  readonly id: string;
  readonly listId: string;
  readonly listType: ListType;
  readonly text: string;
  readonly status: string;
  readonly checked: boolean;
  readonly assigneeUserId: string | null;
  readonly mentions: readonly MentionCandidate[];
  readonly version: number;
  readonly deletedAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export type ListItemOutcome<Value> =
  | { readonly outcome: "found"; readonly value: Value }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "invalid"; readonly reason: "status" | "assignee" };

export interface ListSearchQuery {
  readonly q: string;
  readonly limit: number;
}

export interface ListSearchListHit {
  readonly kind: "list";
  readonly listId: string;
  readonly title: string;
  readonly listType: string;
}

export interface ListSearchItemHit {
  readonly kind: "item";
  readonly itemId: string;
  readonly listId: string;
  readonly text: string;
  readonly status: string;
  readonly checked: boolean;
  readonly listTitle: string;
  readonly listType: string;
}

export type ListSearchHit = ListSearchListHit | ListSearchItemHit;

export interface ListSearchPage {
  readonly items: readonly ListSearchHit[];
  readonly hasMore: boolean;
}

export interface SuggestionSourceRow {
  readonly text: string;
  readonly normalizedText: string;
  readonly updatedAt: Date;
}

export interface SuggestionSortKey {
  readonly prefix: boolean;
  readonly useCount: number;
  readonly updatedAt: string;
  readonly normalizedText: string;
}

export interface RankedItemSuggestion extends SuggestionSortKey {
  readonly text: string;
}

export type SuggestionCursor = SuggestionSortKey;

export interface ItemSuggestionRecord {
  readonly text: string;
  readonly useCount: number;
}

export interface ItemSuggestionQuery {
  readonly q: string;
  readonly limit: number;
}

export interface ItemSuggestionPage {
  readonly items: readonly ItemSuggestionRecord[];
  readonly nextCursor: string | null;
}

export interface SuggestionSlice {
  readonly items: readonly RankedItemSuggestion[];
  readonly hasMore: boolean;
}

export type ItemSuggestionOutcome =
  | { readonly outcome: "found"; readonly value: ItemSuggestionPage }
  | { readonly outcome: "not-found" };

export interface SuggestionVisibility extends ListVisibility {
  readonly sharedListIds: readonly string[];
}

export type CreateListCalendarEventInput = z.output<typeof createListCalendarEventRequestSchema>;

export type CalendarEventRecord = z.output<typeof calendarEventSchema>;

export type CrossEntityLinkRecord = z.output<typeof crossEntityLinkSchema>;

export type CalendarEventBody = NewCalendarEventInput;

export type ShoppingListOutcome =
  | { readonly outcome: "found"; readonly value: ListRecord }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "forbidden" }
  | { readonly outcome: "not-shopping" };

export type CreateEventPortOutcome =
  | { readonly outcome: "created"; readonly event: CalendarEventRecord }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "forbidden" }
  | { readonly outcome: "invalid" };

export type LinkPortOutcome =
  | { readonly outcome: "linked"; readonly link: CrossEntityLinkRecord }
  | { readonly outcome: "not-visible" }
  | { readonly outcome: "refused"; readonly status: number }
  | { readonly outcome: "failed" };

export type RemoveEventPortOutcome =
  { readonly outcome: "removed" } | { readonly outcome: "failed" };

export interface ListCalendarPorts {
  readonly createEvent: (
    calendarId: string,
    body: CalendarEventBody,
  ) => Promise<CreateEventPortOutcome>;
  readonly linkListToEvent: (listId: string, eventId: string) => Promise<LinkPortOutcome>;
  readonly removeEvent: (eventId: string) => Promise<RemoveEventPortOutcome>;
  readonly pause: (milliseconds: number) => Promise<void>;
}

export type ListCalendarPortsFactory = (request: FastifyRequest) => ListCalendarPorts;

export type ListCalendarEventOutcome =
  | {
      readonly outcome: "created";
      readonly event: CalendarEventRecord;
      readonly link: CrossEntityLinkRecord;
    }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "forbidden" }
  | { readonly outcome: "not-shopping" }
  | { readonly outcome: "invalid" }
  | { readonly outcome: "link-failed" };
