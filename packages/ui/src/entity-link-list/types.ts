// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  EntityLinkMode,
  EntityLinkRowProps,
  EntityLinkType,
  EntityLinkVariant,
} from "../entity-link-row/types.js";

export type EntityLinkItem = Omit<EntityLinkRowProps, "variant" | "mode"> & {
  readonly id: string;
};

export type EntityLinkListProps = {
  readonly items: readonly EntityLinkItem[];
  readonly variant: EntityLinkVariant;
  readonly mode: EntityLinkMode;
};

export type EntityLinkGroupData = {
  readonly entityType: EntityLinkType;
  readonly items: readonly EntityLinkItem[];
};

export type EntityLinkGroupTextId =
  | "entityLinks.group.calendar-event"
  | "entityLinks.group.file"
  | "entityLinks.group.list"
  | "entityLinks.group.note";

export type EntityLinkGroupProps = EntityLinkGroupData & {
  readonly variant: EntityLinkVariant;
  readonly mode: EntityLinkMode;
};
