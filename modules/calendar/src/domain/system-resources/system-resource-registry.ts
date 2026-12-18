// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SystemResourceSpec } from "@offgrid/contracts";

// A registered system calendar: its spec plus the default name stored for it. Modules that
// need a system calendar add an entry here. The Meal plan calendar is added by OG-334.
export interface SystemCalendarRegistration {
  readonly spec: SystemResourceSpec & { readonly entityType: "calendar" };
  readonly defaultName: string;
}

export const SYSTEM_CALENDAR_REGISTRY: readonly SystemCalendarRegistration[] = [];

// Builds the rows to insert for one owner. Keys are unique per owner, so a replayed event
// inserts nothing the second time (the unique index and skipDuplicates keep it idempotent).
export const systemCalendarRowsFor = (
  registrations: readonly SystemCalendarRegistration[],
  scope: "user" | "family",
  owner: { readonly userId?: string; readonly familyId?: string },
): {
  readonly systemKey: string;
  readonly managedByModule: string;
  readonly policy: SystemResourceSpec["policy"];
  readonly name: string;
  readonly userId: string | null;
  readonly familyId: string | null;
}[] =>
  registrations
    .filter((registration) => registration.spec.scope === scope)
    .map((registration) => ({
      systemKey: registration.spec.key,
      managedByModule: registration.spec.owningModule,
      policy: registration.spec.policy,
      name: registration.defaultName,
      userId: owner.userId ?? null,
      familyId: owner.familyId ?? null,
    }));
