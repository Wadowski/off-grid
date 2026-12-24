// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListEventCreation, ListLinks } from "../../../../lists/types.js";

export type ListEventSectionProps = {
  readonly listId: string;
  readonly listTitle: string;
  readonly listFamilyId: string | null;
  readonly canCreate: boolean;
  readonly showCreateButton: boolean;
  readonly creation: ListEventCreation;
  readonly links: ListLinks;
};
