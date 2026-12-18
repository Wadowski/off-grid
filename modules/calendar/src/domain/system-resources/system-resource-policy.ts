// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { systemResourcePolicySchema, type SystemResourcePolicy } from "@offgrid/contracts";

export type SystemResourceOperation = "delete" | "rename" | "add-item";

export const SYSTEM_RESOURCE_ERROR_CODES: Record<SystemResourceOperation, string> = {
  delete: "CALENDAR_SYSTEM_RESOURCE_DELETE_FORBIDDEN",
  rename: "CALENDAR_SYSTEM_RESOURCE_RENAME_FORBIDDEN",
  "add-item": "CALENDAR_SYSTEM_RESOURCE_MANUAL_ITEM_FORBIDDEN",
};

// Returns the refusal code when the policy forbids the operation, or null when it is allowed.
// A null policy means the calendar is user-made and nothing is refused.
export const checkSystemResourcePolicy = (
  policy: SystemResourcePolicy | null,
  operation: SystemResourceOperation,
): string | null => {
  if (policy === null) {
    return null;
  }
  const allowed =
    operation === "delete"
      ? policy.deletable
      : operation === "rename"
        ? policy.renamable
        : policy.manualItemsAllowed;
  return allowed ? null : SYSTEM_RESOURCE_ERROR_CODES[operation];
};

// Parses the stored JSON policy. Corrupt data fails closed: every operation is refused.
export const parseStoredSystemResourcePolicy = (stored: unknown): SystemResourcePolicy | null => {
  if (stored === null || stored === undefined) {
    return null;
  }
  const parsed = systemResourcePolicySchema.safeParse(stored);
  return parsed.success
    ? parsed.data
    : { deletable: false, renamable: false, manualItemsAllowed: false };
};
