// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  Button,
  CountPill,
  CrossFade,
  cssVar,
  EntityLinkList,
  MaterialIcon,
  Text,
} from "@offgrid/ui";
import { RemoveLinkConfirmation } from "../../../../files/components/remove-link-confirmation/remove-link-confirmation.js";
import { EventLinksSkeleton } from "../event-links-skeleton/event-links-skeleton.js";
import { LinkAction } from "../../../../link-picker/components/link-action/link-action.js";
import { toEventLinkSubject } from "../../to-event-link-subject.js";
import { eventLinksErrorStyle, eventLinksHeadingStyle, eventLinksSectionStyle } from "./styles.js";
import type { EventLinksSectionProps } from "./types.js";

export const EventLinksSection = ({
  status,
  items,
  variant,
  retry,
  linkAction,
  removeAction,
}: EventLinksSectionProps) => (
  <section
    data-testid="event-links-section"
    style={eventLinksSectionStyle}
    aria-labelledby="event-links-heading"
  >
    <div style={eventLinksHeadingStyle}>
      <MaterialIcon name="link" size="18px" color={cssVar("color-primary")} />
      <Text
        id="event-links-heading"
        variant="action"
        textId="calendar.eventDetails.links.heading"
      />
      {status === "ready" && items.length > 0 && <CountPill count={items.length} />}
    </div>
    <CrossFade
      isLoading={status === "loading"}
      skeleton={<EventLinksSkeleton rows={2} variant={variant} />}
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
      {status === "ready" && items.length > 0 && <EntityLinkList items={items} variant={variant} />}
      {status === "ready" && linkAction !== null && (
        <>
          <LinkAction
            testId="event-links-add-file"
            subject={toEventLinkSubject(linkAction.eventId)}
            targetType="file"
            familyId={linkAction.eventFamilyId}
            linkedIds={linkAction.linkedFileIds}
            onLinked={linkAction.onLinked}
            onPick={linkAction.onPick}
          />
          <LinkAction
            testId="event-links-add-note"
            subject={toEventLinkSubject(linkAction.eventId)}
            targetType="note"
            familyId={linkAction.eventFamilyId}
            linkedIds={linkAction.linkedNoteIds}
            onLinked={linkAction.onLinked}
            onPick={linkAction.onPick}
          />
        </>
      )}
      {removeAction !== null && <RemoveLinkConfirmation {...removeAction} />}
    </CrossFade>
  </section>
);
