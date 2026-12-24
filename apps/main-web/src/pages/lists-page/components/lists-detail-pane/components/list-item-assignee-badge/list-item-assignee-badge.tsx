// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Avatar, MaterialIcon, cssVar, initialsOf } from "@offgrid/ui";
import type { ListItemAssigneeBadgeProps } from "./types.js";

export const ListItemAssigneeBadge = ({ name }: ListItemAssigneeBadgeProps) =>
  name === undefined ? (
    <MaterialIcon name="person_add" size="1.25rem" color={cssVar("color-muted")} />
  ) : (
    <Avatar initials={initialsOf(name)} size="1.5rem" />
  );
