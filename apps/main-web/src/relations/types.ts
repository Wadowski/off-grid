// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkableEntityType } from "@offgrid/contracts";
import type { EntityLinkItem } from "@offgrid/ui";
import type { webRelationsClient } from "../api/web-api-client.js";
import type { AsyncStatus } from "../async-resource/types.js";
import type { Drive, RemoveLinkTarget } from "../files/types.js";

export type EntityLinkRecord = Awaited<
  ReturnType<typeof webRelationsClient.listCrossEntityLinks>
>[number];

export type EntityLinkType = LinkableEntityType;

export type EntityLinksSubscribe = (listener: () => void) => () => void;

export type EntityLinksState = {
  readonly status: AsyncStatus;
  readonly links: readonly EntityLinkRecord[];
  readonly retry: () => void;
  readonly reload: () => void;
};

export type EntityLinkActions = {
  readonly openEvent: (eventId: string) => void;
  readonly openNote: (noteId: string) => void;
  readonly openList: (listId: string) => void;
  readonly openFile?: (driveId: string, fileId: string) => void;
  readonly requestRemove?: (target: RemoveLinkTarget) => void;
};

export type LinkSubject = {
  readonly type: EntityLinkType;
  readonly id: string;
};

export type LinkEntityStatus = "idle" | "linking" | "failed";

export type LinkEntityErrorTextId =
  "linkPicker.errors.notFound" | "linkPicker.errors.forbidden" | "linkPicker.errors.failed";

export type LinkedTextId =
  | "linkPicker.linked.calendar-event"
  | "linkPicker.linked.file"
  | "linkPicker.linked.list"
  | "linkPicker.linked.note";

export type LinkEntityState = {
  readonly status: LinkEntityStatus;
  readonly errorTextId: LinkEntityErrorTextId | null;
  readonly clearError: () => void;
  readonly link: (
    targetType: EntityLinkType,
    targetId: string,
    familyId: Drive["familyId"],
  ) => Promise<boolean>;
};

export type EntityLinkItemsState = EntityLinksState & {
  readonly items: readonly EntityLinkItem[];
  readonly removeTarget: RemoveLinkTarget | null;
  readonly cancelRemove: () => void;
};
