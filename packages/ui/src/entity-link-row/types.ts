// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type EntityLinkType = "calendar-event" | "file" | "list" | "note";

export type EntityLinkVariant = "compact" | "full";

export type EntityLinkMode = "view" | "edit";

export type EntityLinkTone = "event" | "folder" | "file" | "note" | "list";

export type EntityLinkTypeTextId =
  | "entityLinks.type.calendar-event"
  | "entityLinks.type.file"
  | "entityLinks.type.folder"
  | "entityLinks.type.list"
  | "entityLinks.type.note";

export type EntityLinkRowProps = {
  readonly entityType: EntityLinkType;
  readonly isFolder?: boolean;
  readonly title: string;
  readonly subtitle?: string;
  readonly onActivate?: () => void;
  readonly onRemove?: () => void;
  readonly variant: EntityLinkVariant;
  readonly mode: EntityLinkMode;
};

export type EntityLinkTileProps = {
  readonly tone: EntityLinkTone;
  readonly variant: EntityLinkVariant;
};
