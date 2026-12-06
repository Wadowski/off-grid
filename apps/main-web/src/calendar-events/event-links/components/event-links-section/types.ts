// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EntityLinkItem, EntityLinkVariant } from "@offgrid/ui";
import type { AsyncStatus } from "../../../../async-resource/types.js";
import type { LinkFileActionProps } from "../link-file-action/types.js";

export type EventLinksSectionProps = {
  readonly status: AsyncStatus;
  readonly items: readonly EntityLinkItem[];
  readonly variant: EntityLinkVariant;
  readonly retry: () => void;
  readonly linkAction: LinkFileActionProps | null;
};
