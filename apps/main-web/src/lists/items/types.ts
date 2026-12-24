// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { webFamilyClient, webListsClient } from "../../api/web-api-client.js";
import type { AsyncStatus } from "../../async-resource/types.js";

export type ListItem = Awaited<ReturnType<typeof webListsClient.listListItems>>["items"][number];

export type ListItemsNotice = "none" | "changedByOthers" | "conflict";

export type ListItemsState = {
  readonly status: AsyncStatus;
  readonly items: readonly ListItem[];
  readonly notice: ListItemsNotice;
};

export type ListItemWriteOutcome = "saved" | "conflict" | "failed";

export type ListItemMerge = {
  readonly items: readonly ListItem[];
  readonly changedByOthers: boolean;
};

export type ListItemGroups = {
  readonly open: readonly ListItem[];
  readonly done: readonly ListItem[];
};

export type ListItemStatusOption = {
  readonly status: string;
  readonly isDone: boolean;
};

export type ListItemWriter = {
  readonly writeItem: (
    itemId: string,
    change: Partial<ListItem>,
    send: (expectedVersion: number) => Promise<ListItem>,
  ) => Promise<ListItemWriteOutcome>;
  readonly removeItem: (
    itemId: string,
    send: () => Promise<unknown>,
  ) => Promise<ListItemWriteOutcome>;
  readonly insertItem: (item: ListItem) => void;
  readonly reload: () => Promise<void>;
};

export type ListDetail = Awaited<ReturnType<typeof webListsClient.getList>>;

export type ListItemShare = Awaited<
  ReturnType<typeof webListsClient.listListShares>
>["shares"][number];

export type ListFamilyMember = Awaited<
  ReturnType<typeof webFamilyClient.listFamilyMembers>
>[number];

export type ListItemAssigneeOption = {
  readonly value: string;
  readonly label: string;
};

export type ListDetailResource =
  | { readonly status: "loading" }
  | { readonly status: "ready"; readonly list: ListDetail }
  | { readonly status: "failed" };

export type ListOwner = Pick<ListDetail, "ownerUserId" | "ownerFamilyId">;

export type ListAccess = {
  readonly readOnly: boolean;
  readonly isResolved: boolean;
  readonly canManage: boolean;
};

export type MobileListTabTextIds = {
  readonly open: ParseKeys;
  readonly done: ParseKeys;
};
