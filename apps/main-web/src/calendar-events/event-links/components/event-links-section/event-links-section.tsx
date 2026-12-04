// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  Button,
  CrossFade,
  cssVar,
  EntityLinkList,
  MaterialIcon,
  Text,
} from "@offgrid/ui";
import { EventLinksSkeleton } from "../event-links-skeleton/event-links-skeleton.js";
import {
  eventLinksErrorStyle,
  eventLinksHeadingStyle,
  eventLinksSectionStyle,
} from "./styles.js";
import type { EventLinksSectionProps } from "./types.js";

export const EventLinksSection = ({ status, items, variant, retry }: EventLinksSectionProps) => (
  <section
    data-testid="event-links-section"
    style={eventLinksSectionStyle}
    aria-labelledby="event-links-heading"
  >
    <div style={eventLinksHeadingStyle}>
      <MaterialIcon name="link" size="18px" color={cssVar("color-primary")} />
      <span id="event-links-heading">
        <Text variant="label" textId="calendar.eventDetails.links.heading" />
      </span>
    </div>
    <CrossFade
      isLoading={status === "loading"}
      skeleton={<EventLinksSkeleton rows={2} />}
    >
      {status === "failed" && (
        <div role="alert" style={eventLinksErrorStyle}>
          <Text variant="error" textId="calendar.eventDetails.links.loadFailed" />
          <Button type="button" variant="ghost" onClick={retry} data-testid="event-links-retry">
            <Text variant="action" textId="calendar.eventDetails.links.retry" />
          </Button>
        </div>
      )}
      {status === "ready" && items.length === 0 && (
        <div data-testid="event-links-empty">
          <Text variant="body" textId="calendar.eventDetails.links.empty" />
        </div>
      )}
      {status === "ready" && items.length > 0 && (
        <EntityLinkList items={items} variant={variant} />
      )}
    </CrossFade>
  </section>
);
