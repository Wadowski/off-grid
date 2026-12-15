// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCalendarTimeZone } from "../../../calendar-views/use-calendar-time-zone.js";
import { toLinkableEventDays } from "../../../files/to-linkable-event-days.js";
import { useLinkableEvents } from "../../../files/use-linkable-events.js";
import type { LinkPickerSourceProps } from "../../types.js";
import { LinkPickerLoadMore } from "../link-picker-load-more/link-picker-load-more.js";
import { LinkPickerStatus } from "../link-picker-status/link-picker-status.js";
import { LinkPickerEventDay } from "./components/link-picker-event-day/link-picker-event-day.js";
import { toPickerStatusKind } from "./to-picker-status-kind.js";

export const LinkPickerEventList = ({
  searchText,
  familyId,
  linkedIds,
  excludedId,
  linking,
  onChoose,
}: LinkPickerSourceProps) => {
  const events = useLinkableEvents(searchText);
  const { timeZone, status: timeZoneStatus } = useCalendarTimeZone(true);
  const offeredEvents = events.events.filter((event) => event.id !== excludedId);
  const days = toLinkableEventDays(offeredEvents, linkedIds, timeZone);
  const statusKind = toPickerStatusKind(events.status, timeZoneStatus, days.length, searchText);

  if (statusKind === "loading") {
    return <LinkPickerStatus kind="loading" />;
  }
  if (statusKind === "failed") {
    return (
      <LinkPickerStatus
        kind="failed"
        textId="linkPicker.loadFailed.calendar-event"
        onRetry={events.retry}
      />
    );
  }
  if (statusKind !== null) {
    return (
      <LinkPickerStatus
        kind="message"
        textId={
          statusKind === "empty"
            ? "linkPicker.empty.calendar-event"
            : "linkPicker.emptySearch.calendar-event"
        }
        testId={statusKind === "empty" ? "link-picker-empty" : "link-picker-empty-search"}
      />
    );
  }
  return (
    <>
      {days.map((day) => (
        <LinkPickerEventDay
          key={day.date}
          day={day}
          timeZone={timeZone}
          disabled={linking}
          onChoose={(eventId, title) => onChoose(eventId, familyId, title)}
        />
      ))}
      <LinkPickerLoadMore
        hasMore={events.hasMore}
        isLoadingMore={events.isLoadingMore}
        loadMoreFailed={events.loadMoreFailed}
        loadFailedTextId="linkPicker.loadFailed.calendar-event"
        loadMore={events.loadMore}
      />
    </>
  );
};
