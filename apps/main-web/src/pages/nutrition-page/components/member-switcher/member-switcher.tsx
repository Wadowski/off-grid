// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Avatar, FilterChip, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { memberChipLabelStyle, memberSwitcherStyle } from "./styles.js";
import type { MemberSwitcherProps } from "./types.js";

export const MemberSwitcher = ({ members, memberId, wide, onSelect }: MemberSwitcherProps) => {
  const { t } = useTranslation();

  return (
    <div role="group" aria-label={t("food.nutrition.membersLabel")} style={memberSwitcherStyle}>
      {members.map((member) => (
        <FilterChip
          key={member.userId}
          size={wide ? "medium" : "large"}
          selected={member.userId === memberId}
          outlined
          onToggle={() => onSelect(member.userId)}
          data-testid={`nutrition-member-${member.userId}`}
          label={
            <span style={memberChipLabelStyle}>
              <Avatar
                initials={member.initials}
                size="1.5rem"
                tone={member.userId === memberId ? "solid" : "soft"}
              />
              {member.name === undefined ? (
                <Text variant="label" element="span" textId="food.nutrition.unnamedMember" />
              ) : (
                <Text variant="label" element="span" value={member.name} />
              )}
            </span>
          }
        />
      ))}
    </div>
  );
};
