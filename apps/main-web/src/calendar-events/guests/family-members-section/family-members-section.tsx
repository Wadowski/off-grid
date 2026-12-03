// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  Avatar,
  Button,
  CrossFade,
  cssVar,
  ListItem,
  MaterialIcon,
  Tag,
  Text,
  useEnteringIds,
  useExitingItems,
} from "@offgrid/ui";
import { useMemo, useState } from "react";
import { detailsCardStyle } from "../../event-details/event-details-body/styles.js";
import { initialsOf } from "../../../session/initials-of.js";
import {
  guestCardStyle,
  guestRowsStyle,
  guestRowStyle,
  guestsSectionStyle,
} from "../guests-section/styles.js";
import { useMinimumSkeletonTime } from "../../../async-resource/use-minimum-skeleton-time.js";
import { GuestName } from "../guest-name/guest-name.js";
import { GuestsSkeleton } from "../components/guests-skeleton/guests-skeleton.js";
import type { FamilyMembersSectionProps } from "./types.js";

export const FamilyMembersSection = ({ state, familyId }: FamilyMembersSectionProps) => {
  const [open, setOpen] = useState(false);
  const members = useMemo(
    () =>
      state.candidates
        .filter((candidate) => candidate.familyId === familyId)
        .map((candidate) => ({ ...candidate, id: candidate.userId })),
    [state.candidates, familyId],
  );
  const { rows, removeExited } = useExitingItems(members);
  const memberIds = useMemo(() => members.map((member) => member.id), [members]);
  const { enteringIds, markEntered } = useEnteringIds(memberIds);
  const displayedStatus = useMinimumSkeletonTime(state.status);

  return (
    <section data-testid="event-family-section" style={detailsCardStyle}>
      <CrossFade
        isLoading={displayedStatus === "loading"}
        skeleton={<GuestsSkeleton rows={1} testId="family-members-skeleton" />}
      >
        {displayedStatus === "failed" && (
          <div role="alert" style={guestsSectionStyle}>
            <Text variant="error" textId="calendar.guests.loadFailed" />
            <Button type="button" variant="ghost" onClick={state.retry}>
              <Text variant="action" textId="calendar.guests.retry" />
            </Button>
          </div>
        )}

        {displayedStatus === "ready" && (
          <>
            <Button
              type="button"
              variant="ghost"
              align="start"
              fullWidth
              data-testid="event-family-toggle"
              aria-expanded={open}
              aria-controls="event-family-members"
              onClick={() => setOpen((current) => !current)}
            >
              <span style={guestRowStyle}>
                <MaterialIcon name="group" size="18px" color={cssVar("color-primary")} />
                {members[0] === undefined ? (
                  <Text variant="label" textId="calendar.guests.familyHeading" />
                ) : (
                  <Text variant="label" value={members[0].familyName} />
                )}
                <Tag>
                  <Text variant="caption" value={String(members.length)} />
                </Tag>
                <MaterialIcon
                  name={open ? "expand_less" : "expand_more"}
                  size="18px"
                  color="currentColor"
                />
              </span>
            </Button>

            {open && (
              <ul
                id="event-family-members"
                data-testid="event-family-members"
                style={guestRowsStyle}
              >
                {rows.map((member) => (
                  <ListItem
                    key={member.id}
                    testId={`event-family-member-${member.userId}`}
                    style={guestCardStyle}
                    isEntering={enteringIds.has(member.id)}
                    isExiting={member.exiting}
                    onEntered={() => markEntered(member.id)}
                    onExited={() => removeExited(member.id)}
                  >
                    <Avatar
                      initials={member.name === undefined ? "?" : initialsOf(member.name)}
                      size="2rem"
                    />
                    <GuestName name={member.name} />
                  </ListItem>
                ))}
              </ul>
            )}
          </>
        )}
      </CrossFade>
    </section>
  );
};
