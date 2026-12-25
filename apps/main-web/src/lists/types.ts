// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListListQuery, ListType } from "@offgrid/contracts";
import type { webListsClient } from "../api/web-api-client.js";
import type { ListDetail } from "./items/types.js";
import type { AsyncStatus } from "../async-resource/types.js";
import type { useListSharedWithMe } from "../list-shares/use-list-shared-with-me.js";
import type { FamilySummary } from "../types.js";
import type { Drive } from "../files/types.js";
import type { LinkedIdsByType } from "../link-picker/types.js";
import type { EntityLinkItemsState } from "../relations/types.js";

export type ListsSortValue = "updated" | "created" | "title";

export type ListsRouteParams = {
  readonly view?: string;
  readonly listId?: string;
};

export type ListsSelection = {
  readonly view: string;
  readonly listId: string | null;
};

export type ListsPathInput = {
  readonly view?: string;
  readonly listId?: string | null;
};

export type ListsView =
  | { readonly kind: "all" }
  | { readonly kind: "general" }
  | { readonly kind: "shopping" }
  | { readonly kind: "personal" }
  | { readonly kind: "trash" }
  | { readonly kind: "family"; readonly id: string }
  | { readonly kind: "shared"; readonly id: string };

export type ListsListRequest = {
  readonly options: ListListQuery;
};

export type ListsListPage =
  ReturnType<typeof webListsClient.listLists> extends Promise<infer Page> ? Page : never;

export type ListSummary = ListsListPage["items"][number];

export type ListCounts =
  ReturnType<typeof webListsClient.countLists> extends Promise<infer Counts> ? Counts : never;

export type ListsListStatus = AsyncStatus;

export type ListsListSnapshot = {
  readonly items: readonly ListSummary[];
  readonly total: number;
  readonly nextCursor: string | null;
  readonly status: ListsListStatus;
  readonly isLoadingMore: boolean;
  readonly loadMoreFailed: boolean;
};

export type ListsListState = {
  readonly items: readonly ListSummary[];
  readonly total: number;
  readonly status: ListsListStatus;
  readonly hasMore: boolean;
  readonly isLoadingMore: boolean;
  readonly loadMoreFailed: boolean;
  readonly refresh: () => Promise<void>;
  readonly refreshQuietly: () => Promise<void>;
  readonly loadMore: () => Promise<void>;
};

export type ListsRailState = {
  readonly status: AsyncStatus;
  readonly counts: ListCounts;
  readonly refresh: () => Promise<void>;
  readonly retry: () => Promise<void>;
};

export type ListsOutletContext = {
  readonly rail: ListsRailState;
  readonly families: readonly FamilySummary[];
  readonly shared: ReturnType<typeof useListSharedWithMe>;
};

export type ListCardValues = {
  readonly updatedAt: Date;
  readonly progress: { readonly done: number; readonly total: number } | null;
  readonly shared: boolean;
};

export type ListsRestoreStatus = "idle" | "saving" | "failed";

export type ListsSortPreference = {
  readonly sort: ListsSortValue;
};

export type OpenList = (listId: string) => void;

export type CalendarProblem = "load-failed" | "none-offered";

export type ReportedCalendarProblem = {
  readonly listId: string;
  readonly problem: CalendarProblem;
};

export type ListEventCreation = {
  readonly isCreating: boolean;
  readonly isPreparing: boolean;
  readonly calendarProblem: CalendarProblem | null;
  readonly start: () => void;
  readonly stop: () => void;
  readonly reportCalendarProblem: (problem: CalendarProblem) => void;
  readonly setIsPreparing: (isPreparing: boolean) => void;
};

export type ListLinks = EntityLinkItemsState & {
  readonly familyId: Drive["familyId"];
  readonly linkedIdsByType: LinkedIdsByType;
};

export type NewListDefaults = {
  readonly listType: ListType;
  readonly familyId: string | null;
};

export type NewList = NewListDefaults & {
  readonly title: string;
};

export type CreatedList = Pick<ListDetail, "listType" | "ownerFamilyId">;
