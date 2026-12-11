// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, cssVar, Dialog, MaterialIcon, Text, TextField } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { useRef, useState } from "react";
import { useCalendarTimeZone } from "../../../calendar-views/use-calendar-time-zone.js";
import { useIsNarrow } from "../../../media/use-is-narrow.js";
import { useLinkEntity } from "../../../relations/use-link-entity.js";
import { toLinkableEventDays } from "../../to-linkable-event-days.js";
import { useLinkableEvents } from "../../use-linkable-events.js";
import { toPickerStatusKind } from "./to-picker-status-kind.js";
import { LinkEventPickerDay } from "./components/link-event-picker-day/link-event-picker-day.js";
import { LinkEventPickerStatus } from "./components/link-event-picker-status/link-event-picker-status.js";
import {
  linkEventPickerDialogStyle,
  linkEventPickerFooterStyle,
  linkEventPickerListStyle,
  linkEventPickerShellStyle,
} from "./styles.js";
import type { LinkEventPickerProps } from "./types.js";

const HEADING_ID = "link-event-picker-heading";

export const LinkEventPicker = ({
  fileId,
  familyId,
  linkedEventIds,
  onLinked,
  onClose,
}: LinkEventPickerProps) => {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const narrow = useIsNarrow();
  const [searchText, setSearchText] = useState("");
  const events = useLinkableEvents(searchText);
  const { timeZone, status: timeZoneStatus } = useCalendarTimeZone(true);
  const linker = useLinkEntity({ type: "file", id: fileId }, () => {
    onLinked();
    dialogRef.current?.close();
  });
  const linking = linker.status === "linking";
  const days = toLinkableEventDays(events.events, linkedEventIds, timeZone);
  const statusKind = toPickerStatusKind(events.status, timeZoneStatus, days.length, searchText);

  return (
    <Dialog
      dialogRef={dialogRef}
      labelledBy={HEADING_ID}
      placement="sheet"
      dismissOnBackdropClick={!linking}
      style={linkEventPickerDialogStyle(narrow)}
      onClose={onClose}
      testId="link-event-picker"
    >
      <div style={linkEventPickerShellStyle}>
        <h2 id={HEADING_ID}>
          <Text variant="subheading" textId="files.links.picker.title" />
        </h2>
        <TextField
          type="search"
          name="event-search"
          value={searchText}
          autoComplete="off"
          placeholder={t("files.links.picker.searchPlaceholder")}
          leading={<MaterialIcon name="search" size="20px" color={cssVar("color-muted")} />}
          data-testid="link-event-picker-search"
          label={<Text variant="label" textId="files.links.picker.searchLabel" />}
          onChange={(event) => setSearchText(event.target.value)}
        />
        {linker.errorTextId === null ? null : (
          <div role="alert" data-testid="link-event-picker-error">
            <Text variant="error" textId={linker.errorTextId} />
          </div>
        )}
        {linking ? (
          <div role="status">
            <Text variant="status" textId="files.links.picker.linking" />
          </div>
        ) : null}
        <div style={linkEventPickerListStyle} data-testid="link-event-picker-list">
          {statusKind === null ? (
            days.map((day) => (
              <LinkEventPickerDay
                key={day.date}
                day={day}
                timeZone={timeZone}
                disabled={linking}
                onChoose={(eventId) => void linker.link("calendar-event", eventId, familyId)}
              />
            ))
          ) : (
            <LinkEventPickerStatus kind={statusKind} onRetry={events.retry} />
          )}
          {statusKind === null && events.loadMoreFailed ? (
            <div role="alert" data-testid="link-event-picker-load-more-failed">
              <Text variant="error" textId="files.links.picker.loadFailed" />
            </div>
          ) : null}
          {statusKind === null && events.hasMore ? (
            <Button
              type="button"
              variant="secondary"
              disabled={events.isLoadingMore}
              data-testid="link-event-picker-load-more"
              onClick={() => void events.loadMore()}
            >
              <Text
                variant="action"
                textId={
                  events.loadMoreFailed ? "files.links.picker.retry" : "files.links.picker.loadMore"
                }
              />
            </Button>
          ) : null}
        </div>
        <div style={linkEventPickerFooterStyle}>
          <Button
            type="button"
            variant="ghost"
            data-testid="link-event-picker-cancel"
            onClick={() => dialogRef.current?.close()}
          >
            <Text variant="action" textId="files.links.picker.cancel" />
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
