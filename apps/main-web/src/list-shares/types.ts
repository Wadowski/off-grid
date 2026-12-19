// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { sharedListsGroupListSchema } from "@offgrid/contracts";

export type ListShareAccess = "view" | "edit" | "manage";

export type ListSharedWithMeGroup = ReturnType<
  typeof sharedListsGroupListSchema.parse
>["groups"][number];
