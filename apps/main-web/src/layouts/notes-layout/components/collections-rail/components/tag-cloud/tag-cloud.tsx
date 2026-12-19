// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { TagCloud as SharedTagCloud, type TagCloudEntry } from "@offgrid/ui";
import { Link } from "react-router-dom";
import { TAG_CLOUD_LIMIT } from "../../../../../../notes/constants.js";
import { toNotesPath } from "../../../../../../notes/to-notes-path.js";
import { TAG_CLOUD_LABELS, TAG_CLOUD_TEST_IDS } from "./constants.js";
import type { TagCloudProps } from "./types.js";

export const TagCloud = ({ owner, folder, tags, status, activeTags, onRetry }: TagCloudProps) => {
  const entries: TagCloudEntry[] = tags.map(({ tag, count }) => ({
    tag,
    count,
    to: toNotesPath({ owner, folder, tags: [tag] }),
    active: activeTags.includes(tag),
  }));

  return (
    <SharedTagCloud
      labels={TAG_CLOUD_LABELS}
      testIds={TAG_CLOUD_TEST_IDS}
      status={status}
      entries={entries}
      limit={TAG_CLOUD_LIMIT}
      onRetry={onRetry}
      renderLink={(to, linkProps) => <Link to={to} {...linkProps} />}
    />
  );
};
