// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, EntityLinkList, EntityLinkListSkeleton, Text } from "@offgrid/ui";
import { subscribeEventsChanged } from "../../../../calendar-events/subscribe-events-changed.js";
import { useEntityLinkItems } from "../../../../relations/use-entity-link-items.js";
import { ListEventButton } from "../list-event-button/list-event-button.js";
import { ListEventDialog } from "../list-event-dialog/list-event-dialog.js";
import { listEventMessageStyle, listEventSectionStyle } from "./styles.js";
import type { ListEventSectionProps } from "./types.js";

export const ListEventSection = ({
  listId,
  listTitle,
  listFamilyId,
  readOnly,
  showCreateButton,
  creation,
}: ListEventSectionProps) => {
  const links = useEntityLinkItems(
    "list",
    listId,
    listFamilyId ?? undefined,
    "view",
    subscribeEventsChanged,
  );
  const events = links.items.filter((item) => item.entityType === "calendar-event");
  const variant = showCreateButton ? "compact" : "full";

  if (readOnly && (links.status !== "ready" || events.length === 0)) {
    return null;
  }

  const renderLinks = () => {
    if (links.status === "loading") {
      return <EntityLinkListSkeleton rows={1} variant={variant} />;
    }
    if (links.status === "failed") {
      return (
        <div role="alert" style={listEventMessageStyle}>
          <Text variant="error" textId="lists.event.loadFailed" />
          <Button
            type="button"
            variant="ghost"
            onClick={links.retry}
            data-testid="list-event-retry"
          >
            <Text variant="action" textId="lists.event.retry" />
          </Button>
        </div>
      );
    }
    if (events.length > 0) {
      return <EntityLinkList items={events} variant={variant} mode="view" />;
    }
    if (showCreateButton) {
      return null;
    }
    return (
      <div style={listEventMessageStyle}>
        <Text variant="subheading" textId="lists.event.emptyTitle" />
        <Text variant="caption" textId="lists.event.emptyBody" />
      </div>
    );
  };

  return (
    <>
      <section style={listEventSectionStyle} data-testid="list-event-section">
        {renderLinks()}
        {creation.calendarsFailed ? (
          <div role="alert">
            <Text variant="error" textId="lists.event.calendarsFailed" />
          </div>
        ) : null}
        {showCreateButton && !readOnly ? (
          <ListEventButton
            variant="ghost"
            fullWidth
            isPreparing={creation.isPreparing}
            onCreate={creation.start}
          />
        ) : null}
      </section>
      {creation.isCreating && !readOnly ? (
        <ListEventDialog
          listId={listId}
          listTitle={listTitle}
          listFamilyId={listFamilyId}
          onClose={() => {
            creation.stop();
            links.reload();
          }}
          onSaved={links.reload}
          onCalendarsFailed={creation.failCalendars}
          onPreparingChange={creation.setIsPreparing}
        />
      ) : null}
    </>
  );
};
