// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EntityLinkItem } from "@offgrid/ui";
import type { AsyncStatus } from "../../async-resource/types.js";
import type { webRelationsClient } from "../../api/web-api-client.js";
import type { RemoveLinkTarget } from "../../files/types.js";

export type EventLinkRecord = Awaited<
  ReturnType<typeof webRelationsClient.listCrossEntityLinks>
>[number];

export type EventLinksState = {
  readonly status: AsyncStatus;
  readonly links: readonly EventLinkRecord[];
  readonly retry: () => void;
  readonly reload: () => void;
};

export type EventLinkActions = {
  readonly openEvent: (eventId: string) => void;
  readonly openFile: (driveId: string, fileId: string) => void;
  readonly requestRemove?: (target: RemoveLinkTarget) => void;
};

export type EventLinkItemsState = {
  readonly status: AsyncStatus;
  readonly items: readonly EntityLinkItem[];
  readonly linkedFileIds: ReadonlySet<string>;
  readonly removeTarget: RemoveLinkTarget | null;
  readonly cancelRemove: () => void;
  readonly retry: () => void;
  readonly reload: () => void;
};
