// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EntityLinkVariant } from "@offgrid/ui";
import type { ListLinks } from "../../../../lists/types.js";

export type ListLinksSectionProps = {
  readonly listId: string;
  readonly links: ListLinks;
  readonly variant: EntityLinkVariant;
  readonly canEdit: boolean;
};
