// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toFileDriveFamilyId } from "../../../files/to-file-drive-family-id.js";
import { toFilePickerStatusKind } from "../../../files/to-file-picker-status-kind.js";
import { useLinkFilePicker } from "../../../files/use-link-file-picker.js";
import type { LinkFilePickerRow } from "../../../files/types.js";
import type { LinkPickerSourceProps } from "../../types.js";
import { LinkPickerLoadMore } from "../link-picker-load-more/link-picker-load-more.js";
import { LinkPickerStatus } from "../link-picker-status/link-picker-status.js";
import { LinkPickerFileLocation } from "./components/link-picker-file-location/link-picker-file-location.js";
import { LinkPickerFileRow } from "./components/link-picker-file-row/link-picker-file-row.js";
import { toStatusProps } from "./to-status-props.js";

export const LinkPickerFileList = ({
  searchText,
  familyId,
  linkedIds,
  excludedId,
  linking,
  onChoose,
}: LinkPickerSourceProps) => {
  const picker = useLinkFilePicker(familyId, searchText);
  const offeredRows = picker.rows.filter((row) => row.kind !== "file" || row.id !== excludedId);
  const statusKind = toFilePickerStatusKind(
    picker.status,
    offeredRows.length,
    picker.searching,
    picker.location.drive === null,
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
    onChoose(row.id, familyId ?? toFileDriveFamilyId(picker.drives, row.driveId) ?? null, row.name);
  };

  const statusProps = toStatusProps(statusKind, picker.retry);

  return (
    <>
      {picker.searching ? null : (
        <LinkPickerFileLocation location={picker.location} onBack={picker.goBack} />
      )}
      {statusProps === null ? (
        offeredRows.map((row) => (
          <LinkPickerFileRow
            key={row.kind === "drive" ? row.drive.id : row.id}
            row={row}
            linked={row.kind === "file" && linkedIds.has(row.id)}
            disabled={linking}
            onChoose={() => chooseRow(row)}
          />
        ))
      ) : (
        <LinkPickerStatus {...statusProps} />
      )}
      {statusKind === null ? (
        <LinkPickerLoadMore
          hasMore={picker.hasMore}
          isLoadingMore={picker.isLoadingMore}
          loadMoreFailed={picker.loadMoreFailed}
          loadFailedTextId="linkPicker.loadFailed.file"
          loadMore={picker.loadMore}
        />
      ) : null}
    </>
  );
};
