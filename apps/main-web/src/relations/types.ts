// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkableEntityType } from "@offgrid/contracts";
import type { EntityLinkItem } from "@offgrid/ui";
import type { webRelationsClient } from "../api/web-api-client.js";
import type { AsyncStatus } from "../async-resource/types.js";
import type { RemoveLinkTarget } from "../files/types.js";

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
  readonly openFile?: (driveId: string, fileId: string) => void;
  readonly requestRemove?: (target: RemoveLinkTarget) => void;
};

export type EntityLinkItemsState = EntityLinksState & {
  readonly items: readonly EntityLinkItem[];
  readonly removeTarget: RemoveLinkTarget | null;
  readonly cancelRemove: () => void;
};
