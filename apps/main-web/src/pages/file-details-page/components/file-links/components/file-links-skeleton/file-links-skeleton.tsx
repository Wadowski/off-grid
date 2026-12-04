// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SkeletonGroup } from "@offgrid/ui";
import { SkeletonPersonRow } from "../../../file-access-list/components/skeleton-person-row/skeleton-person-row.js";
import { FILE_LINKS_SKELETON_ROW_COUNT } from "./constants.js";
import { fileLinksSkeletonStyle } from "./styles.js";

export const FileLinksSkeleton = () => (
  <SkeletonGroup testId="file-links-skeleton">
    <div style={fileLinksSkeletonStyle}>
      {Array.from({ length: FILE_LINKS_SKELETON_ROW_COUNT }, (_, index) => (
        <SkeletonPersonRow key={index} />
      ))}
    </div>
  </SkeletonGroup>
);
