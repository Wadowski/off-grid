// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkableEntityType } from "@offgrid/contracts";
import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import type { EventBus } from "@offgrid/event-bus";
import type { CurrentUserId } from "@offgrid/http";
import type { FastifyRequest } from "fastify";

export type CurrentFamilyId = (request: FastifyRequest) => string | null;

export interface RelationsRouteContext {
  readonly db: ModuleDatabase;
  readonly currentUserId: CurrentUserId;
  readonly currentFamilyId: CurrentFamilyId;
}

export interface RelationsSubscriberContext {
  readonly eventBus: EventBus;
  readonly db: ModuleDatabase;
}

export interface LinkEndpoint {
  readonly entityType: LinkableEntityType;
  readonly entityId: string;
}

export interface ActingContext {
  readonly userId: string;
  readonly familyId: string | null;
}

export interface LinkOwner {
  readonly familyId: string | null;
  readonly userId: string | null;
}

export interface CrossEntityLinkRecord {
  readonly linkId: string;
  readonly source: LinkEndpoint;
  readonly target: LinkEndpoint;
  readonly owner: LinkOwner;
  readonly createdAt: Date;
}

export interface CrossEntityLinkWithTitle {
  readonly link: CrossEntityLinkRecord;
  readonly end: ResolvedLinkEnd;
}

export type CrossEntityLinkOutcome<Value> =
  { readonly outcome: "found"; readonly value: Value } | { readonly outcome: "not-found" };

export type CreateCrossEntityLinkOutcome =
  | { readonly outcome: "created"; readonly value: CrossEntityLinkRecord }
  | { readonly outcome: "existing"; readonly value: CrossEntityLinkRecord }
  | { readonly outcome: "conflict" }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "forbidden" }
  | { readonly outcome: "self-link" };

export type RemoveCrossEntityLinkOutcome =
  | { readonly outcome: "found"; readonly value: null }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "forbidden" };

export interface NewCrossEntityLink {
  readonly linkId: string;
  readonly source: LinkEndpoint;
  readonly target: LinkEndpoint;
  readonly owner: LinkOwner;
  readonly createdBy: string;
}

export interface CrossEntityLinkRow {
  readonly linkId: string;
  readonly sourceType: string;
  readonly sourceId: string;
  readonly targetType: string;
  readonly targetId: string;
  readonly familyId: string | null;
  readonly userId: string | null;
  readonly createdAt: Date;
}

export interface ReverseLinkExistsRow {
  readonly reverseExists: boolean;
}

export interface LinkableEntityVersion {
  readonly endpoint: LinkEndpoint;
  readonly sourceVersion: number;
}

export interface LinkableEntityUpsert extends LinkableEntityVersion {
  readonly owner: LinkOwner;
  readonly title: string;
}

export interface GuestInvitation {
  readonly endpoint: LinkEndpoint;
  readonly guestUserId: string;
  readonly hostUserId: string;
}

export interface FamilyMembershipChange {
  readonly familyId: string;
  readonly userId: string;
  readonly sourceVersion: number;
  readonly isMember: boolean;
}

export interface StoredLinkableEntity {
  readonly sourceVersion: number;
  readonly isRemoved: boolean;
}

export interface LinkableFileUpsert {
  readonly fileId: string;
  readonly owner: LinkOwner;
  readonly driveId: string;
  readonly parentId: string | null;
  readonly isFolder: boolean;
  readonly name: string;
  readonly deletedAt: Date | null;
  readonly sourceVersion: number;
}

export interface LinkableFileRemoval {
  readonly fileId: string;
  readonly deletedAt: Date;
  readonly sourceVersion: number;
}

export interface StoredLinkableFile {
  readonly sourceVersion: number;
  readonly driveId: string | null;
}

export interface LinkableFileChainRow {
  readonly parentId: string | null;
  readonly deletedAt: Date | null;
}

export interface LinkableFileRow extends LinkableFileChainRow {
  readonly fileId: string;
  readonly name: string;
  readonly isFolder: boolean;
  readonly driveId: string | null;
}

export interface VisibleLinkableFile {
  readonly fileId: string;
  readonly name: string;
  readonly isFolder: boolean;
  readonly driveId: string | null;
}

export type NoteAccessLevel = "owner" | "edit" | "view";

export type GrantAccessType = "view" | "edit";

export interface LinkableEntityState extends LinkableEntityVersion {
  readonly owner: LinkOwner;
  readonly title: string;
  readonly containerId: string | null;
  readonly deletedAt: Date | null;
  readonly linksGovernedByEnd: boolean;
}

export interface LinkableEntityDeletion extends LinkableEntityVersion {
  readonly deletedAt: Date;
}

export interface LinkableEntityRow {
  readonly entityId: string;
  readonly familyId: string | null;
  readonly userId: string | null;
  readonly title: string;
  readonly containerId: string | null;
  readonly deletedAt: Date | null;
  readonly linksGovernedByEnd: boolean;
}

export interface LinkableContainerState {
  readonly entityType: LinkableEntityType;
  readonly containerId: string;
  readonly owner: LinkOwner;
  readonly parentId: string | null;
  readonly deletedAt: Date | null;
  readonly sourceVersion: number;
}

export interface LinkableContainerDeletion {
  readonly entityType: LinkableEntityType;
  readonly containerId: string;
  readonly deletedAt: Date;
  readonly sourceVersion: number;
}

export interface StoredLinkableContainer {
  readonly sourceVersion: number;
}

export interface LinkableContainerRow {
  readonly containerId: string;
  readonly parentId: string | null;
  readonly deletedAt: Date | null;
}

export interface LinkableGrantState {
  readonly endpoint: LinkEndpoint;
  readonly owner: LinkOwner;
  readonly granteeUserId: string;
  readonly accessType: GrantAccessType;
  readonly sourceVersion: number;
}

export interface LinkableGrantRemoval {
  readonly endpoint: LinkEndpoint;
  readonly granteeUserId: string;
  readonly sourceVersion: number;
}

export interface StoredLinkableGrant {
  readonly sourceVersion: number;
  readonly isRemoved: boolean;
}

export interface ActiveLinkableGrantRow {
  readonly entityId: string;
  readonly accessType: GrantAccessType;
}

export type EndAccess = "read" | "write";

export type LinkEndDetails = Readonly<Record<string, string | boolean>>;

export interface ResolvedLinkEnd {
  readonly entityType: LinkableEntityType;
  readonly entityId: string;
  readonly title: string;
  readonly access: EndAccess;
  readonly listable: boolean;
  readonly details: LinkEndDetails;
}

export interface LinkKindAdapter {
  readonly type: LinkableEntityType;
  readonly endGovernsLinks: boolean;
  readonly resolveEnds: (
    tx: ModuleTransaction,
    acting: ActingContext,
    entityIds: readonly string[],
  ) => Promise<ResolvedLinkEnd[]>;
}

export type LinkKindAdapters = Readonly<Record<string, LinkKindAdapter>>;

export interface NoteAccessRecord {
  readonly noteId: string;
  readonly title: string;
  readonly access: NoteAccessLevel;
}

export interface ListAccessRecord {
  readonly listId: string;
  readonly title: string;
  readonly access: NoteAccessLevel;
}
