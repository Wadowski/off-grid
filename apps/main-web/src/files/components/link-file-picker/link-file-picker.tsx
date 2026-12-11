// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, cssVar, Dialog, MaterialIcon, Text, TextField } from "@offgrid/ui";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useIsNarrow } from "../../../media/use-is-narrow.js";
import { useLinkEntity } from "../../../relations/use-link-entity.js";
import { toFileDriveFamilyId } from "../../to-file-drive-family-id.js";
import { toFilePickerStatusKind } from "../../to-file-picker-status-kind.js";
import { useLinkFilePicker } from "../../use-link-file-picker.js";
import type { LinkFilePickerRow } from "../../types.js";
import { LinkFilePickerLocation } from "./components/link-file-picker-location/link-file-picker-location.js";
import { LinkFilePickerRowItem } from "./components/link-file-picker-row/link-file-picker-row.js";
import { LinkFilePickerStatus } from "./components/link-file-picker-status/link-file-picker-status.js";
import {
  linkFilePickerDialogStyle,
  linkFilePickerFooterStyle,
  linkFilePickerListStyle,
  linkFilePickerShellStyle,
} from "./styles.js";
import type { LinkFilePickerProps } from "./types.js";

const HEADING_ID = "link-file-picker-heading";

export const LinkFilePicker = ({
  eventId,
  eventFamilyId,
  linkedFileIds,
  onLinked,
  onClose,
}: LinkFilePickerProps) => {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const narrow = useIsNarrow();
  const [searchText, setSearchText] = useState("");
  const picker = useLinkFilePicker(eventFamilyId, searchText);
  const linker = useLinkEntity({ type: "calendar-event", id: eventId }, () => {
    onLinked();
    dialogRef.current?.close();
  });
  const linking = linker.status === "linking";
  const atDrives = picker.location.drive === null;
  const statusKind = toFilePickerStatusKind(
    picker.status,
    picker.rows.length,
    picker.searching,
    atDrives,
  );

  const chooseRow = (row: LinkFilePickerRow) => {
    if (row.kind === "drive") {
      picker.openDrive(row.drive);
      return;
    }
    if (row.kind === "folder") {
      picker.openFolder({ id: row.id, name: row.name });
      return;
    }
    const familyId = eventFamilyId ?? toFileDriveFamilyId(picker.drives, row.driveId) ?? null;
    void linker.link("file", row.id, familyId);
  };

  return (
    <Dialog
      dialogRef={dialogRef}
      labelledBy={HEADING_ID}
      placement="sheet"
      dismissOnBackdropClick={!linking}
      style={linkFilePickerDialogStyle(narrow)}
      onClose={onClose}
      testId="link-file-picker"
    >
      <div style={linkFilePickerShellStyle}>
        <h2 id={HEADING_ID}>
          <Text variant="subheading" textId="calendar.eventDetails.links.filePicker.title" />
        </h2>
        <TextField
          type="search"
          name="file-search"
          value={searchText}
          autoComplete="off"
          placeholder={t("calendar.eventDetails.links.filePicker.searchPlaceholder")}
          leading={<MaterialIcon name="search" size="20px" color={cssVar("color-muted")} />}
          data-testid="link-file-picker-search"
          label={
            <Text variant="label" textId="calendar.eventDetails.links.filePicker.searchLabel" />
          }
          onChange={(event) => setSearchText(event.target.value)}
        />
        {picker.searching ? null : (
          <LinkFilePickerLocation location={picker.location} onBack={picker.goBack} />
        )}
        {linker.errorTextId === null ? null : (
          <div role="alert" data-testid="link-file-picker-error">
            <Text variant="error" textId={linker.errorTextId} />
          </div>
        )}
        {linking ? (
          <div role="status">
            <Text variant="status" textId="calendar.eventDetails.links.filePicker.linking" />
          </div>
        ) : null}
        <div style={linkFilePickerListStyle} data-testid="link-file-picker-list">
          {statusKind === null ? (
            picker.rows.map((row) => (
              <LinkFilePickerRowItem
                key={row.kind === "drive" ? row.drive.id : row.id}
                row={row}
                linked={row.kind === "file" && linkedFileIds.has(row.id)}
                disabled={linking}
                onChoose={() => chooseRow(row)}
              />
            ))
          ) : (
            <LinkFilePickerStatus kind={statusKind} onRetry={picker.retry} />
          )}
          {statusKind === null && picker.loadMoreFailed ? (
            <div role="alert" data-testid="link-file-picker-load-more-failed">
              <Text variant="error" textId="calendar.eventDetails.links.filePicker.loadFailed" />
            </div>
          ) : null}
          {statusKind === null && picker.hasMore ? (
            <Button
              type="button"
              variant="secondary"
              disabled={picker.isLoadingMore}
              data-testid="link-file-picker-load-more"
              onClick={() => void picker.loadMore()}
            >
              <Text
                variant="action"
                textId={
                  picker.loadMoreFailed
                    ? "calendar.eventDetails.links.filePicker.retry"
                    : "calendar.eventDetails.links.filePicker.loadMore"
                }
              />
            </Button>
          ) : null}
        </div>
        <div style={linkFilePickerFooterStyle}>
          <Button
            type="button"
            variant="ghost"
            data-testid="link-file-picker-cancel"
            onClick={() => dialogRef.current?.close()}
          >
            <Text variant="action" textId="calendar.eventDetails.links.filePicker.cancel" />
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
