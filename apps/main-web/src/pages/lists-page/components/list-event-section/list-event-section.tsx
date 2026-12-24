// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EntityLinkList, EntityLinkListSkeleton, Text } from "@offgrid/ui";
import { AsyncResourceFailed } from "../../../../async-resource/async-resource-failed/async-resource-failed.js";
import { subscribeEventsChanged } from "../../../../calendar-events/subscribe-events-changed.js";
import { CALENDAR_PROBLEM_TEXT_IDS } from "../../../../lists/constants.js";
import { useEntityLinkItems } from "../../../../relations/use-entity-link-items.js";
import { ListEventButton } from "../list-event-button/list-event-button.js";
import { ListEventDialog } from "../list-event-dialog/list-event-dialog.js";
import { listEventBarStyle, listEventMessageStyle, listEventSectionStyle } from "./styles.js";
import type { ListEventSectionProps } from "./types.js";

export const ListEventSection = ({
  listId,
  listTitle,
  listFamilyId,
  canCreate,
  compact,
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
  const variant = compact ? "compact" : "full";

  const nothingToShow =
    links.status === "loading" || (links.status === "ready" && events.length === 0);

  if (!canCreate && nothingToShow) {
    return null;
  }

  const renderLinks = () => {
    if (links.status === "loading") {
      return <EntityLinkListSkeleton rows={1} variant={variant} />;
    }
    if (links.status === "failed") {
      return <AsyncResourceFailed errorTextId="lists.event.loadFailed" onRetry={links.retry} />;
    }
    if (events.length > 0) {
      return <EntityLinkList items={events} variant={variant} mode="view" />;
    }
    if (compact) {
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
      <section
        style={compact ? listEventSectionStyle : listEventBarStyle}
        data-testid="list-event-section"
      >
        {renderLinks()}
        {creation.calendarProblem === null ? null : (
          <Text
            variant="error"
            role="alert"
            textId={CALENDAR_PROBLEM_TEXT_IDS[creation.calendarProblem]}
          />
        )}
        {canCreate ? (
          <ListEventButton
            variant={compact ? "ghost" : "primary"}
            fullWidth={compact}
            isPreparing={creation.isPreparing}
            onCreate={creation.start}
          />
        ) : null}
      </section>
      {creation.isCreating && canCreate ? (
        <ListEventDialog
          listId={listId}
          listTitle={listTitle}
          listFamilyId={listFamilyId}
          onClose={() => {
            creation.stop();
            links.reload();
          }}
          onCalendarProblem={creation.reportCalendarProblem}
          onPreparingChange={creation.setIsPreparing}
        />
      ) : null}
    </>
  );
};
