// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { FileActions } from "../../../../files/components/file-actions/file-actions.js";
import { toFileDetailsValues } from "../../../../files/to-file-details-values.js";
import { useFileDetails } from "../../../../files/use-file-details.js";
import { useFileLinks } from "../../../../files/use-file-links.js";
import { useFileVersions } from "../../../../files/use-file-versions.js";
import { toFileDriveFamilyId } from "../../../../files/to-file-drive-family-id.js";
import { toFileLinksCount } from "../../../../files/to-file-links-count.js";
import { useOpenEventRoute } from "../../../../calendar-events/use-open-event-route.js";
import { useOpenListRoute } from "../../../../lists/use-open-list-route.js";
import { useOpenNoteRoute } from "../../../../notes/use-open-note-route.js";
import { useRefreshOnFilesChanged } from "../../../../files/use-refresh-on-files-changed.js";
import { FileDetailsTabs } from "../../../file-details-page/components/file-details-tabs/file-details-tabs.js";
import type { FileDetailsTab } from "../../../file-details-page/components/file-details-tabs/types.js";
import { FileLinks } from "../../../file-details-page/components/file-links/file-links.js";
import { FileDetailsPanelActivity } from "./components/file-details-panel-activity/file-details-panel-activity.js";
import { FileDetailsPanelBody } from "./components/file-details-panel-body/file-details-panel-body.js";
import { FileDetailsPanelVersions } from "./components/file-details-panel-versions/file-details-panel-versions.js";
import { FileDetailsPanelHeader } from "./components/file-details-panel-header/file-details-panel-header.js";
import { FileDetailsPanelSkeleton } from "./components/file-details-panel-skeleton/file-details-panel-skeleton.js";
import { FileDetailsPanelStatus } from "./components/file-details-panel-status/file-details-panel-status.js";
import { fileDetailsPanelStyle } from "./styles.js";
import { toFileDetailsPanelView } from "./to-file-details-panel-view.js";
import type { FileDetailsPanelProps } from "./types.js";

export const FileDetailsPanel = ({
  fileId,
  drives,
  changeCount,
  onClose,
  onFileChanged,
  onFileMoved,
}: FileDetailsPanelProps) => {
  const { t } = useTranslation();
  const nameId = useId();
  const [tab, setTab] = useState<FileDetailsTab>("details");
  const details = useFileDetails(fileId, true);
  useRefreshOnFilesChanged(changeCount, details.refreshQuietly);
  const view = toFileDetailsPanelView(details);
  const versions = useFileVersions(fileId, view.kind === "ready");
  const links = useFileLinks(fileId, view.kind === "ready");
  useRefreshOnFilesChanged(changeCount, links.refreshQuietly);
  const openEvent = useOpenEventRoute();
  const openNote = useOpenNoteRoute();
  const openList = useOpenListRoute();
  const shownKind = view.kind;
  const values = view.kind === "ready" ? toFileDetailsValues(view.file) : null;
  const summary = values === null ? null : { name: values.name, kind: values.kind };

  return (
    <section
      style={fileDetailsPanelStyle}
      data-testid="file-details-panel"
      aria-labelledby={summary === null ? undefined : nameId}
      aria-label={summary === null ? t("files.details.panel.label") : undefined}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          onClose();
        }
      }}
    >
      <FileDetailsPanelHeader nameId={nameId} summary={summary} onClose={onClose} />
      {shownKind === "loading" ? <FileDetailsPanelSkeleton /> : null}
      {shownKind !== "loading" && view.kind === "failed" ? (
        <FileDetailsPanelStatus {...view} />
      ) : null}
      {shownKind !== "loading" && view.kind === "ready" ? (
        <>
          <FileDetailsTabs
            value={tab}
            linkCount={toFileLinksCount(links)}
            activityCount={versions.status === "ready" ? versions.versions.length : null}
            onChange={setTab}
          />
          {tab === "details" ? (
            <FileDetailsPanelBody
              file={view.file}
              breadcrumbs={view.breadcrumbs}
              versionsSection={
                <FileDetailsPanelVersions
                  file={view.file}
                  versions={versions}
                  onFileChanged={onFileChanged}
                  onDetailsChanged={details.refreshQuietly}
                />
              }
            />
          ) : null}
          {tab === "links" ? (
            <FileLinks
              links={links}
              variant="compact"
              mode="edit"
              fileId={view.file.id}
              familyId={toFileDriveFamilyId(drives, view.file.driveId)}
              onOpenEvent={openEvent}
              onOpenNote={openNote}
              onOpenList={openList}
            />
          ) : null}
          {tab === "activity" ? (
            <FileDetailsPanelActivity file={view.file} versions={versions} />
          ) : null}
          <FileActions file={view.file} move={{ drives, onMoved: onFileMoved }} />
        </>
      ) : null}
    </section>
  );
};
