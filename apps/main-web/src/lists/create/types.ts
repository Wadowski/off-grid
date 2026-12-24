// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListType } from "@offgrid/contracts";
import type { webListsClient } from "../../api/web-api-client.js";

export type CreateListStatus = "idle" | "saving" | "failed";

export type NewListDefaults = {
  readonly listType: ListType;
  readonly familyId: string | null;
};

export type NewListInput = {
  readonly title: string;
  readonly listType: ListType;
  readonly familyId: string | null;
};

export type CreatedList = Pick<
  Awaited<ReturnType<typeof webListsClient.createList>>,
  "id" | "listType" | "ownerFamilyId"
>;
