// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  ListType,
  createListItemRequestSchema,
  createListRequestSchema,
  listListQuerySchema,
  setListItemCheckedRequestSchema,
  updateListItemRequestSchema,
  updateListRequestSchema,
} from "@offgrid/contracts";
import type { BackgroundWorker } from "@offgrid/background-worker";
import type { ModuleDatabase } from "@offgrid/db";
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

export type ListSortColumn = "updatedAt" | "createdAt";

export interface ListsActor {
  readonly userId: string;
  readonly familyId: string | null;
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
  readonly version: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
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
  { readonly outcome: "found"; readonly value: Value } | { readonly outcome: "not-found" };

export interface ListPage {
  readonly items: readonly ListRecord[];
  readonly nextCursor: string | null;
  readonly total: number;
}

export interface ListsRouteContext {
  readonly db: ModuleDatabase;
  readonly currentUserId: (request: FastifyRequest) => string | null;
  readonly currentFamilyId: (request: FastifyRequest) => string | null;
}

export interface ListsSubscriberContext {
  readonly eventBus: EventBus;
  readonly db: ModuleDatabase;
}

export interface ListsModuleOptions {
  readonly trashRetentionDays: number;
}

export interface ListsWorkerContext {
  readonly db: ModuleDatabase;
  readonly logger: Logger;
}

export type ListsWorker = BackgroundWorker;

export interface ListsTrashPurgeCounts {
  readonly purgedCount: number;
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
  readonly version: number;
  readonly deletedAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export type ListItemOutcome<Value> =
  | { readonly outcome: "found"; readonly value: Value }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "invalid"; readonly reason: "status" | "assignee" };
