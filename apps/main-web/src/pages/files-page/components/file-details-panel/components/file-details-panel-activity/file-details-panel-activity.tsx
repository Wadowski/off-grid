// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FileActivityList } from "../../../../../file-details-page/components/file-activity-list/file-activity-list.js";
import { toFileActivityEntries } from "../../../../../../files/to-file-activity-entries.js";
import { useFileVersionAuthors } from "../../../../../../files/use-file-version-authors.js";
import type { FileDetailsPanelActivityProps } from "./types.js";

export const FileDetailsPanelActivity = ({ file, versions }: FileDetailsPanelActivityProps) => {
  const resolveName = useFileVersionAuthors(file.driveId);
  const entries = toFileActivityEntries(versions.versions, resolveName);

  return <FileActivityList status={versions.status} entries={entries} onRetry={versions.refresh} />;
};
