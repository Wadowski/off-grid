// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EntityLinkItem, EntityLinkVariant } from "@offgrid/ui";
import type { AsyncStatus } from "../../../../async-resource/types.js";
import type { Drive, RemoveLinkTarget } from "../../../../files/types.js";
import type { LinkPickerPick } from "../../../../link-picker/types.js";

type EventLinksSectionBaseProps = {
  readonly status: AsyncStatus;
  readonly items: readonly EntityLinkItem[];
  readonly variant: EntityLinkVariant;
  readonly retry: () => void;
};

export type EventLinksSectionViewProps = EventLinksSectionBaseProps & {
  readonly mode: "view";
};

export type EventLinksSectionEditProps = EventLinksSectionBaseProps & {
  readonly mode: "edit";
  readonly linkAction: EventLinkAction;
  readonly removeAction: EventLinkRemoveAction | null;
};

export type EventLinksSectionProps = EventLinksSectionViewProps | EventLinksSectionEditProps;

export type EventLinkAction = {
  readonly eventId: string | null;
  readonly eventFamilyId: Drive["familyId"];
  readonly linkedEventIds: ReadonlySet<string>;
  readonly linkedFileIds: ReadonlySet<string>;
  readonly linkedNoteIds: ReadonlySet<string>;
  readonly onLinked: () => void;
  readonly onPick?: (pick: LinkPickerPick) => void;
};

export type EventLinkRemoveAction = {
  readonly target: RemoveLinkTarget;
  readonly familyId: Drive["familyId"];
  readonly onCancel: () => void;
  readonly onRemoved: () => void;
};
