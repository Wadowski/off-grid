// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EntityLinkItem } from "@offgrid/ui";
import type { webRelationsClient } from "../../api/web-api-client.js";
import type { AsyncStatus } from "../../async-resource/types.js";
import type { RemoveLinkTarget } from "../../files/types.js";

export type NoteLinkRecord = Awaited<
  ReturnType<typeof webRelationsClient.listCrossEntityLinks>
>[number];

export type NoteLinksState = {
  readonly status: AsyncStatus;
  readonly links: readonly NoteLinkRecord[];
  readonly retry: () => void;
  readonly reload: () => void;
};

export type NoteLinkActions = {
  readonly openEvent: (eventId: string) => void;
  readonly openFile: (driveId: string, fileId: string) => void;
  readonly requestRemove?: (target: RemoveLinkTarget) => void;
};

export type NoteLinkItemsState = {
  readonly status: AsyncStatus;
  readonly items: readonly EntityLinkItem[];
  readonly removeTarget: RemoveLinkTarget | null;
  readonly cancelRemove: () => void;
  readonly retry: () => void;
  readonly reload: () => void;
};
