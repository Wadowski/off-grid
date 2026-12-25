// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Avatar, initialsOf, MaterialIcon, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { avatarsStyle, labelStyle } from "./styles.js";
import type { AssigneeAvatarsProps } from "./types.js";

export const AssigneeAvatars = ({ item }: AssigneeAvatarsProps) => {
  const { t } = useTranslation();

  if (item.scope === "personal" || item.everyone) {
    const personal = item.scope === "personal";
    return (
      <span style={labelStyle}>
        <MaterialIcon
          name={personal ? "lock" : "groups"}
          size={personal ? "0.875rem" : "1rem"}
          color="currentColor"
        />
        <Text
          variant="caption"
          element="span"
          textId={personal ? "food.planner.onlyYou" : "food.planner.everyone"}
        />
      </span>
    );
  }
  if (item.assignees.length === 0) {
    return (
      <span style={labelStyle}>
        <Text variant="caption" element="span" textId="food.planner.noOne" />
      </span>
    );
  }
  return (
    <span style={avatarsStyle}>
      {item.assignees.map(({ userId, displayName }) => {
        const name = displayName ?? t("food.planner.unnamedMember");
        return (
          <span key={userId} role="img" aria-label={name}>
            <Avatar initials={initialsOf(name)} size="1.25rem" />
          </span>
        );
      })}
    </span>
  );
};
