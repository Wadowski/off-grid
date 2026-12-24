// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AccessType } from "@offgrid/access-control";
import type { ListAccessRefusal } from "../../types.js";
import { meetsAccess } from "./meets-access.js";

export const accessRefusalOf = (
  level: AccessType | null,
  required: AccessType,
): ListAccessRefusal | null => {
  if (level === null) {
    return { outcome: "not-found" };
  }
  return meetsAccess(level, required) ? null : { outcome: "forbidden" };
};
