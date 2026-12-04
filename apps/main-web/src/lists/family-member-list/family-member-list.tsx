// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListItem, useEnteringIds, useExitingItems } from "@offgrid/ui";
import { useMemo } from "react";
import { FamilyMemberRow } from "./components/family-member-row/family-member-row.js";
import { familyMemberRowStyle } from "./components/family-member-row/styles.js";
import type { FamilyMemberListProps } from "./types.js";
import { familyMemberListStyle } from "./styles.js";

export const FamilyMemberList = ({
  members,
  selfUserId,
  canManage,
  onChangeRole,
  onRemove,
}: FamilyMemberListProps) => {
  const memberRows = useMemo(
    () => members.map((member) => ({ ...member, id: member.userId })),
    [members],
  );
  const { rows, removeExited } = useExitingItems(memberRows);
  const memberIds = useMemo(() => memberRows.map((member) => member.id), [memberRows]);
  const { enteringIds, markEntered } = useEnteringIds(memberIds);

  return (
    <ul data-testid="family-member-list" style={familyMemberListStyle}>
      {rows.map((member) => (
        <ListItem
          key={member.id}
          style={familyMemberRowStyle}
          isEntering={enteringIds.has(member.id)}
          isExiting={member.exiting}
          onEntered={() => markEntered(member.id)}
          onExited={() => removeExited(member.id)}
        >
          <FamilyMemberRow
            member={member}
            isSelf={member.userId === selfUserId}
            canManage={canManage}
            onChangeRole={(role) => onChangeRole(member.userId, role)}
            onRemove={() => onRemove(member.userId)}
          />
        </ListItem>
      ))}
    </ul>
  );
};
