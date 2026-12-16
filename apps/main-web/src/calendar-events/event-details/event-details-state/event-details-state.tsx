// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { EventDetailsSkeleton } from "../components/event-details-skeleton/event-details-skeleton.js";
import { detailsStatusStyle } from "./styles.js";
import type { EventDetailsStateProps } from "./types.js";

export const EventDetailsState = ({ status, retry, layout }: EventDetailsStateProps) => {
  if (status === "loading") {
    return <EventDetailsSkeleton layout={layout} />;
  }
  if (status === "notFound") {
    return (
      <div role="alert" style={detailsStatusStyle}>
        <Text variant="body" textId="calendar.eventDetails.notFound" />
      </div>
    );
  }
  return (
    <div role="alert" style={detailsStatusStyle}>
      <Text variant="error" textId="calendar.eventDetails.loadFailed" />
      <Button variant="secondary" size="small" onClick={retry}>
        <Text variant="action" textId="calendar.mobileViews.retry" />
      </Button>
    </div>
  );
};
