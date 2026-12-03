// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, cssVar, MaterialIcon, Text, VisuallyHidden } from "@offgrid/ui";
import { EventDetailsBody } from "../event-details-body/event-details-body.js";
import { useMinimumSkeletonTime } from "../../../async-resource/use-minimum-skeleton-time.js";
import { EventDetailsState } from "../event-details-state/event-details-state.js";
import {
  detailsAppBarStyle,
  detailsPageStyle,
  detailsPhoneActionRowStyle,
  detailsPhoneBodyStyle,
} from "./styles.js";
import type { EventDetailsPageProps } from "./types.js";

export const EventDetailsPage = ({
  event,
  status,
  retry,
  timeZone,
  onBack,
  onEdit,
  onDelete,
  onSaveReminders,
}: EventDetailsPageProps) => {
  const editable = event !== undefined && !event.readOnly;
  const displayedStatus = useMinimumSkeletonTime(status);
  return (
    <section style={detailsPageStyle} data-testid="event-details-page">
      <header style={detailsAppBarStyle}>
        <Button type="button" variant="ghost" size="small" onClick={onBack}>
          <MaterialIcon name="arrow_back" size="22px" color="currentColor" />
          <Text variant="action" textId="calendar.eventDetails.back" />
        </Button>
        <Text variant="subheading" textId="calendar.eventDetails.heading" />
      </header>
      <div style={detailsPhoneBodyStyle}>
        {event !== undefined && displayedStatus === "ready" ? (
          <EventDetailsBody event={event} timeZone={timeZone} onSaveReminders={onSaveReminders} />
        ) : (
          <EventDetailsState
            status={displayedStatus === "ready" ? "failed" : displayedStatus}
            retry={retry}
          />
        )}
      </div>
      {editable && (
        <div style={detailsPhoneActionRowStyle}>
          <Button type="button" variant="primary" fullWidth onClick={onEdit}>
            <MaterialIcon name="edit" size="18px" color="currentColor" />
            <Text variant="action" textId="calendar.eventDetails.edit" />
          </Button>
          <Button type="button" variant="secondary" onClick={onDelete}>
            <MaterialIcon name="delete" size="18px" color={cssVar("color-danger")} />
            <VisuallyHidden>
              <Text variant="error" textId="calendar.eventDetails.delete" />
            </VisuallyHidden>
          </Button>
        </div>
      )}
    </section>
  );
};
