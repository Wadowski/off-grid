// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Readable } from "node:stream";
import type { FileStorage, StoredObject } from "@offgrid/file-storage";
import type { BackgroundWorker } from "@offgrid/background-worker";
import type { ModuleDatabase } from "@offgrid/db";
import type { EventBus } from "@offgrid/event-bus";
import type { CurrentUserId } from "@offgrid/http";
import type { Logger } from "@offgrid/observability";
import type {
  fileContentQuerySchema,
  fileListDirectionSchema,
  fileListSortSchema,
} from "@offgrid/contracts";
import type { z } from "zod";

export interface StorageIntegrityReport {
  readonly orphanKeys: readonly string[];
  readonly missingKeys: readonly string[];
  readonly orphanCount: number;
  readonly missingCount: number;
  readonly checkedRowCount: number;
  readonly checkedObjectCount: number;
}

export interface FilesModuleOptions {
  readonly directory: string;
  readonly maxUploadBytes: number;
  readonly trashRetentionDays: number;
}

export interface FilesSubscriberContext {
  readonly eventBus: EventBus;
  readonly db: ModuleDatabase;
}

export interface FilesWorkerContext {
  readonly db: ModuleDatabase;
  readonly logger: Logger;
}

export type FilesWorker = BackgroundWorker;

export interface StorageIntegritySweepOptions {
  readonly db: ModuleDatabase;
  readonly storage: FileStorage;
  readonly logger: Logger;
  readonly now: () => Date;
  readonly intervalMs: number;
  readonly firstRunDelayMs: number;
}

export interface DriveInsertInput {
  readonly driveId: string;
  readonly name: string;
}

export interface PersonalDriveInsertInput extends DriveInsertInput {
  readonly userId: string;
}

export interface FamilyDriveInsertInput extends DriveInsertInput {
  readonly familyId: string;
}

export interface DriveCreatedInput {
  readonly driveId: string;
  readonly ownerUserId: string | null;
  readonly ownerFamilyId: string | null;
}

export interface FilesRouteContext {
  readonly db: ModuleDatabase;
  readonly currentUserId: CurrentUserId;
  readonly storage: FileStorage;
  readonly maxUploadBytes: number;
}

export interface DriveRecord {
  readonly driveId: string;
  readonly userId: string | null;
  readonly familyId: string | null;
  readonly name: string;
  readonly createdAt: Date;
}

export interface FileRecord {
  readonly fileId: string;
  readonly driveId: string;
  readonly parentId: string | null;
  readonly name: string;
  readonly isFolder: boolean;
  readonly mimeType: string | null;
  readonly sizeBytes: bigint | null;
  readonly currentVersionId: string | null;
  readonly version: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly deletedAt: Date | null;
}

export type ChildrenSort = z.infer<typeof fileListSortSchema>;

export type ChildrenDirection = z.infer<typeof fileListDirectionSchema>;

export type SortKeyField = "name" | "updatedAt" | "sizeBytes";

export interface ChildrenCursor {
  readonly isFolder: boolean;
  readonly fileId: string;
  readonly sort: ChildrenSort;
  readonly direction: ChildrenDirection;
  readonly sortValue: string;
}

export interface NameKeysetCursor {
  readonly isFolder: boolean;
  readonly name: string;
  readonly fileId: string;
}

export interface ChildrenQuery {
  readonly cursor: ChildrenCursor | null;
  readonly limit: number;
  readonly sort: ChildrenSort;
  readonly direction: ChildrenDirection;
}

export interface TrashQuery {
  readonly cursor: ChildrenCursor | null;
  readonly limit: number;
}

export interface ChildrenPageOptions {
  readonly limit: number;
  readonly sort: ChildrenSort;
  readonly direction: ChildrenDirection;
}

export interface ChildRowsRequest {
  readonly driveId: string;
  readonly parentId: string | null;
  readonly cursor: ChildrenCursor | null;
  readonly take: number;
  readonly sort: ChildrenSort;
  readonly direction: ChildrenDirection;
}

export interface ChildrenPage {
  readonly records: readonly FileRecord[];
  readonly nextCursor: ChildrenCursor | null;
}

export type BreadcrumbRecord =
  | { readonly kind: "drive"; readonly id: string; readonly name: string }
  | { readonly kind: "folder"; readonly id: string; readonly name: string };

export type FilesOutcome<Value> =
  { readonly outcome: "found"; readonly value: Value } | { readonly outcome: "not-found" };

export interface ListedChildren {
  readonly page: ChildrenPage;
  readonly itemCounts: ReadonlyMap<string, number>;
  readonly breadcrumbs: readonly BreadcrumbRecord[];
}

export interface FileDetails {
  readonly file: FileRecord;
  readonly breadcrumbs: readonly BreadcrumbRecord[];
}

export interface FileOwner {
  readonly userId: string | null;
  readonly familyId: string | null;
}

export interface FileEventInput {
  readonly file: FileRecord;
  readonly owner: FileOwner;
}

export interface NewFolderInput {
  readonly fileId: string;
  readonly driveId: string;
  readonly parentId: string | null;
  readonly name: string;
  readonly owner: FileOwner;
}

export interface FileUpdateInput {
  readonly name?: string;
  readonly parentId?: string | null;
  readonly deletedAt?: Date | null;
  readonly sizeBytes?: bigint;
  readonly mimeType?: string;
  readonly currentVersionId?: string;
  readonly updatedAt: Date;
}

export interface CreateFolderInput {
  readonly parentId: string | null;
  readonly name: string;
}

export interface MoveFileInput {
  readonly driveId: string;
  readonly parentId: string | null;
}

export interface MoveOutcome {
  readonly file: FileRecord;
  readonly crossOwnerNotice: boolean;
}

export interface CopyPlanEntry {
  readonly sourceFileId: string;
  readonly copyFileId: string;
  readonly copyParentId: string | null;
}

export interface NewFileVersionInput {
  readonly versionId: string;
  readonly fileId: string;
  readonly owner: FileOwner;
  readonly number: number;
  readonly storageKey: string;
  readonly sizeBytes: bigint;
  readonly mimeType: string;
  readonly sha256: string;
  readonly createdByUserId: string;
}

export interface FileVersionRecord {
  readonly versionId: string;
  readonly fileId: string;
  readonly storageKey: string;
  readonly sizeBytes: bigint;
  readonly mimeType: string;
  readonly sha256: string;
}

export interface SourceTree {
  readonly entries: readonly FileRecord[];
  readonly versions: readonly FileVersionRecord[];
}

export interface SameDrivePlan {
  readonly kind: "same-drive";
  readonly file: FileRecord;
  readonly owner: FileOwner;
  readonly parentId: string | null;
}

export interface CrossOwnerPlan {
  readonly kind: "cross-owner";
  readonly file: FileRecord;
  readonly sourceOwner: FileOwner;
  readonly target: DriveRecord;
  readonly parentId: string | null;
  readonly tree: SourceTree;
}

export type MovePlan =
  { readonly kind: "no-op"; readonly file: FileRecord } | SameDrivePlan | CrossOwnerPlan;

export interface SiblingNameQuery {
  readonly driveId: string;
  readonly parentId: string | null;
  readonly name: string;
  readonly excludeFileId: string;
}

export interface UploadTarget {
  readonly driveId: string;
  readonly parentId: string | null;
  readonly name: string;
}

export interface UploadFileInput extends UploadTarget {
  readonly mimeType: string;
  readonly body: AsyncIterable<Uint8Array>;
  readonly signal: AbortSignal;
}

export interface UploadFileDependencies {
  readonly db: ModuleDatabase;
  readonly storage: FileStorage;
  readonly maxUploadBytes: number;
}

export interface RecordUploadInput extends UploadTarget {
  readonly mimeType: string;
  readonly stored: StoredObject;
}

export interface NewRegularFileInput {
  readonly fileId: string;
  readonly driveId: string;
  readonly parentId: string | null;
  readonly name: string;
  readonly mimeType: string;
  readonly sizeBytes: bigint;
  readonly currentVersionId: string;
  readonly owner: FileOwner;
}

export interface FileVersionSummary {
  readonly versionId: string;
  readonly fileId: string;
  readonly number: number;
  readonly sizeBytes: bigint;
  readonly mimeType: string;
  readonly createdByUserId: string;
  readonly createdAt: Date;
}

export interface RegularFileTarget {
  readonly file: FileRecord;
  readonly owner: FileOwner;
}

export type RegularFileOutcome<Value> =
  | { readonly outcome: "found"; readonly value: Value }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "folder" };

export interface UploadFileVersionInput {
  readonly fileId: string;
  readonly declaredMimeType: string | null;
  readonly body: AsyncIterable<Uint8Array>;
  readonly signal: AbortSignal;
}

export interface RecordFileVersionInput {
  readonly fileId: string;
  readonly userId: string;
  readonly declaredMimeType: string | null;
  readonly stored: StoredObject;
}

export interface FileVersionDependencies {
  readonly db: ModuleDatabase;
  readonly storage: FileStorage;
}

export interface VersionTarget {
  readonly target: RegularFileTarget;
  readonly version: FileVersionRecord;
}

export interface NewVersionContent {
  readonly storageKey: string;
  readonly sizeBytes: bigint;
  readonly mimeType: string;
  readonly sha256: string;
}

export type ContentDisposition = z.infer<typeof fileContentQuerySchema>["disposition"];

export interface ByteSpan {
  readonly start: number;
  readonly end: number;
}

export type ContentHeaders = Readonly<Record<string, string>>;

export interface ContentHeadersInput {
  readonly fileName: string;
  readonly mediaType: string;
  readonly requestedDisposition: ContentDisposition;
  readonly sizeBytes: number;
  readonly span: ByteSpan | null;
}

export interface FileContentDependencies {
  readonly db: ModuleDatabase;
  readonly storage: FileStorage;
}

export interface OpenContentRequest {
  readonly fileId: string;
  readonly versionId: string | null;
  readonly rangeHeader: string | undefined;
  readonly genericName?: boolean;
}

export interface OpenedContent {
  readonly fileName: string;
  readonly mediaType: string;
  readonly sizeBytes: number;
  readonly span: ByteSpan | null;
  readonly stream: Readable;
}

export type OpenContentOutcome =
  | { readonly outcome: "found"; readonly value: OpenedContent }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "folder" }
  | { readonly outcome: "range-not-satisfiable"; readonly sizeBytes: number };

export interface AppendFileVersionInput {
  readonly target: RegularFileTarget;
  readonly createdByUserId: string;
  readonly content: NewVersionContent;
}

export interface ExpiredRoot extends Omit<FileRecord, "deletedAt"> {
  readonly deletedAt: Date;
  readonly ownerUserId: string | null;
  readonly ownerFamilyId: string | null;
}

export interface ExpiredRootCursor {
  readonly deletedAt: Date;
  readonly fileId: string;
}

export interface TrashPurgeCounts {
  readonly purgedRootCount: number;
  readonly failedRootCount: number;
  readonly skippedRootCount: number;
}

export type TrashedRootPurgeOutcome =
  | { readonly outcome: "found"; readonly value: null }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "restored" };

export interface TrashChainLink {
  readonly parentId: string | null;
  readonly deletedAt: Date | null;
}

export type TrashedRootPurgeWrite =
  | { readonly outcome: "purged"; readonly storageKeys: readonly string[] }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "restored" };

export interface TrashPurgeWorkerOptions {
  readonly db: ModuleDatabase;
  readonly storage: FileStorage;
  readonly logger: Logger;
  readonly now: () => Date;
  readonly retentionDays: number;
  readonly intervalMs: number;
  readonly firstRunDelayMs: number;
}

export interface FileNameParts {
  readonly stem: string;
  readonly extension: string;
}

export interface RestoreTrashedFileInput {
  readonly name: string;
  readonly parentId: string | null;
  readonly updatedAt: Date;
}

export interface ContentTicketPolicy {
  readonly lifetimeMs: number;
  readonly singleUse: boolean;
}

export interface IssueContentTicketInput {
  readonly fileId: string;
  readonly versionId: string | null;
  readonly disposition: ContentDisposition;
  readonly genericName: boolean;
}

export interface IssuedContentTicket {
  readonly ticket: string;
  readonly expiresAt: Date;
}

export type IssueContentTicketOutcome =
  | { readonly outcome: "found"; readonly value: IssuedContentTicket }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "folder" };

export interface ContentTicketInsertInput {
  readonly ticketHash: string;
  readonly userId: string;
  readonly fileId: string;
  readonly versionId: string;
  readonly disposition: ContentDisposition;
  readonly singleUse: boolean;
  readonly expiresAt: Date;
  readonly genericName: boolean;
}

export interface ContentTicketRecord {
  readonly userId: string;
  readonly fileId: string;
  readonly versionId: string | null;
  readonly disposition: ContentDisposition;
  readonly singleUse: boolean;
  readonly genericName: boolean;
}

export interface RedeemedContentTicket {
  readonly userId: string;
  readonly fileId: string;
  readonly versionId: string | null;
  readonly disposition: ContentDisposition;
  readonly genericName: boolean;
}

export type RedeemContentTicketOutcome =
  | { readonly outcome: "found"; readonly value: RedeemedContentTicket }
  | { readonly outcome: "not-found" };

export interface ContentTicketPruneWorkerOptions {
  readonly db: ModuleDatabase;
  readonly logger: Logger;
  readonly now: () => Date;
  readonly intervalMs: number;
  readonly firstRunDelayMs: number;
}

export interface FileSearchCursor {
  readonly name: string;
  readonly fileId: string;
}

export interface FileSearchQuery {
  readonly q: string;
  readonly driveIds: readonly string[];
  readonly cursor: FileSearchCursor | null;
  readonly limit: number;
  readonly includeFolders: boolean;
}

export interface FileSearchHit {
  readonly record: FileRecord;
  readonly parentPath: readonly string[];
}

export interface FileSearchPage {
  readonly hits: readonly FileSearchHit[];
  readonly nextCursor: FileSearchCursor | null;
}

export interface SharedCoverAnnouncement {
  readonly userId: string;
  readonly fileId: string;
  readonly mealId: string;
  readonly mealVersionNumber: number;
  readonly sourceVersion: number;
}

export interface SharedCoverInsert extends SharedCoverAnnouncement {
  readonly versionId: string;
}

export interface SharedCoverSource {
  readonly userId: string;
  readonly versionId: string;
}

export interface MealCoverDelivery {
  readonly userId: string | null;
  readonly payload: {
    readonly mealId: string;
    readonly versionNumber: number;
    readonly version: number;
    readonly coverFileId: string | null;
    readonly forkedFrom?: unknown;
  };
}

export type IssueSharedCoverTicketOutcome =
  | { readonly outcome: "found"; readonly value: IssuedContentTicket }
  | { readonly outcome: "not-found" };
