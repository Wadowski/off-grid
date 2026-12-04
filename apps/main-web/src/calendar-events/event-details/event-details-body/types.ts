// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EntityLinkVariant } from "@offgrid/ui";
import type { CalendarEventDetails } from "../types.js";

export type EventDetailsBodyProps = {
  readonly event: CalendarEventDetails;
  readonly timeZone: string;
  readonly onSaveReminders: (offsets: readonly number[]) => Promise<void>;
  readonly linksVariant: EntityLinkVariant;
};
