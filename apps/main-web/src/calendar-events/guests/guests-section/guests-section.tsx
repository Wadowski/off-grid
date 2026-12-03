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
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { detailsCardStyle } from "../../event-details/event-details-body/styles.js";
import { initialsOf } from "../../../session/initials-of.js";
import { useMinimumSkeletonTime } from "../../../async-resource/use-minimum-skeleton-time.js";
import { GuestName } from "../guest-name/guest-name.js";
import { GuestsSkeleton } from "../components/guests-skeleton/guests-skeleton.js";
import { guestCardStyle, guestRowStyle, guestRowsStyle, guestsSectionStyle } from "./styles.js";
import type { GuestsSectionProps } from "./types.js";

export const GuestsSection = ({ state, nameOf, readOnly }: GuestsSectionProps) => {
  const { t } = useTranslation();
  const displayedStatus = useMinimumSkeletonTime(state.status);
  const guestRows = useMemo(
    () => state.guests.map((guest) => ({ ...guest, id: guest.userId })),
    [state.guests],
  );
  const { rows, removeExited } = useExitingItems(guestRows);
  const guestIds = useMemo(() => guestRows.map((guest) => guest.id), [guestRows]);
  const { enteringIds, markEntered } = useEnteringIds(guestIds);
  const hidden = readOnly && displayedStatus === "ready" && state.guests.length === 0;
  if (hidden) {
    return null;
  }

  return (
    <section
      data-testid="event-guests-section"
      style={detailsCardStyle}
      aria-labelledby="event-guests-heading"
    >
      <div style={guestRowStyle}>
        <MaterialIcon name="group" size="18px" color={cssVar("color-primary")} />
        <span id="event-guests-heading">
          <Text variant="label" textId="calendar.guests.heading" />
        </span>
        {displayedStatus === "ready" && (
          <Tag>
            <Text variant="caption" value={String(state.guests.length)} />
          </Tag>
        )}
      </div>

      <CrossFade
        isLoading={displayedStatus === "loading"}
        skeleton={<GuestsSkeleton rows={2} testId="guests-skeleton" />}
      >
        {displayedStatus === "failed" && (
          <div role="alert" style={guestsSectionStyle}>
            <Text variant="error" textId="calendar.guests.loadFailed" />
            <Button type="button" variant="ghost" onClick={state.retry}>
              <Text variant="action" textId="calendar.guests.retry" />
            </Button>
          </div>
        )}

        {displayedStatus === "ready" && state.guests.length === 0 && (
          <Text variant="body" textId="calendar.guests.emptyHost" />
        )}

        {displayedStatus === "ready" && (state.guests.length > 0 || rows.length > 0) && (
          <ul style={guestRowsStyle} aria-label={t("calendar.guests.heading")}>
            {rows.map((guest) => {
              const name = nameOf(guest.userId);
              return (
                <ListItem
                  key={guest.id}
                  testId={`event-guest-${guest.userId}`}
                  style={guestCardStyle}
                  isEntering={enteringIds.has(guest.id)}
                  isExiting={guest.exiting}
                  onEntered={() => markEntered(guest.id)}
                  onExited={() => removeExited(guest.id)}
                >
                  <Avatar initials={name === undefined ? "?" : initialsOf(name)} size="2rem" />
                  <GuestName name={name} />
                </ListItem>
              );
            })}
          </ul>
        )}
      </CrossFade>
    </section>
  );
};
